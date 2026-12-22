"""Builds the hosted place pictures (ADR-0106): crops the paper edge, doubles the size with a light sharpening for clean ink lines, writes
`packages/packs/<lang>/picture/<slug>-<hash>.webp` and the file name into the place's `picture` field of journey.json.

usage: place_pictures.py <folder with painted PNGs> <map.json>     map: {"<place id>": "<png name without extension>"}
"""
import hashlib
import io
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[3] / 'packages' / 'packs'
W, H = 960, 540


def picture(src: Path) -> bytes:
    im = Image.open(src).convert('RGB')
    w, h = im.size
    m = round(h * 0.055)  # the painted paper edge
    im = im.crop((m, m, w - m, h - m))
    w, h = im.size
    if w / h > W / H:
        d = round((w - h * W / H) / 2)
        im = im.crop((d, 0, w - d, h))
    else:
        d = round((h - w * H / W) / 2)
        im = im.crop((0, d, w, h - d))
    im = im.resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 70, 2))
    out = io.BytesIO()
    im.save(out, 'WEBP', quality=78, method=6)
    return out.getvalue()


def main() -> None:
    folder, mapping = Path(sys.argv[1]), json.loads(Path(sys.argv[2]).read_text('utf8'))
    by_lang: dict[str, dict[str, str]] = {}
    for place, name in mapping.items():
        by_lang.setdefault(place.split('.')[0], {})[place] = name
    for lang, places in by_lang.items():
        out = ROOT / lang / 'picture'
        out.mkdir(exist_ok=True)
        journey = ROOT / lang / 'content' / 'journey' / 'journey.json'
        text = journey.read_text('utf8')
        for place, name in places.items():
            data = picture(folder / f'{name}.png')
            slug = re.sub(r'[^a-z0-9]', '', place.split('.')[-1].split('-')[0])
            file = f'{slug}-{hashlib.sha256(data).hexdigest()[:10]}.webp'
            for old in out.glob(f'{slug}-*.webp'):
                old.unlink()
            (out / file).write_bytes(data)
            # a text edit keeps the hand-written layout of the file
            text = re.sub(rf'("id": "{re.escape(place)}",)( "picture": "[^"]*",)?', rf'\1 "picture": "{file}",', text)
            print(place, file, len(data))
        json.loads(text)
        journey.write_text(text, 'utf8')


if __name__ == '__main__':
    main()
