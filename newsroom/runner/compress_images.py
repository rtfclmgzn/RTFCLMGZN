#!/usr/bin/env python3
"""Keep story images light (2026-12-30).

Generated covers were landing at 0.4-2.8 MB each - some are PNG bytes saved
under a .jpg name, written whenever a runner had no Pillow to convert them.
Every image over the budget (or not really a JPEG) is resized to at most 1600 px
wide and re-saved as a progressive JPEG at quality 80, under the SAME filename,
so no article data changes. Idempotent: a second run touches nothing.

    python3 newsroom/runner/compress_images.py [--check]
"""
import io, pathlib, sys

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
DIRS = [ROOT / "web/assets/img/newsroom", ROOT / "web/assets/img"]
BUDGET = 360_000
MAX_W = 1600


def needs(p):
    if p.stat().st_size > BUDGET:
        return True
    with open(p, "rb") as f:
        return f.read(3) != b"\xff\xd8\xff"   # not actually a JPEG


def squeeze(p):
    im = Image.open(p)
    im = im.convert("RGB")
    if im.width > MAX_W:
        im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=80, optimize=True, progressive=True)
    data = buf.getvalue()
    if len(data) < p.stat().st_size or not open(p, "rb").read(3) == b"\xff\xd8\xff":
        p.write_bytes(data)
        return True
    return False


def main():
    files = sorted({f for d in DIRS if d.is_dir() for f in d.glob("*.jpg")})
    todo = [f for f in files if needs(f)]
    if "--check" in sys.argv:
        print("images over budget:", len(todo))
        return 1 if todo else 0
    before = sum(f.stat().st_size for f in todo)
    done = sum(1 for f in todo if squeeze(f))
    after = sum(f.stat().st_size for f in todo)
    print("compressed %d of %d images: %.1f MB -> %.1f MB" % (done, len(todo), before / 1e6, after / 1e6))
    return 0


if __name__ == "__main__":
    sys.exit(main())
