#!/usr/bin/env python3
"""Check the Claude login BEFORE the agent runs (2026-12-25).

When CLAUDE_CODE_OAUTH_TOKEN is revoked, every scheduled run used to go red
and GitHub emailed the owner ~8 times a day for weeks. Now this step asks the
API, with an empty request that costs nothing, whether the token is accepted.

  401 -> the login is dead: open/refresh ONE alert issue with fix steps, set
         dead=true so the agent step is skipped, and let the run end GREEN.
  anything else (400 = token fine, 5xx, network) -> dead=false, run normally,
         so a real outage still shows up as a real failure.
"""
import json, os, sys, urllib.request, urllib.error

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import login_alert as la  # noqa: E402

def main():
    out = os.environ.get("GITHUB_OUTPUT")
    tok = os.environ.get("CLAUDE_CODE_OAUTH_TOKEN", "").strip()
    dead, why = False, ""
    if not tok:
        dead, why = True, "CLAUDE_CODE_OAUTH_TOKEN secret is empty"
    else:
        req = urllib.request.Request(
            "https://api.anthropic.com/v1/messages", data=b"{}", method="POST",
            headers={"Authorization": "Bearer " + tok, "anthropic-version": "2023-06-01",
                     "anthropic-beta": "oauth-2025-04-20", "content-type": "application/json"})
        try:
            urllib.request.urlopen(req, timeout=20)
        except urllib.error.HTTPError as e:
            if e.code == 401:
                body = e.read(400).decode("utf-8", "replace")
                dead, why = True, "API said 401: " + body
        except Exception as e:  # noqa: BLE001 - network trouble is not a dead login
            print("::warning::login check could not reach the API (%s); running anyway" % e)
    if dead:
        la.raise_alert(la.CLAUDE_TITLE, la.CLAUDE_BODY % (la.SECRETS_PAGE, la.RUN_URL))
        print("::warning title=Claude login is dead - agent skipped::%s" % why[:300])
    else:
        print("Claude login OK")
    if out:
        with open(out, "a") as f:
            f.write("dead=%s\n" % ("true" if dead else "false"))

if __name__ == "__main__":
    main()
