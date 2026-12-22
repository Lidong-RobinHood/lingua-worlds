#!/usr/bin/env python3
"""Builds a guide's call portrait kit (ADR-0104) from source pictures. Build tool only: nothing here runs in the app.

  portrait_kit.py --base base.png --crop crop.json --depth depth.png --out packages/packs/es/content/portrait \\
      [--e1 e1.png --e2 e2.png --e3 e3.png] [--voice female --voice Monica]

Inputs
  base   the painted portrait, 3:4 (768x1024 is what the app was designed for)
  crop   json {"crop":[x,y,size], "fc":[cx,cy,rx,ry], "rm":[l,t,w,h], "re":[l,t,w,h]}: the square the mouth and blink frames were painted from
         (pixels of the base) and the face boxes as fractions of the base
  depth  a depth map of the base (grey = near, light), any size; made by `--onnx depth.onnx` (a monocular depth network, one run on the base)
         when `--depth` is not given. Channel R is the depth, G a feathered background mask the shader uses for the night grade.
  e1 e2 e3  frames of the same face painted from the crop square: mouth slightly open, mouth open, eyes closed (optional)

Output (all WebP, file names carry a content hash so a picture never changes under its address; the app serves them from `portraits/<lang>/`)
  a-<h>.webp d-<h>.webp [m1-<h>.webp m2-<h>.webp ey-<h>.webp] and portrait.json, the `PackPortrait` of core/ports/pack.ts.
The mouth and blink layers are colour-matched to the base on a ring just inside their box and feathered, so that they blend in.
Run with Pillow and numpy (onnxruntime only for --onnx). Python only here, like the other build tools (CLAUDE.md stack).
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def webp(im, q=84, lossless=False):
    b = io.BytesIO()
    im.save(b, 'WEBP', quality=q, method=6, lossless=lossless)
    return b.getvalue()


def depth_from_onnx(base, path):
    import onnxruntime as ort
    s = ort.InferenceSession(path, providers=['CPUExecutionProvider'])
    x = np.asarray(base.resize((392, 518), Image.BICUBIC), np.float32) / 255
    x = ((x - [.485, .456, .406]) / [.229, .224, .225]).transpose(2, 0, 1)[None].astype(np.float32)
    d = s.run(None, {'pixel_values': x})[0].squeeze().astype(np.float32)
    d = (d - d.min()) / (d.max() - d.min())
    return Image.fromarray((d * 255).astype('uint8')).resize((288, 384), Image.BICUBIC)


def depth_image(base, args):
    if args.depth:
        d = Image.open(args.depth)
        if d.mode == 'RGB':
            return d.resize((288, 384), Image.BICUBIC)
        m = d.convert('L').resize((288, 384), Image.BICUBIC)
    else:
        m = depth_from_onnx(base, args.onnx)
    g = m.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(13))
    return Image.merge('RGB', (g, m, g))


def layer(base, frame, crop, box):
    W, H = base.size
    x, y, s = crop
    ref = np.asarray(base.crop((x, y, x + s, y + s)), np.float32)
    e = Image.open(frame).convert('RGB').resize((s, s), Image.LANCZOS)
    rx, ry, rw, rh = box
    bx = [round(rx * W) - x, round(ry * H) - y, round((rx + rw) * W) - x, round((ry + rh) * H) - y]
    w, h = bx[2] - bx[0], bx[3] - bx[1]
    m = Image.new('L', (s, s), 0)
    ImageDraw.Draw(m).ellipse([bx[0] + w * .1, bx[1] + h * .12, bx[2] - w * .1, bx[3] - h * .12], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(min(w, h) * .08))
    E = np.asarray(e, np.float32)
    ring = np.zeros((s, s), bool)
    ring[bx[1]:bx[3], bx[0]:bx[2]] = 1
    ring &= np.asarray(m) < 90
    shift = ref[ring].mean(0) - E[ring].mean(0)
    e = Image.fromarray((E + shift).clip(0, 255).astype('uint8'))
    e.putalpha(m)
    return e.crop(bx), shift


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--base', required=True)
    ap.add_argument('--crop', required=True)
    ap.add_argument('--depth')
    ap.add_argument('--onnx')
    ap.add_argument('--e1')
    ap.add_argument('--e2')
    ap.add_argument('--e3')
    ap.add_argument('--out', required=True)
    ap.add_argument('--voice', action='append', default=[], help='a word of a device voice name that fits the guide (repeat, best first)')
    args = ap.parse_args()
    if not args.depth and not args.onnx:
        sys.exit('give --depth or --onnx')
    base = Image.open(args.base).convert('RGB')
    c = json.load(open(args.crop))
    os.makedirs(args.out, exist_ok=True)
    files = {}
    def put(key, tag, data):
        name = f"{tag}-{hashlib.sha256(data).hexdigest()[:10]}.webp"
        open(os.path.join(args.out, name), 'wb').write(data)
        files[key] = name
        print(f'{key:7} {name} {len(data) // 1024} KB')
    put('base', 'a', webp(base, 86))
    put('depth', 'd', webp(depth_image(base, args), lossless=True))
    for key, tag, src, box in (('mouth1', 'm1', args.e1, 'rm'), ('mouth2', 'm2', args.e2, 'rm'), ('blink', 'ey', args.e3, 're')):
        if not src:
            continue
        im, shift = layer(base, src, c['crop'], c[box])
        print('        colour shift', shift.round(1), 'size', im.size)
        put(key, tag, webp(im, 88))
    kit = {'version': 1, 'files': files, 'size': list(base.size), 'face': c['fc'], 'mouth': c['rm'], 'eyes': c['re']}
    if args.voice:
        kit['voiceHints'] = args.voice
    json.dump(kit, open(os.path.join(args.out, 'portrait.json'), 'w'), ensure_ascii=False, indent=1)
    print('portrait.json written')


if __name__ == '__main__':
    main()
