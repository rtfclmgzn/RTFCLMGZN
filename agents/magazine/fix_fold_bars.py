#!/usr/bin/env python3
"""Find and fix gatefold art with black bars baked into the image (2026-12-30).

The image model sometimes answers a 3:2 request with a ~21:9 picture letterboxed
inside the 3:2 canvas, so the centerfold reads as a thin strip between two black
bands. Small bars (under ~8% of the height) are trimmed and the art re-chopped.
Large ones need new art: --regen asks gen_image for a fresh full-frame picture
(up to 3 tries, each one checked) before chopping.

    python3 agents/magazine/fix_fold_bars.py --check          # list offenders, exit 1 if any
    python3 agents/magazine/fix_fold_bars.py --trim           # trim the small ones
    python3 agents/magazine/fix_fold_bars.py --regen prompts.json   # regenerate the listed files
"""
import json, os, sys
from PIL import Image, ImageStat

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
IMG = os.path.join(ROOT, "web", "assets", "img")
sys.path.insert(0, HERE)
import fold_chop  # noqa: E402


def bars(path):
    im = Image.open(path).convert("L"); w, h = im.size
    def flat(box):
        s = ImageStat.Stat(im.crop(box)); return s.mean[0] < 12 and s.stddev[0] < 6
    top = 0
    while top < h and flat((0, top, w, top + 1)): top += 1
    bot = 0
    while bot < h and flat((0, h - 1 - bot, w, h - bot)): bot += 1
    return top / h, bot / h


def bases():
    return sorted(f for f in os.listdir(IMG) if f.endswith(("-centerfold.jpg", "-verticalfold.jpg")))


def mode_of(f):
    return "center" if "centerfold" in f else "vertical"


def check():
    bad = []
    for f in bases():
        t, b = bars(os.path.join(IMG, f))
        if max(t, b) > 0.02:
            bad.append((f, t, b)); print(f"{f}: top {t:.1%} bottom {b:.1%}")
    return bad


def trim(f, t, b):
    p = os.path.join(IMG, f); im = Image.open(p).convert("RGB"); w, h = im.size
    im = im.crop((0, int(h * t) + 1, w, h - int(h * b) - 1))
    im = fold_chop.center_crop_to(im, w / h).resize((w, h), Image.LANCZOS)
    im.save(p, quality=88, optimize=True); fold_chop.chop(p, mode_of(f))


def regen(manifest):
    sys.path.insert(0, os.path.join(ROOT, "agents", "social"))
    import gen_image
    ok = True
    for e in json.load(open(manifest, encoding="utf-8")):
        out = os.path.join(IMG, e["file"])
        for attempt in range(1, 4):
            prompt = e["prompt"] + (" The picture fills the entire canvas edge to edge: no black bars, "
                                    "no letterboxing, no borders, no empty bands at the top or bottom.")
            tmp = out + ".new.jpg"
            try:
                gen_image.generate(gen_image.styled(prompt), tmp, e["ratio"], gen_image.DEFAULT_MODEL)
            except SystemExit as ex:
                print("generation failed:", ex); continue
            t, b = bars(tmp)
            print(f"{e['file']} attempt {attempt}: bars top {t:.1%} bottom {b:.1%}")
            if max(t, b) <= 0.02:
                os.replace(tmp, out); fold_chop.chop(out, mode_of(e["file"])); break
            os.remove(tmp)
        else:
            ok = False; print(f"{e['file']}: no clean picture in 3 tries; left as it was")
    return ok


if __name__ == "__main__":
    a = sys.argv[1:]
    if "--regen" in a:
        sys.exit(0 if regen(a[a.index("--regen") + 1]) else 1)
    bad = check()
    if "--trim" in a:
        for f, t, b in bad:
            if max(t, b) <= 0.08:
                trim(f, t, b); print("trimmed", f)
    sys.exit(1 if bad else 0)
