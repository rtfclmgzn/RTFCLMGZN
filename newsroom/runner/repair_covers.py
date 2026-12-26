#!/usr/bin/env python3
"""Give every article that repeats another's cover (within 180 days) a fresh,
story-specific generated image. One-off repair, 2026-12-25.

Runs the cover gate with a 180-day fail window, takes each failing article
(always the NEWER of a duplicate pair), generates a new cover from its own
title and summary, writes it to a new path (so caches can't serve the old
picture) and points the article at it. Repeats until the gate is clean or
nothing more can be fixed. Needs GEMINI_API_KEY (Actions secret).
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "newsroom" / "runner"))
import verify_covers as vc  # noqa: E402
from newsroom.autonomy.image_generate import generate_cover_image  # noqa: E402

FAIL_RE = re.compile(r"^FAIL\s+(\S+?):\s+same cover as")


def failing_surfaces() -> list[str]:
    out = subprocess.run(
        [sys.executable, str(ROOT / "newsroom/runner/verify_covers.py"), "check",
         "--fail-window", "180", "--cooldown", "180"],
        cwd=ROOT, capture_output=True, text=True).stdout
    seen, res = set(), []
    for line in out.splitlines():
        m = FAIL_RE.match(line)
        if m and m.group(1) not in seen:
            seen.add(m.group(1))
            res.append(m.group(1))
    return res


def find_entry(surface: str):
    for rel, global_name in vc.DATA_FILES:
        for e in vc.load_array(str(ROOT / rel), global_name):
            if isinstance(e, dict) and (e.get("id") == surface or e.get("slug") == surface):
                return rel, e
    return None, None


def repoint(rel: str, entry: dict, new_image: str) -> bool:
    """Swap this entry's image value in the JS data file, touching only the
    occurrence nearest the entry's id so other entries are never changed."""
    path = ROOT / rel
    text = path.read_text(encoding="utf-8")
    old = entry.get("image") or ""
    key = entry.get("id") or entry.get("slug")
    anchors = [m.start() for m in re.finditer(re.escape(json.dumps(key)), text)]
    if not anchors or not old:
        return False
    pat = re.compile(r'("image"\s*:\s*)' + re.escape(json.dumps(old)))
    best = None
    for a in anchors:
        for m in pat.finditer(text):
            d = abs(m.start() - a)
            if d < 400000 and (best is None or d < best[0]):
                best = (d, m)
    if not best:
        return False
    m = best[1]
    text = text[:m.start()] + m.group(1) + json.dumps(new_image) + text[m.end():]
    path.write_text(text, encoding="utf-8")
    return True


def library_covered() -> list[str]:
    """Articles from the last 180 days still wearing art-library pictures
    (owner: readers recognise them). Newest first; already re-covered ones
    (path ends -vN.jpg) are skipped, so this runs down to zero and stays there."""
    from datetime import datetime, timedelta, timezone
    src = vc.manifest_source_map()
    now = datetime.now(timezone.utc)
    rows = [u for u in vc.collect_uses() if u["kind"] == "article" and u["surface"] in src
            and u["date"] and now - u["date"] <= timedelta(days=180)
            and not re.search(r"-v\d+\.jpg$", u["image"])]
    rows.sort(key=lambda u: u["date"], reverse=True)
    return [u["surface"] for u in rows]


def prompt_for(entry: dict) -> str:
    title = entry.get("title") or entry.get("headline") or entry.get("id")
    dek = (entry.get("dek") or entry.get("summary") or entry.get("excerpt") or "")[:300]
    return ("Editorial news cover for this specific story, a distinct scene unique to it "
            "(its subject, setting and key objects; no text, no logos): %s. %s" % (title, dek))


def main() -> int:
    done, failed = [], []
    # Articles that got a synthesized placeholder in an earlier run (budget cap)
    # get a real generated cover now.
    regen = [x.strip() for x in os.environ.get("RTFC_REGEN_IDS", "").split(",") if x.strip()]
    regen += library_covered()
    for attempt in range(3):
        todo = [s for s in (regen if attempt == 0 else []) + failing_surfaces() if s not in failed and s not in done]
        if not todo:
            break
        print("pass %d: %d article(s) to re-cover" % (attempt + 1, len(todo)))
        for surface in todo:
            # Leave half the day's image budget for new articles and magazines.
            if len(done) >= int(os.environ.get("RTFC_MAX_IMAGES", "55")):
                print("  daily repair quota reached - the rest go tomorrow")
                break
            rel, entry = find_entry(surface)
            if not entry:
                print("  skip %s (not an article entry)" % surface)
                failed.append(surface)
                continue
            n = 2
            while (ROOT / ("web/assets/img/newsroom/%s-v%d.jpg" % (surface, n))).exists():
                n += 1
            rel_img = "assets/img/newsroom/%s-v%d.jpg" % (surface, n)
            out = ROOT / "web" / rel_img
            try:
                generate_cover_image(ROOT, prompt=prompt_for(entry), out_path=out)
            except Exception as e:  # noqa: BLE001
                print("  generation failed for %s (%s) - left for the next run" % (surface, str(e)[:160]))
                failed.append(surface)
                continue
            if repoint(rel, entry, rel_img):
                done.append(surface)
                print("  re-covered %s -> %s" % (surface, rel_img))
            else:
                print("  could not repoint %s in %s" % (surface, rel))
                failed.append(surface)
    left = failing_surfaces()
    print("REPAIR done=%d unresolved=%d" % (len(done), len(left)))
    for s in left:
        print("  still failing: %s" % s)
    return 0


if __name__ == "__main__":
    sys.exit(main())
