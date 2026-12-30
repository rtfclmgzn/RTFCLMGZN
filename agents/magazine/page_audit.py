#!/usr/bin/env python3
"""RTFCLMGZN — page audit that catches what the founder kept catching (2026-12-30).

audit_reader.py measures "fill" as the lowest element's bottom. A page whose five
rows are spread top-to-bottom with huge gaps between them scores 100% there and
still looks broken. This audit measures what a reader sees:

  GAP     the biggest empty vertical band between two pieces of content
          (or between the last content and the footer), as % of page height
  COLUMN  a two-column page whose text sits in one column with the other empty
  JUNK    "undefined" / "null" / "NaN" / "[object" printed on the page

    python3 agents/magazine/page_audit.py issue-006 [issue-005 ...] [--shots DIR]

Exit 0 = clean, 1 = defects. Needs playwright + chromium.
"""
import argparse, functools, http.server, json, pathlib, socketserver, sys, threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
WEB, DATA = ROOT / "web", ROOT / "functions" / "api" / "issue" / "_data"
GAP_LIMIT = 9.0   # % of page height

PROBE = r"""() => [...document.querySelectorAll('.mpage')].map((p, i) => {
  const pr = p.getBoundingClientRect(), H = pr.height || 1;
  const skip = el => el.closest('.mband,.mfolio-top,.mfolio-bot,.mtab,.mcover,.mfull,.mfoldhalf');
  const art = p.matches('.full,.l-ov,.tp-corner,.mq,.mcover,.mad,.mfull,.mphoto,.mopener,.mback,.mquote,.mfoldhalf,.tp-full,[class*=fullbleed]')
              || p.querySelector('.mcover,.mad-img,.mphoto-img');
  // leaf-ish text boxes
  const boxes = [];
  p.querySelectorAll('h1,h2,h3,p,li,td,th,b,span,div').forEach(el => {
    if (skip(el)) return;
    if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
    const r = el.getBoundingClientRect();
    if (r.height < 2 || r.width < 2) return;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0) return;
    boxes.push([r.top - pr.top, r.bottom - pr.top, r.left - pr.left, r.right - pr.left]);
  });
  // also count real images / charts as content
  p.querySelectorAll('img,svg,canvas,.tp-ro-img,.mchart,[style*="background-image"]').forEach(el => {
    if (el.closest('.mband')) return;
    const r = el.getBoundingClientRect(); if (r.height > H * .04) boxes.push([r.top - pr.top, r.bottom - pr.top, r.left - pr.left, r.right - pr.left]);
  });
  boxes.sort((a, b) => a[0] - b[0]);
  const band = p.querySelector('.mband'); const top0 = band ? band.getBoundingClientRect().bottom - pr.top : H * .06;
  const foot = p.querySelector('.mfolio-bot'); const bot0 = foot ? foot.getBoundingClientRect().top - pr.top : H * .94;
  let cur = top0, gap = 0, at = 0;
  for (const b of boxes) { if (b[0] > cur && b[0] - cur > gap) { gap = b[0] - cur; at = cur; } cur = Math.max(cur, b[1]); }
  if (boxes.length && bot0 - cur > gap) { gap = bot0 - cur; at = cur; }
  // one-column runover
  let col = false; const cols = p.querySelector('.tp-ro-cols');
  if (cols) { const c = cols.getBoundingClientRect(), mid = c.left + c.width / 2;
    const ps = [...cols.querySelectorAll('p')].flatMap(x => [...x.getClientRects()]);
    col = ps.length > 0 && ps.every(r => r.left < mid) ; }
  const t = p.innerText || '';
  const junk = /\b(undefined|null|NaN)\b|\[object /.test(t);
  return { page: i + 1, cls: p.className, art: !!art, gap: Math.round(gap / H * 1000) / 10, at: Math.round(at / H * 100),
           col, junk, words: t.split(/\s+/).length };
})"""


def serve(port):
    plus = json.dumps({"ok": True, "user": {"email": "qa@local", "plus": True, "tier": "plus"}})

    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k): super().__init__(*a, directory=str(WEB), **k)
        def log_message(self, *a): pass
        def do_GET(self):
            path = self.path.split("?")[0]
            if path.startswith("/api/issue/"):
                f = DATA / (path.rsplit("/", 1)[-1] + ".json")
                body = json.dumps({"ok": True, "issue": json.loads(f.read_text())}) if f.is_file() else '{"ok":false}'
                return self._send(body)
            if path.startswith("/api/auth/me"):
                return self._send(plus)
            if path.startswith("/api/"):
                return self._send('{"ok":false}')
            if not (WEB / path.lstrip("/")).is_file():
                self.path = "/index.html"   # SPA route (/read/<id>)
            return super().do_GET()
        def _send(self, body):
            b = body.encode(); self.send_response(200); self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)

    socketserver.ThreadingTCPServer.allow_reuse_address = True
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", port), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def audit(ids, shots, port=8131, viewport=(1320, 900)):
    serve(port)
    bad = 0
    with sync_playwright() as pw:
        exe = "/opt/pw-browsers/chromium"
        br = pw.chromium.launch(executable_path=exe) if pathlib.Path(exe).exists() else pw.chromium.launch()
        for iid in ids:
            pg = br.new_page(viewport={"width": viewport[0], "height": viewport[1]})
            pg.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
            pg.goto(f"http://127.0.0.1:{port}/read/{iid}")
            try:
                pg.wait_for_selector(".mpage", timeout=20000)
            except Exception:
                print(f"{iid}: reader did not open"); bad += 1; continue
            pg.wait_for_timeout(2500)
            res = pg.evaluate(PROBE)
            probs = []
            for r in res:
                why = []
                if r["junk"]: why.append("JUNK text")
                if r["col"]: why.append("COLUMN one column empty")
                if not r["art"] and r["gap"] > GAP_LIMIT: why.append(f"GAP {r['gap']}% at {r['at']}%")
                if why: probs.append((r, why))
            print(f"{iid}: {len(res)} pages, {len(probs)} with defects")
            for r, why in probs:
                print(f"  p{r['page']:>3} {'; '.join(why):40} [{r['cls']}]")
                if shots:
                    d = pathlib.Path(shots); d.mkdir(parents=True, exist_ok=True)
                    pg.locator(".mpage").nth(r["page"] - 1).screenshot(path=str(d / f"{iid}-p{r['page']:03}.png"))
            bad += len(probs)
            pg.close()
        br.close()
    return bad


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("ids", nargs="+")
    ap.add_argument("--shots")
    a = ap.parse_args()
    sys.exit(1 if audit(a.ids, a.shots) else 0)
