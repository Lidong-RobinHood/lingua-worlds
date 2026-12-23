# /// script
# requires-python = ">=3.11"
# dependencies = ["kokoro-onnx==0.4.9", "soundfile>=0.12"]
# ///
"""`pnpm audio:render <pack>` (CONTENT_PIPELINE §7, M1 minimal): renders generated/<pack>/audio-jobs.json.

VOICEVOX: local engine at VOICEVOX_URL (default http://127.0.0.1:50021), `audio_query` → `synthesis`; per-mora pitch saved.
Kokoro: model files from KOKORO_DIR (kokoro-v1.0.onnx, voices-v1.0.bin; not committed).
Post-processing (ffmpeg): trim leading/trailing silence, two-pass loudnorm to -16 LUFS, 48 kHz mono, AAC 48 kbps .m4a.
Output: packages/packs/<pack>/audio/<clipHash>.m4a and packages/packs/<pack>/content/audio/manifest.json.
Clips that already exist are skipped (content-addressed names).
"""
import json
import os
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]


def run(args, **kw):
    return subprocess.run(args, check=True, capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=120, **kw)


def voicevox(text: str, style: str, wav: Path):
    base = os.environ.get("VOICEVOX_URL", "http://127.0.0.1:50021")
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))  # local engine: never via the proxy
    q = opener.open(urllib.request.Request(f"{base}/audio_query?" + urllib.parse.urlencode({"text": text, "speaker": style}), method="POST")).read()
    query = json.loads(q)
    pitch = {"morae": [], "levels": []}
    for ap in query["accent_phrases"]:
        for m in ap["moras"]:
            pitch["morae"].append(m["text"])
            pitch["levels"].append(round(m["pitch"], 2))
    audio = opener.open(urllib.request.Request(f"{base}/synthesis?speaker={style}", data=q, headers={"Content-Type": "application/json"}, method="POST")).read()
    wav.write_bytes(audio)
    return pitch


_kokoro = None


def kokoro(text: str, voice: str, lang: str, wav: Path):
    global _kokoro
    import soundfile as sf
    from kokoro_onnx import Kokoro

    if _kokoro is None:
        d = Path(os.environ["KOKORO_DIR"])
        _kokoro = Kokoro(str(d / "kokoro-v1.0.onnx"), str(d / "voices-v1.0.bin"))
    samples, sr = _kokoro.create(text, voice=voice, speed=1.0, lang=lang)
    sf.write(str(wav), samples, sr)
    return None


def post(wav: Path, out: Path) -> tuple[int, float]:
    trim = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.1,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.1,areverse"
    # trim in its own pass: ffmpeg 6 can hang when areverse and linear loudnorm share one graph (seen on es clips)
    trimmed = wav.with_name("trimmed.wav")
    run(["ffmpeg", "-hide_banner", "-nostdin", "-y", "-i", str(wav), "-af", trim, str(trimmed)])
    probe = run(["ffmpeg", "-hide_banner", "-nostdin", "-i", str(trimmed), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]).stderr
    m = json.loads(probe[probe.rindex("{"): probe.rindex("}") + 1])
    ln = f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
    run(["ffmpeg", "-hide_banner", "-nostdin", "-y", "-i", str(trimmed), "-af", f"{ln},aresample=48000", "-ac", "1", "-c:a", "aac", "-b:a", "48k", "-movflags", "+faststart", str(out)])
    integrated = measure(out)
    # linear loudnorm cannot add gain past the true-peak ceiling: peaky clips came out at -18…-25 LUFS (seen on es
    # Kokoro clips). Then apply the missing gain and a peak limiter instead, and correct once more if still off.
    db = -16 - float(m["input_i"])
    for attempt in range(2):
        if abs(integrated + 16) <= 0.7:
            break
        if attempt:
            db += -16 - integrated
        run(["ffmpeg", "-hide_banner", "-nostdin", "-y", "-i", str(trimmed), "-af", f"volume={db:.2f}dB,alimiter=limit=0.84:attack=5:release=50:level=false,aresample=48000", "-ac", "1", "-c:a", "aac", "-b:a", "48k", "-movflags", "+faststart", str(out)])
        integrated = measure(out)
    dur = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)]).stdout.strip())
    return round(dur * 1000), integrated


def measure(out: Path) -> float:
    lufs = run(["ffmpeg", "-hide_banner", "-i", str(out), "-af", "ebur128", "-f", "null", "-"]).stderr
    return float(lufs[lufs.rindex("I:"):].split()[1])


def render_one(task):
    """One clip in its own temp dir (RENDER_WORKERS > 1 runs these in parallel processes)."""
    j, v, out_dir = task
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "x.wav"
        jv = j.get("voice", v)  # ADR-0078: a job may carry its own (variety) voice
        pitch = voicevox(j["text"], jv["voice"], wav) if jv["engine"] == "voicevox" else kokoro(j["text"], jv["voice"], jv["lang"], wav)
        dur, lufs = post(wav, Path(out_dir) / f"{j['clipHash']}.m4a")
    return j["clipHash"], {"durMs": dur, "voiceId": jv["voiceId"], "loudness": round(lufs, 1), **({"pitch": pitch} if pitch else {})}


def main():
    pack = sys.argv[1]
    jobs = json.loads((ROOT / "tools/content-pipeline/generated" / pack / "audio-jobs.json").read_text())
    v = jobs["voice"]
    out_dir = ROOT / "packages/packs" / pack / "audio"
    out_dir.mkdir(parents=True, exist_ok=True)
    man_path = ROOT / "packages/packs" / pack / "content/audio/manifest.json"
    man_path.parent.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(man_path.read_text()) if man_path.exists() else {}
    todo = [j for j in jobs["jobs"] if not ((out_dir / f"{j['clipHash']}.m4a").exists() and j["clipHash"] in manifest)]
    print(f"{pack}: {len(jobs['jobs'])} clips, {len(todo)} to render", flush=True)
    workers = int(os.environ.get("RENDER_WORKERS", "1"))
    tasks = [(j, v, str(out_dir)) for j in todo]
    results = map(render_one, tasks) if workers <= 1 else __import__("multiprocessing").Pool(workers).imap_unordered(render_one, tasks, chunksize=4)
    for i, (h, meta) in enumerate(results, 1):
        manifest[h] = meta
        if i % 25 == 0 or i == len(todo):
            man_path.write_text(json.dumps(dict(sorted(manifest.items())), ensure_ascii=False, separators=(",", ":")) + "\n")
            print(f"  {i}/{len(todo)}", flush=True)
    # drop clips no longer referenced (content-addressed: an edited line gets a new clip)
    keep = {j["clipHash"] for j in jobs["jobs"]}
    for f in out_dir.glob("*.m4a"):
        if f.stem not in keep:
            f.unlink()
    manifest = {k: val for k, val in manifest.items() if k in keep}
    man_path.write_text(json.dumps(dict(sorted(manifest.items())), ensure_ascii=False, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    main()
