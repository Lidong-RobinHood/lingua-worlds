"""Render the M0 spike audio (throwaway; not the real pipeline).

Voice: Kokoro-82M v1.0 (Apache-2.0) via kokoro-onnx (MIT), voice `ef_dora`.
Text: the 12 Spanish lines below were written for this spike (own content, CC BY 4.0).

Usage (outside the repo, in a venv with `kokoro-onnx soundfile`):
  python render_audio.py <model.onnx> <voices.bin> <out_dir>
Model files: https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
Needs ffmpeg/ffprobe on PATH.
"""
import json
import subprocess
import sys
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro

LINES = [
    "Buenos días. ¿Qué tal estás?",
    "El tren sale a las ocho y cuarto.",
    "Perdone, ¿esta es la parada de la biblioteca?",
    "Hoy hace frío, pero el cielo está despejado.",
    "Me gustaría un café con leche, por favor.",
    "¿Cuánto tiempo tardas en llegar al trabajo?",
    "Normalmente voy en metro y luego camino diez minutos.",
    "Ayer me quedé en casa porque llovía mucho.",
    "Si tienes tiempo, podemos comer juntos el jueves.",
    "No sabía que tu hermana vivía en Valencia.",
    "Cuando llegues, mándame un mensaje.",
    "Hasta luego. Que tengas un buen día.",
]
SILENCES_MS = [500, 1000, 3000]
SINGLE_FILE_MINUTES = 30


def run(*args: str) -> None:
    subprocess.run(args, check=True, capture_output=True)


def duration(path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        check=True, capture_output=True, text=True,
    ).stdout.strip()
    return round(float(out), 3)


def encode(wav: Path, stem: Path) -> None:
    common = ["ffmpeg", "-y", "-i", str(wav), "-ac", "1", "-ar", "44100"]
    run(*common, "-c:a", "libmp3lame", "-b:a", "64k", str(stem.with_suffix(".mp3")))
    run(*common, "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", str(stem.with_suffix(".m4a")))


def main() -> None:
    model, voices, out = sys.argv[1], sys.argv[2], Path(sys.argv[3])
    out.mkdir(parents=True, exist_ok=True)
    tmp = out / "_wav"
    tmp.mkdir(exist_ok=True)
    kokoro = Kokoro(model, voices)
    manifest = {"voice": "Kokoro-82M ef_dora (Apache-2.0)", "clips": [], "silences": []}

    for i, text in enumerate(LINES, start=1):
        samples, rate = kokoro.create(text, voice="ef_dora", speed=1.0, lang="es")
        wav = tmp / f"es_{i:02d}.wav"
        sf.write(wav, samples, rate)
        encode(wav, out / f"es_{i:02d}")
        manifest["clips"].append({
            "id": f"es_{i:02d}",
            "text": text,
            "duration": duration(out / f"es_{i:02d}.mp3"),
            "wavDuration": round(len(samples) / rate, 3),  # exact length inside single_30min.mp3
        })

    for ms in SILENCES_MS:
        wav = tmp / f"sil_{ms}.wav"
        run("ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", str(ms / 1000), str(wav))
        encode(wav, out / f"sil_{ms}")
        manifest["silences"].append({"id": f"sil_{ms}", "duration": duration(out / f"sil_{ms}.mp3")})

    # Single long file: clip, 1 s, clip again, 3 s ... cycled to 30 minutes (fallback strategy test).
    pattern: list[Path] = []
    for i in range(1, len(LINES) + 1):
        clip = tmp / f"es_{i:02d}.wav"
        pattern += [clip, tmp / "sil_1000.wav", clip, tmp / "sil_3000.wav"]
    lst = tmp / "concat.txt"
    lst.write_text("".join(f"file '{p.resolve()}'\n" for p in pattern))
    cycle_wav = tmp / "cycle.wav"
    # All WAVs are 24 kHz mono (Kokoro rate), so the concat demuxer keeps correct timing.
    run("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(cycle_wav))
    run("ffmpeg", "-y", "-stream_loop", "-1", "-i", str(cycle_wav), "-t", str(SINGLE_FILE_MINUTES * 60),
        "-c:a", "libmp3lame", "-b:a", "48k", str(out / "single_30min.mp3"))
    manifest["single"] = {"id": "single_30min", "duration": duration(out / "single_30min.mp3")}

    for p in tmp.iterdir():
        p.unlink()
    tmp.rmdir()
    (out / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main()
