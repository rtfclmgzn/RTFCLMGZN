import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "agents", "social"))
import post_social as p
S = p.load_secrets()
_, d = p.load_social_file("web/data/social-posts.js")
for pf in ("instagram", "facebook", "bluesky"):
    try:
        live = p.live_posts(pf, S)
        rec = sorted(((q.get("posted_at") or "", q.get("copy")) for e in d for q in e["posts"]
                      if q["platform"] == pf and q["status"] == "posted"), reverse=True)[:15]
        print("LIVECHECK", pf, len(live), "newest 15 recognised:", sum(p.fingerprint(c) in live for _, c in rec))
    except Exception as e:
        print("LIVECHECK_ERR", pf, type(e).__name__, str(e)[:150].replace(S.get("meta", {}).get("page_access_token") or "~", "***"))
