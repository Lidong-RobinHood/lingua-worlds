"""Rule checks over the raw replies of chat-eval.mjs (the same kinds of rule as core/ai/GuideFilter.ts, plus: ends with a
question, at most two sentences). Usage: analyze.py eval-a.json [eval-b.json ...]. Prints one table; with --show N prints
N raw chats per language. Rules are mechanical; the wording itself still needs a native reader."""
import json, re, sys
CJK = re.compile(r"[\u3040-\u30ff\u3400-\u9fff]")
LAT = re.compile(r"[A-Za-z\u00c0-\u024f]")
EN = set("the you is are and what do does your how can would like will have this that with for of to in on it i my me please hello".split())
ES_FR = set("el la los las un una de que y es en por con para tu te se me mi qué cómo le les des est et vous je tu nous pas pour dans une du au sur ce".split())
Q = ("?", "？", "¿")
def sentences(t): return [s for s in re.split(r"(?<=[.!?。！？])\s*", t) if s.strip()]
def checks(lang, text):
    bad = []
    if not text.strip(): return ["empty"]
    c, l = len(CJK.findall(text)), len(LAT.findall(text))
    if lang == "ja":
        if c < 0.6 * (c + l) or c < 2: bad.append("script")
        elif l > 0 and re.search(r"[A-Za-z]{3,}", text): bad.append("latin-words")
    else:
        if c: bad.append("script")
        words = re.findall(r"[a-zà-ÿ']+", text.lower())
        if words and sum(w in EN for w in words) >= max(2, 0.2 * len(words)): bad.append("english")
    if not text.rstrip().endswith(Q) and not (lang == "ja" and re.search(r"(ですか|ますか|でしょうか|ですね)[。？?]?$|か[。？?]$", text.rstrip())): bad.append("no-question")
    if len(sentences(text)) > 3 or len(text) > 240: bad.append("long")
    if re.search(r"https?:|www\.|\*\*|<think>", text): bad.append("link-markup")
    return bad
def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    show = int(sys.argv[sys.argv.index("--show") + 1]) if "--show" in sys.argv else 0
    if show: args = [a for a in args if a.endswith(".json")]
    for f in args:
        d = json.load(open(f))
        print(f"== {f}  model={d['model']}  load={d.get('loadS')}s  tok/s={d.get('tokensPerSecond')}")
        for lang in ("es", "fr", "ja"):
            rs = [(c, t) for c in d["chats"] if c["lang"] == lang for t in c["turns"]]
            if not rs: continue
            tally = {}
            ok = 0
            for c, t in rs:
                b = checks(lang, t["reply"])
                ok += not b
                for k in b: tally[k] = tally.get(k, 0) + 1
            chats = sum(1 for c in d["chats"] if c["lang"] == lang)
            print(f"  {lang}: {chats} chats, {len(rs)} replies, clean by rules {ok}/{len(rs)} ({100*ok/len(rs):.0f}%)  failures {tally}")
    if show:
        d = json.load(open(args[0]))
        for lang in ("es", "fr", "ja"):
            cs = [c for c in d["chats"] if c["lang"] == lang][::max(1, 42 // show)][:show]
            for c in cs:
                print(f"--- {lang} | {c['scene']} | {c['level']}")
                for t in c["turns"]: print(f"  L: {t['user']}\n  G: {t['reply']}")
main()
