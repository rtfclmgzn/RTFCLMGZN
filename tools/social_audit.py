#!/usr/bin/env python3
"""READ-ONLY. Lists every Instagram and Facebook post and which are repeats."""
import json, os, sys, urllib.parse
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "agents", "social"))
from post_social import HttpError, _graph_base, http_request, load_secrets
S = load_secrets(); M = S["meta"]; B = _graph_base(S); T = M["page_access_token"]

def get(path, **q):
    return http_request("GET", f"{B}/{path}?" + urllib.parse.urlencode({**q, "access_token": T}))

def every(path, **q):
    out, after = [], None
    while True:
        r = get(path, limit=50, **q, **({"after": after} if after else {}))
        out += r.get("data") or []
        after = ((r.get("paging") or {}).get("cursors") or {}).get("after")
        if not after or not (r.get("paging") or {}).get("next"):
            return out

def show(tag, fn):
    try:
        for row in fn():
            print(tag + " " + json.dumps(row, ensure_ascii=False))
    except (HttpError, KeyError) as e:
        print(tag + "_ERR " + str(e).replace(T, "***")[:400])

def scopes():
    d = get("debug_token", input_token=T).get("data") or {}
    yield {k: d.get(k) for k in ("type", "is_valid", "expires_at", "scopes")}

ig = M["instagram_business_id"]
show("SCOPES", scopes)
show("IGCOUNT", lambda: [get(ig, fields="username,media_count")])
show("IG", lambda: every(f"{ig}/media", fields="id,permalink,timestamp,caption,like_count,comments_count,media_type"))
show("FB", lambda: every(f"{M['page_id']}/posts", fields="id,created_time,message,permalink_url"))
