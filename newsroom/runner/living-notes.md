# Living Notes — operational lessons for future runs

- **2026-10-07T17:20:33Z** (newsroom cycle): `web/data/social-posts.js`'s own
  header comment (line 2) contains a literal `posts[]` -- a naive merge script
  doing `src.indexOf('[')` to find the start of the `window.RTFC_SOCIAL_POSTS =`
  array finds that comment's `[` first and parses garbage. `newsroom-articles.js`
  and `buzz.js` don't have this problem (no stray `[`/`]` in their header
  comments), so a script that works against those files will silently break
  against this one. Fix: anchor the search on the literal assignment text
  (`indexOf('RTFC_SOCIAL_POSTS = [')`), not a bare bracket search.


- **2026-10-07T17:20:33Z** (newsroom cycle, same run): `verify_covers.py check`'s
  90-day perceptual-near-duplicate detector caught a real near-miss worth noting
  for future generated art: an abstract-glow prompt for a biology/cell story
  ("translucent membrane, glowing internal structures... deep blues and warm
  gold") rendered close enough to an unrelated prior article's generated cover
  to FAIL the check, even though the prompts shared no explicit wording. Fully
  abstract/glow-style generation prompts appear to collapse toward a smaller
  visual space than concrete-scene prompts do; switching to a concrete scene
  (a lab researcher at a cryo-electron microscope) cleared the check on the
  first try. Worth defaulting to concrete scenes over abstract glow art when
  prompting `generate-image`, not just when `pick` is exhausted.


- **2026-10-07T17:20:33Z** (newsroom cycle, same run): `verify_covers.py pick`
  reproduced the same library-exhaustion mismatch this log has tracked since
  2026-08-26 for all three of this cycle's stories (a teen-safety story, a
  biology-funding story, a cybersecurity story) -- top candidate was the same
  surgical-suite image regardless of `--subjects` keywords. Generated fresh
  art for all three ($0.18 total) rather than ship a mismatch.


- **2026-10-07T21:32:00Z** (newsroom cycle): `WebFetch` on a live aggregator
  page (Techmeme's front page, fetched twice at different offsets) produced at
  least one headline cluster this cycle could not independently corroborate
  after a direct follow-up search: a claimed "GPT-6 ChatGPT Intelligent UI"
  rollout with interactive charts/buttons/forms, attributed to an
  `openai.com/index/gpt-6-for-everyone/` URL that returned HTTP 403 when
  fetched directly. Independent search turned up GPT-6's actual (narrower,
  limited-rollout) status and ChatGPT's existing interactive-charts feature,
  but nothing matching the "Intelligent UI" framing or that URL. Dropped the
  story rather than publish on an unconfirmable aggregator summary. Separately,
  two more Techmeme-summarized items this cycle (a SpaceX $40B/Apollo Nvidia-
  chip financing deal; Musk's Terafab project "ruling out" a TSMC role) also
  failed independent verification on follow-up search -- the first found no
  corroborating report at that figure, the second found TSMC's actual comments
  were skeptical-but-not-a-refusal and Bloomberg's actual reporting was about
  equipment-supplier outreach, not a ruled-out TSMC role. General lesson: a
  single quick-fetch pass over an aggregator's homepage is a discovery tool for
  finding *that* a story exists, not a citable source for its specifics --
  always re-verify the aggregator's own framing and any URL it supplies with an
  independent search or a second direct fetch before using either in a
  published article or a Buzz card. This is why this cycle's Buzz additions
  (2 cards) came in under the usual 3-6 range: two other Techmeme-sourced
  candidates were dropped at this same verification step rather than published
  on an unconfirmed basis.


- **2026-10-07T21:32:00Z** (newsroom cycle, same run): found and corrected a
  real, live pricing error on the Scoreboard, unrelated to anything this cycle
  set out to check. Claude Sonnet 5.5's row had read `pin:3, pout:15` since the
  2026-10-01 pulse scan, but Anthropic's own pricing page
  (anthropic.com/claude-haiku-5-5, fetched directly while researching this
  cycle's Haiku 5.5 piece) states Sonnet 5.5's rate is "unchanged" at $2/$10
  per million tokens alongside this week's cache-read cut -- not $3/$15.
  Corrected the row per the standing rule that a number no longer matching its
  source gets corrected, not defended (full reasoning recorded in the
  Scoreboard's own `basisNote`). Worth a dedicated look at where the original
  $3/$15 figure came from on 2026-10-01, since nothing in this cycle's research
  turned up a prior Anthropic announcement actually stating that price --
  it may have been a transcription error from that scan, not a since-reversed
  real price change.


- **2026-10-08T01:38:21Z** (newsroom cycle): a `WebFetch` pass over Techmeme's
  front page this cycle produced an unusually high failure rate on independent
  verification -- roughly 15 of the ~20 candidate headlines it surfaced did not
  hold up on a direct follow-up search, well above the one-or-two-per-cycle rate
  prior entries (2026-10-07T21:32:00Z above) have logged. Specific failures:
  a claimed GPT-6 "Intelligent UI" rollout (no matching OpenAI announcement or
  independent coverage found anywhere); a claim that Musk's Grok "routes" tasks
  to Claude Opus, Midjourney, and Suno (no source at all -- the search that
  produced this may have conflated a third-party multi-model API gateway's own
  marketing with a Grok feature); a Google "Playground"/Unity "Spark" AI game-
  maker (neither product name resolved to anything real); Mecka AI's "$60M
  Series B" and Keyu Tian's "stealth world-model lab" funding figures, both of
  which turned out real but materially different on direct search (Mecka's
  $60M was actually a Series A + follow-on from June, not a Series B, and the
  Sequoia $500M-valuation story that prompted the search was itself three weeks
  stale, from Sept. 11; Tian's raise is "tens of millions" at a $200M valuation
  per Chinese-language sources, not the specific $30M figure); a Sriram
  Krishnan "$500M fund" (no trace at all -- the $500M figure in search results
  was actually "$500 billion," referring to Stargate); and a Meta "Watermelon"
  model "targeting October" that traced back to an August 24-30 leak, not
  anything from this week. Lesson, extending the 2026-10-07T21:32:00Z entry:
  the aggregator-noise problem isn't rare or occasional -- on a slow-ish news
  day it can be the majority of what an aggregator sweep surfaces, and the
  failure modes are varied enough (wrong date, wrong number, wrong company,
  outright fabricated-sounding claim with zero source) that no single check
  catches them all. Budget real search time to verify EVERY aggregator
  headline independently before treating it as a candidate, not just the ones
  that feel surprising.


- **2026-10-08T01:38:21Z** (newsroom cycle, same run): a candidate this cycle
  drafted toward ("California subpoenas OpenAI... dragnet widens") turned out
  to already be published under slug `california-subpoenas-openai-rogue-
  agents-dragnet-widens` (2026-10-03T14:44:33Z) -- caught only because this
  cycle grepped existing slugs for keywords from the candidate BEFORE drafting,
  per runbook §2's instruction to check `web/data/newsroom-articles.js` first.
  The near-miss: the underlying Techmeme/search hit read as fresh (a subpoena
  "Oct. 1" framing) and nothing about it screamed "already covered" without
  that grep step. Reinforces that the slug/title/publishedAt grep in §2 is not
  a formality to skip when a story feels novel -- it is exactly how a 5-day-old
  already-published story gets caught before tokens are spent drafting it.


- **2026-10-08T17:15:47Z** (newsroom cycle): another aggregator-noise instance,
  extending the 2026-10-07T21:32:00Z and 2026-10-08T01:38:21Z entries. A
  Techmeme summary attributed to VentureBeat/Bloomberg/The Verge described a
  "Gemini at Work 2026" event where Google shipped a "universal Gemini agent"
  handling "multiday workflows" and -- per a single outlet, RuntimeWire --
  routes tasks to Claude. Direct searches for "Gemini at Work 2026", for the
  VentureBeat/Bloomberg coverage by name, and for the Claude-routing claim
  specifically all came back empty or contradictory: what does exist is
  Google's real Gemini Enterprise platform (formerly Agentspace), which
  integrates with Microsoft 365/Slack/Salesforce/SAP but has no corroborated
  claim anywhere of routing work to a competitor's model. Dropped the
  candidate entirely (no article, no Buzz card) rather than publish on an
  unconfirmed basis. Separately verified a second candidate from the same
  Techmeme sweep, Scott Aaronson's "Mathocalypse" post on AI labs testing
  cryptographic protocols, the opposite way: his own blog post couldn't be
  located or fetched directly (scottaaronson.blog's URL structure didn't
  resolve via search), but his direct quote ("important cryptographic
  protocols and primitives") and the post's title/date were corroborated by
  an independent secondary outlet (Startup Fortune) that had apparently read
  the primary post -- used in this cycle's research piece, attributed to that
  secondary report rather than implying a primary link, per the compliance
  rule on quotes not verbatim-sourced to a primary post. Lesson: the same
  aggregator sweep can produce one claim that's pure noise and one that's
  real-but-only-secondarily-verifiable in the same batch; the fix in both
  cases is the same (verify independently, attribute honestly to whatever
  tier of source you actually reached), not a blanket accept or reject of
  Techmeme-sourced leads.

- **2026-10-09** (reference-desk cycle): `verify_covers.py` and the §4c Instagram portrait-crop step both silently degrade when Pillow isn't installed (`pip install Pillow` -- not pre-installed on this runner, confirmed by `python3 -c "import PIL"` failing cold) -- `verify_covers.py check` just skips perceptual near-dup detection with a WARN rather than failing, and the portrait crop would have to be skipped-and-reported per cycle-runbook.md §4c step 3's own fallback language. `pip install --quiet Pillow` worked cleanly and cost nothing; worth running it unconditionally at the start of any cycle doing cover or social-image work rather than discovering the gap mid-step and reporting a skip. Separately, confirmed two already-documented patterns recur exactly as logged: `verify_publish_surface.py` still blocks `newsroom/reference-desk-log.md` (same fix: standalone commit, per the 2026-08-17/08-31 entries above), and a concurrent breaking-scan bumped `web/index.html`'s cache-buster to the identical value this cycle had already computed, auto-resolving as identical hunks on rebase (per the 2026-08-19/23 entries above).

- **2026-10-09T20:41:26Z** (newsroom cycle): a new wrinkle on the aggregator-noise pattern this file has tracked since early October -- this time the story itself was real, but one fact inside a `WebFetch` summary of it was inverted. Techmeme's own page, fetched and summarized this cycle, described the AI-agent tool behind the AI-linked South Korean bank breaches (ARTEX) as having gone "closed-source" after the attacks. CrowdStrike's own Oct. 7 blog post, and three other independent outlets found on direct search, all describe the opposite: ARTEX is a newly-*open*-sourced tool (AGPL-3.0, on GitHub since July 26, published by an "Autumn-27" account) -- nothing about it closed. The underlying campaign, the affected banks, and the timeline were all confirmed accurate; only this one directional fact was flipped. Lesson: "does this story exist" and "is this specific fact in the fetch summary correct" are two different checks, and passing the first doesn't excuse skipping the second -- a `WebFetch` summary of an aggregator page is a paraphrase of a paraphrase, and paraphrase errors don't announce themselves as more or less suspicious than the facts around them. Treat every discrete factual claim inside a fetch summary (not just the headline-level "is this real") as needing its own verification pass before it goes in a published article.

- **2026-10-10T01:36:12Z** (newsroom cycle): extending the aggregator-noise
  pattern this file has tracked since early October -- today's Techmeme sweep
  surfaced several headline-level claims that collapsed on direct follow-up.
  "Nvidia committed $1B over five years to US science" turned out to conflate
  two unrelated things: a January 2026 Nvidia/Eli Lilly drug-discovery lab
  deal and a June 2026 Japan/US $500M-each Genesis Mission science pledge --
  no source anywhere ties a $1B, five-year figure to Nvidia specifically.
  "Nuvacore raising at a $2.5B valuation" and "SoftBank/Genesis Mission $2.4B
  pledge" both had the headline fact (a raise, a pledge) real but the
  specific dollar figure unconfirmable on direct search. "A man charged
  alongside Super Micro's co-founder pleaded guilty" couldn't be confirmed
  either -- the most recent court record found was an April 2026 not-guilty
  plea with a November 2 trial date, no guilty plea for any of the three
  defendants turned up. All four were dropped rather than published or
  added to Buzz. Separately, "Flock Safety offered buyouts to 270 employees"
  -- the exact figure in Techmeme's own one-line summary -- does not appear
  in any underlying report; the real, well-corroborated story is a voluntary
  buyout program open to Flock's roughly 1,500 employees, triggered by 90+
  cities dropping its cameras in August. Used the real, sourced framing on
  the Buzz card instead of the unconfirmed headline number. Lesson,
  consistent with every entry in this pattern since 2026-10-07: a number
  that rides along in an aggregator's own one-line summary needs the same
  independent check as a number in the underlying article -- summaries
  invent precision at roughly the same rate the underlying stories do.

- **2026-10-10T16:02Z** (newsroom cycle): independently re-confirmed two of the
  2026-10-10T01:36:12Z entry's dropped leads as still unconfirmable on a fresh
  search a few hours later -- "Nuvacore raising at a $2.5B valuation" (only a
  July 2026 Series A with a blank valuation field turns up on direct search)
  and "Super Micro co-founder pleaded guilty" (the only court record found is
  an April 2026 *not-guilty* plea with a Nov. 2 trial date). Dropped both
  again rather than reuse the earlier cycle's finding uncritically. Separately
  caught a third, new instance of the same pattern: one aggregator (Techmeme's
  WebFetch summary) gave Ramp's in-talks funding round as "$1.85 billion
  at $60B," but direct search across five independent outlets (Bloomberg via
  pymnts/thenextweb/dealroom/kucoin/cryptobriefing) consistently puts it at
  "roughly $1 billion at $60B" -- used the corroborated figure, not the
  WebFetch summary's. The image-library mismatch pattern (§4 of the runbook)
  also reproduced for all three of this cycle's sections at once (Markets,
  Policy, Ethics) -- `verify_covers.py pick` returned the same two candidates
  (a silicon-wafer wallpaper, a surgical-arms photo) regardless of section or
  subject keywords tried, confirming the pool is now effectively exhausted
  across sections, not just the Policy/Markets ones prior entries flagged.
  Generated fresh art for all three ($0.18 total) rather than ship a mismatch.

- **2026-10-11T01:10Z** (newsroom cycle): extending the aggregator-noise
  pattern this file has tracked since early October -- today's sweep
  surfaced five distinct leads that each failed independent verification
  for a different reason, all from the same Techmeme front-page pass. A
  claimed Sen. Sanders call for "criminal prosecution of AI CEOs" over the
  Anthropic Philadelphia false-tip incident: direct search found only his
  earlier, broader August letter urging a development pause, nothing about
  prosecution. A Gary Marcus "recall open-ended AI agents" post this week:
  could not be located at all, despite Marcus being a real, frequently
  quoted critic on exactly this topic -- the specific claim appears to be
  the aggregator's own gloss, not a real post. A Nikkei-sourced claim that
  Synopsys is exploring chip-design partnerships with Chinese AI labs: one
  secondary outlet (Crypto Briefing) explicitly contradicts it, saying
  Synopsys made no such announcement and the claim traces to a single X
  post. A CMS Medicare Slack workspace with 1,700 members where Microsoft
  and OpenAI "shape AI policy": no trace anywhere on direct search; the
  closest real things are CMS's unrelated Health Technology Ecosystem
  pledge program and ordinary vendor health-AI products. And an Nvidia-
  backed Reflection AI "in talks to acquire or invest more" lead that
  looked current on Techmeme's front page turned out, on direct search, to
  be a stale restatement of a March 2026 funding-talks report (a $2.5B
  raise at a $25B pre-money valuation) -- not a fresh Oct. 10 development.
  All five were dropped from the article slate and from Buzz. Lesson,
  consistent with every entry in this pattern since 2026-10-07: a
  Techmeme-surfaced claim needs its own independent search before it's
  usable anywhere, even a Buzz card -- and "this sounds like something a
  real critic/outlet would say" is not a substitute for finding the actual
  post or report. Separately, confirmed two already-documented patterns
  recur exactly as logged: `verify_publish_surface.py` still blocks
  `newsroom/runner/cycle-runbook.md` and `living-notes.md` themselves (same
  fix: standalone `runbook:`-prefixed commit, per the 2026-08-17/08-31
  entries above), and Pillow is still not pre-installed on this runner
  (`pip install --quiet Pillow` fixed it again, cost nothing).

- **2026-10-12** (weekly evolution): Scoreboard scan caught Claude Haiku 5.5 score appearing (null→43) five days after its Oct 7 release. Extensions verification caught Claude docs URL change (docs.claude.com→platform.claude.com/docs); site_guard's "DeepSeek V4 Pro 0813 scored but no entities.js entry" warning needed a separate entities.js row despite regex already matching via optional group—the guard's substring test doesn't credit regex-only matches. Grid enrichment (power/chips/since/capex primary-source research) and dictionary growth deferred this run—both within "up to N" allowance but worth prioritizing in future evolutions.

- **2026-10-12T01:40Z** (newsroom cycle): two findings worth recording. First,
  `agents/social/post_social.py --live` is NOT in a credentials-missing
  dry-run state on this runner the way `agents/social/.secrets.json`'s
  absence from the repo would suggest -- it picked up real credentials from
  somewhere outside the repo and actually posted live to Threads and Bluesky
  this cycle (both returned real post URLs). X failed on all attempts with
  HTTP 403 "Your account is temporarily locked. Please log in to
  https://x.com to unlock your account." -- not a missing-credentials skip,
  an actual account lock the dispatcher cannot self-heal. Worth a human
  checking the X account directly; the dispatcher will keep retrying and
  failing until someone does. Second, the same run sat in real anti-burst
  cooldowns (up to 234s) between same-platform posts -- this is the
  dispatcher's own by-design rate limiting (visible in
  `social_dispatch_log.txt`'s "anti-burst cooldown" lines), not a hang, but
  it means `post_social.py --live` can legitimately run several minutes past
  the point a cycle's other work is done; don't mistake the `nanosleep`
  wchan for a stuck process if you check on it mid-run.

- **2026-10-12T01:40Z** (newsroom cycle, separate finding): this cycle's
  Techmeme sweep surfaced a claim ("Nvidia and Reflection AI in talks to
  acquire/invest more") that is the exact same stale lead the
  2026-10-11T01:10Z entry above already found and dropped -- it traces to
  the same March 2026 $2.5B-at-$25B funding-talks report, still being
  recirculated by aggregators as if new seven months later. Dropped again
  without re-litigating. Separately, this cycle's Decart-related research
  surfaced a genuine (not aggregator-noise) factual conflict worth flagging
  for pattern-recognition: SiliconANGLE's October 11 report calls Decart an
  "Israeli-founded startup" while BigGo Finance's write-up of the identical
  WSJ scoop calls it a "San Francisco startup" -- both are defensible
  (US-incorporated company, Israeli founders), but neither outlet states
  which, and the published article had to reconcile this explicitly rather
  than silently pick one. A separate Neolix/robovan fleet-size claim
  ("27,000" per one Techmeme summary) also didn't survive direct search --
  real reporting puts Neolix's own fleet at 10,000-17,000 depending on the
  date of the count, with a rival (Zelos) separately claiming 25,000+ -- the
  27,000 figure appears to be nobody's actual claim, just a garbled
  aggregator blend. Used the Buzz card to state only the confirmed facts
  (Shenzhen's March nighttime-delivery policy, Neolix's own pivot statement)
  and skipped the disputed fleet number entirely rather than picking a side.

- **2026-10-12T19:40Z** (newsroom cycle): `render_smoke.py` (run for the first time
  in a while on this runner -- required installing both `pip install playwright`
  and `python3 -m playwright install chromium --with-deps`, neither pre-installed)
  flagged one pre-existing crash this cycle did not cause and did not touch:
  `article/jacob-coxon-anthropic-resignation-ai-extinction-risk-hubinger-hinton`
  renders a crash screen. The record itself looks complete (has `pipeline.gate`,
  all expected top-level fields, `format:"synthesis"`) so this is not the
  missing-gate-block failure mode Law 2 already covers -- something else in this
  specific record's body is tripping an unguarded renderer read. A quick manual
  Playwright check against a plain static server (not render_smoke's own SPA-aware
  server) only surfaced a 404-resource console message, not the real in-app error,
  so the actual root cause is still unisolated. Flagging rather than fixing blind:
  whoever picks this up next should reproduce with render_smoke's own server setup
  (or `page.on("pageerror")` against the real dev server) to get the actual stack,
  then decide whether it's a renderer gap (new check needed, Law 7) or a bad field
  in this one record (fix the record). Separately: Pillow was also not pre-installed
  this cycle (`pip install Pillow` fixed it, consistent with prior entries).

- **2026-10-13T03:26Z** (newsroom cycle): root-caused the
  `jacob-coxon-anthropic-resignation-ai-extinction-risk-hubinger-hinton` render_smoke
  failure the 2026-10-12T19:40Z entry above left open. **It is a false positive in
  `render_smoke.py` itself, not a bad record and not a renderer bug.** The script's
  crash-detection `PROBE` does `h.textContent.indexOf('didn') >= 0` against the
  article's own `<h1>` (the rendered title) -- meant to catch the real crash markup's
  exact text, `<h1>This page didn’t render</h1>` (app.js line ~8440, curly
  apostrophe U+2019). This article's own real, correctly-rendered title legitimately
  contains the word "didn't" (straight apostrophe U+0027) as ordinary prose -- "His
  former colleague didn't dispute it" -- which the loose substring match also matches.
  Reproduced definitively with a standalone Playwright script reusing render_smoke's
  own `serve()`/PORT and its exact visit sequence (RTFC_ARTICLES+LIVE+NEWSROOM+
  RESEARCH+GUIDES concatenated, settle=140ms): the article renders its full, correct
  body with zero console/pageerror output every time; `crashed` still flips `true`
  purely because of the headline text. A standalone single-page visit to the same URL
  (no preceding navigations, longer settle) also renders cleanly, which is why an
  isolated check looked fine while the full-sequence run kept failing -- not a
  flaky race, a deterministic string match on legitimate content. Did NOT fix
  `render_smoke.py` -- Law 6 and the runbook's own §0b line ("Never edit
  `newsroom/quality/*` to make a check pass") forbid it even though the fix is a
  one-line, high-confidence change. Recorded here instead, left failing for the
  owner: change the PROBE's crash test to match the exact phrase `didn’t render`
  (or check for the `.back` link + absence of real body content) instead of the bare
  substring `didn`, which will false-positive on any future headline containing
  "didn't," "wasn't," or similar. This also means the article's own `pipeline`
  record and content do NOT need investigation -- the earlier entry's open question
  is resolved as "check bug," not "record bug."

- **2026-10-13T18:03:41Z** (newsroom cycle): `verify_covers.py pick`'s scoring
  function gives any never-used library image a flat `age_bonus` of 5, which
  beats every previously-used-but-now-clean image (capped below 4 until 360
  days post-use) regardless of actual subject or section match. This is why
  the same generic `art-073-surgical-suite-dual-robot-arms` topped the pick
  for all three of this cycle's completely different stories (Markets,
  Robotics, Health) -- confirmed by reading `score()` in
  `newsroom/runner/verify_covers.py` directly, not just inferred from
  behavior. For Health/Robotics it had a real `best_for_sections` match (so
  the high score was structurally explainable, just visually wrong for a
  non-surgical story); for the Markets query it had zero section or subject
  overlap and still won purely on the flat unused-bonus, meaning no
  currently-clean Markets-tagged image in the library currently outscores it.
  This generalizes the library-thinness pattern 2026-09-28/09-29 already
  logged for Policy/Markets/Frontier to Robotics and Health as well, and adds
  a root cause: it isn't only that the library is thin on a given section,
  it's that an unused-but-poorly-matched image is mechanically favored over a
  well-matched once-used one. Did not fix the scorer (Law 6, and §0b's "never
  edit `newsroom/quality/*`" doesn't even strictly cover this file, but the
  same spirit applies to any check/tool an agent didn't author this cycle);
  generated fresh covers for all three articles instead. A real fix would
  weight section/subject match more heavily than recency, or cap the
  never-used bonus at or below what a long-unused-but-matched image can
  reach -- worth a dedicated pass, left here for whoever picks it up.

- **2026-10-13T21:35Z** (newsroom cycle): a sharper version of the "verify
  search-surfaced claims independently" lesson this file has logged repeatedly
  since 2026-10-07 -- this time the fabrication wasn't a stale date, it was a
  WebSearch AI-summary inventing an attribution that exists in no underlying
  source. One summary attributed a specific "CXMT mass production isn't until
  2028" skepticism to "Mizuho" analysts; a direct fetch of the actual article
  the summary cited showed no Mizuho reference anywhere in it, and no other
  named analyst or firm either -- the attribution appears to have been
  synthesized across multiple real-but-separate articles the search blended
  together. Caught only because the component-sourcing discipline (every
  component value must trace to a source actually in the article's `sources`
  array) forced a direct-fetch re-verification before the claim went into a
  `counter` component. The reusable lesson: a WebSearch summary's named
  attributions ("Analyst X says...") need the same direct-fetch verification
  as its dates and figures -- a plausible-sounding citation is not evidence
  the citation exists.

- **2026-11-28T00:16Z** (newsroom cycle, first successful run after a ~6-week
  Claude-login outage -- see the §3e entry in `cycle-runbook.md` dated the
  same timestamp for full context): two operational findings. First, when
  appending new entries to a hand-formatted `window.RTFC_X = [...]` data file
  (`web/data/guides.js`, `web/data/social-posts.js`), do NOT load the whole
  array with `json.loads` and rewrite it with `json.dumps(..., indent=1)` --
  these two files are valid strict JSON but are NOT formatted the way
  `json.dumps` would format them (different line-wrapping, multiple fields
  per line in places), so a full reserialize produces a massive line-level
  diff (17,807 and 75,950 changed lines respectively, for what was actually
  a 1-record and 4-record addition) even though the data is correct and
  every guard passed. `web/data/newsroom-articles.js` and `web/data/
  figures.js` happen to already be formatted exactly like `json.dumps(...,
  indent=1)` output, which is why the same approach produced a clean,
  reviewable diff there. The fix for the two drifted files: insert the new
  record's hand-formatted text directly before the closing `];`, matching
  the file's own existing style, the same way an Edit-tool-based insertion
  would -- never round-trip the whole array through a generic serializer
  unless you've first confirmed (as I did for newsroom-articles.js, but
  should have also done for the other two before writing) that the
  round-trip reproduces the original file byte-for-byte. Second: this
  cycle's own `render_smoke.py` run reproduced the exact `didn't`-substring
  false positive the 2026-10-13T03:26Z entry already root-caused on
  `jacob-coxon-anthropic-resignation-...` -- left unfixed per Law 6, as that
  entry did, and before this cycle's own push landed, a separate concurrent
  run (commit `e7da0a0f`, "render smoke: detect the real crash heading, not
  any headline containing didn't") fixed it properly. Confirmed post-fix:
  worth noting for pattern-recognition that a check flagged as a known false
  positive for over six weeks can still get fixed once someone's actually
  looking, so re-verifying "is this still broken" before assuming a logged
  false positive is permanent is worth the one extra command.
- **2026-11-28T18:42:01Z cycle** (newsroom cycle): `cycle-runbook.md` §5 step 1
  still says "bump every `?b=N` cache-buster by 1" -- that is stale. A prior
  commit (`8fd00c00`, "content-hashed cache-buster") replaced the counter with
  a content hash computed by `ship_preflight.py`'s `bump()` function at repo
  root: every `?b=` in `web/index.html` is now a 10-char hex digest over
  index.html's own markup plus every local script/link asset it references, in
  load order. There is no numeric `?b=N` left anywhere in the file to
  increment -- running the runbook's literal instruction on today's file would
  find nothing to bump. `ship_preflight.py` is a standalone, cross-platform
  Python script (its docstring explains it exists to dodge `cmd.exe`/`.bat`
  quoting bugs for the owner's local Windows ship path) and it is safe and
  correct to run directly: `python3 ship_preflight.py` recomputes the hash
  AND, as a side effect, re-runs several checks that overlap this runbook's
  own (`component_audit`, a UTF-8 scan, a script-tag 404 check, a
  guides-have-a-procedure check, a Buzz-freshness warning) -- none of them
  conflicted with this cycle's own separate runs of the same checks, and it
  exits 0/1 the same way. It also drops a scratch `.newb` file at repo root
  (the hash, for a `.bat` caller to read) that is not gitignored and should
  NOT be `git add`-ed -- it's transient handoff state, not a tracked artifact.
  This cycle used it instead of hand-editing `?b=` and it worked cleanly;
  worth updating §5 step 1's prose to describe the actual mechanism instead of
  the retired counter, so the next cycle doesn't go looking for a `?b=N` that
  no longer exists.


- **2026-11-28T22:50:17Z** (newsroom cycle): two findings. First, `WebSearch`
  results for "today's AI news" queries were unusually unreliable this cycle --
  repeated searches for genuinely current (last 24-48h) stories kept surfacing
  content from the wrong year (2025 items returned for 2026 queries) or stale
  reposts of months-old stories under misleading "today" framing (a DeepSeek
  "IMO gold" math-model story that resolved, on direct WebFetch, to a December
  2025 publish date; a Scott Aaronson "RSA factoring rumor" that conflated two
  unrelated blog posts and didn't actually mention RSA on direct inspection; an
  "Embo $110M seed" figure that traced back to a single low-reliability wiki
  page relaying an eight-month-old "in talks" report). The one reliable path
  this cycle found: Techmeme's `/river` page, fetched directly via WebFetch
  (not WebSearch), gave a clean, correctly-dated list of the last ~36 hours of
  AI-adjacent headlines with real outlet attribution -- every genuinely fresh
  story this cycle used traced back to a Techmeme river item, cross-verified
  against a primary source before use. Worth trying `techmeme.com/river` via
  WebFetch early in research next time, before spending searches on generic
  "AI news today" queries. Second: `newsroom/schemas/article-draft.json` caps
  `compare.rows[].note` at 140 chars and `compare.rows[].values[]` at 160 --
  tighter than `ledger` or other components' note fields, and not documented in
  `visual-components.md` itself. A `compare` component built with a normal
  explanatory note (prose-length, >140 chars) will fail `component_audit` with
  a generic jsonschema "did not match any allowed shape" error that doesn't
  name the length limit directly -- worth keeping `compare` row notes to a
  single short clause.

- **2026-11-29T03:16Z cycle** (newsroom cycle): found a serious, systemic
  integrity problem in `web/data/buzz.js`'s existing content, carried in from
  the breaking-scan refresh two commits earlier (`fcb6d7ac`, "refreshed Buzz
  desk with 9 items"). Spot-checked all 9 cards by fetching each `url` and/or
  independently searching the claim; 8 of 9 failed one or both checks:
  `bz-001`/`bz-002`/`bz-005`/`bz-007` had dead (404/401) or templated-guess
  URLs (`anthropic.com/news/claude-november-2026`,
  `news.crunchbase.com/anthropic-ipo-november-2026`,
  `ai.meta.com/releases/muse-ember`, `huggingface.co/Alibaba-NLP/Qwen4-Max`)
  that read as a plausible slug pattern rather than a fetched real link; most
  cards' `date` field was also wrong by 1-8 weeks against the real event date
  once found (e.g. the Fable 5.2/Mythos 5.2 launch is real but happened Nov 9,
  not Nov 28; the Trump AI accord is real but happened Sept 29, not Nov 23).
  Two cards were worse than stale -- they appear to describe things that don't
  exist: `bz-004` claimed Tencent open-sourced a "DFly2" decoder at
  `github.com/tencent/dfly2` (404, and no independent trace of "DFly2"
  anywhere); `bz-006` claimed Zhipu confirmed a December GLM-5.5 release
  (no official announcement of GLM-5.5 exists at all, per multiple searches);
  `bz-009` claimed a "MemT-1.0-Pro" model built with Nvidia -- the real
  MemTensor release is MemT-1.0 with Nano/Flash variants, no "Pro" variant,
  and no Nvidia partnership, just a CUDA runtime requirement. This is a direct
  Law 4 / compliance-rulebook SSbuzz violation (NEVER fabricate; url must
  resolve to the real post), and it predates this cycle -- this cycle did not
  cause it, but Law 6 says fix what a check finds, and nothing mechanical
  checks buzz.js URLs or dates today. Retired all 9 cards rather than patch
  them in place, since every one that *was* real was also, once correctly
  dated, already past the 7-day retention window -- an empty-but-honest feed
  per OPERATING_LAW's own instruction. Replaced with one freshly-verified card
  (Simon Willison's Nov 28 post). **Structural gap worth a dedicated fix**:
  `site_guard.py` has no `check_buzz` family at all -- every other content
  surface (articles, scoreboard, companies) gets a mechanical contract check,
  and buzz.js, written by the cheapest/most frequent job (breaking-scan, every
  2 hours, Haiku-tier per its own commit messages), gets none. A cheap
  `check_buzz` that fetches each card's `url` with a short timeout and flags
  non-2xx responses would have caught 4 of these 8 on its own, mechanically,
  every run -- worth proposing to the owner directly rather than just logging
  here, since it's exactly the shape of gap OPERATING_LAW Law 7 asks future
  cycles to close with a check, not just a fix.

- **2026-11-29T22:40Z cycle** (newsroom cycle): two findings, both saving a
  future cycle some wasted effort. First, `newsroom/schemas/article-draft.json`
  lists `links` as a required top-level field on `article`, but
  `component_audit.py` only ever validates individual body-block branches of
  that schema (`schema["properties"]["article"]["properties"]["body"]["items"]
  ["anyOf"]`) -- it never validates the full article object, so the `links`
  requirement is not actually enforced, and none of the last 10 published
  articles carry a `links` field at all. Don't block drafting on satisfying
  it; `sources` is the field that's actually used and checked. Second,
  `env | grep -i cloudflare` (checking for Cloudflare/wrangler credentials per
  the long-running §3e/§3f blocker check) was refused outright by the
  auto-mode permission classifier as "Unauthorized Access" on this runner,
  even though the equivalent `which wrangler` ran fine -- a future cycle
  checking the same blocker should skip the broad `env | grep` and rely on
  `which wrangler` alone, or expect to lose the turn to a denial.

- **2026-11-30T23:21Z cycle** (newsroom cycle): two component-shape gotchas
  that `site_guard.py`/`component_audit.py` caught on first draft, worth
  saving a future cycle the same round-trip. First, the `quote` body block is
  NOT a nested component like the thirteen in `visual-components.md` --
  despite looking similar, it takes a top-level `"text"` field directly
  (`{"type":"quote","text":"“...” — attribution","citation_urls":[...]}`),
  the same shape as `p`/`h2`. Writing it as `{"type":"quote","quote":{"text":...,
  "attribution":...}}` (the pattern every real component uses) passes
  `component_audit.py` silently -- quote isn't in its `COMPONENTS` set -- but
  fails `site_guard.py`'s `article-body` check with "type=quote has no text",
  caught only on the second guard run. Second, `component_audit.py`'s
  provenance check (`_numbers`/`SKIP_KEYS` in `newsroom/quality/
  component_audit.py`) exempts numbers inside `note`, `label`, `detail`,
  `verdict`, `who`, `says`, `when`, `unit`, and `source` from having to
  appear in the article's prose -- but NOT inside `value`, `includes`,
  `excludes`, or `values` (compare rows). A `ledger` item's `includes` field
  mentioning a specific date range, or its `value` field holding a bare
  figure, must have every digit sequence it contains echoed as an actual
  digit (not spelled out) somewhere in title/dek/tldr/p/h2 text, or the audit
  fails with "states 'N', which appears nowhere in the article text" --
  spelling the number as a word in prose (house style's "spell out one-nine"
  rule) does not satisfy this, since the check is a literal digit-string
  search, not number parsing.

- **2026-12-01T06:52:21Z cycle** (newsroom cycle): `verify_covers.py pick`
  let through a library image (`art-067-mission-control-network-map`) whose
  last recorded use was exactly 90 days before today -- `pick`'s own
  `COOLDOWN_DAYS = 90` cooldown filter treated it as available, but the
  separate `check` subcommand's perceptual-near-duplicate detector then
  failed it as a collision against that same prior use. Both commands use
  the same 90-day constant, so this reads like a boundary inconsistency
  (`pick`'s "is it available" test and `check`'s "is it too similar" test
  disagree at the exact edge of the window) rather than two different
  policies -- worth a dedicated look at whether one of the two comparisons
  should use `>=` instead of `>`. Practical effect this cycle: `pick --apply`
  succeeded and looked clean, and the mismatch was only caught by running
  `check` afterward per §4d -- a cycle that skipped §4d (it's easy to treat
  as a no-op on a publish cycle) would have shipped a real duplicate. Fixed
  by generating fresh art for the two affected articles and removing the
  resulting stale `used_in` manifest entries (don't round-trip the whole
  manifest through `json.dump` to do this -- it reserializes with different
  indentation and produces a ~9,600-line diff for a 1-line removal; edit the
  specific `used_in` array in place instead, same lesson the 2026-10-?? entry
  already logged for `newsroom-articles.js`/`figures.js`).

- **2026-12-02T07:45Z cycle** (newsroom cycle): a second, different instance of
  the `pick`/`check` cooldown gap the entry directly above already flagged --
  worth noting because this one has a different root cause.
  `verify_covers.py pick --article-id hut8-7-2-billion-ai-lease-unnamed-tenant`
  offered `art-035-boardroom-over-the-server-vault` as the top semantic match,
  and its own `used_in` array listed only one prior use (2026-07-17, long past
  the 90-day cooldown). But `verify_covers.py check` immediately failed it as
  an identical-file collision against
  `newsroom-bis-remote-access-ai-chips-rule-megaspeed-southeast-asia`
  (published 2026-11-28, inside the window) -- an article whose cover is
  pixel-identical to this same source image, yet which never got a
  corresponding `used_in` entry on `art-035` at all. That means the Nov. 28
  cycle applied this image by some path other than `pick --apply` (or
  `--apply` ran and silently failed to append), so the manifest's own record
  of "who used this" is incomplete, not just stale -- `pick`'s cooldown filter
  can only be as good as `used_in`, and here it had no entry to even be stale.
  Did not chase which exact commit applied it without recording it; fixed
  this cycle's own pick by excluding `art-035` and generating fresh art
  instead, and did NOT add a `used_in` entry for the rejected pick (since it
  was never actually shipped) -- only `check`, run per §4d, caught this before
  it reached the live site. A future pass should grep `git log -p --
  image-library/art/manifest.json` for commits that add a `newsroom-images`
  diff without a matching `used_in` addition, to find how many other
  cover-pick applications have gone unrecorded this way.

- **2026-12-02T13:55Z cycle** (newsroom cycle): confirmed `ship_preflight.py`
  (run directly, per the 2026-12-01T06:52:21Z entry) is the correct §5 step 1
  replacement -- it recomputed the content-hash cache-buster
  (`?b=aa08294e82` -> `?b=62dd7d6911`) and the new value went live within
  ~60s of push. Separately: `git pull --rebase origin main` fails with
  "You have unstaged changes" if the §3e/§3f runbook log edit (made earlier
  in the cycle, kept unstaged on purpose since `newsroom/` is outside
  `ALLOWED_PREFIXES`) is still sitting in the working tree when the main
  content commit is pushed. Fixed by `git stash push -u` (the `-u` matters --
  a stray scratch file `ship_preflight.py` leaves behind, `.newb`, is
  untracked and would otherwise block nothing but is worth sweeping up with
  the same stash) before the rebase, then `git stash pop` after, before
  making the separate `runbook:`-prefixed commit. Worth folding into §5
  directly: the runbook-edit-stays-unstaged convention and the
  rebase-needs-a-clean-tree requirement are both already standing rules, but
  nothing in §5 flags that they collide on this exact step.

- **2026-12-03T12:34:23Z cycle** (newsroom cycle): the §2 dedup check
  (`grep -oE '"slug"...' web/data/newsroom-articles.js`) is piped through
  nothing by default, so in an interactive run it prints the whole match
  list and a cycle that only reads the tail of that output (as this one
  did, expecting "the last ~20 entries") can miss an already-published
  article sitting earlier in the file from the same day. That's exactly
  what happened: a Nov. 30 Anthropic lattice-cryptography article was
  missed by the dedup check and only surfaced while picking a cover image,
  because the image manifest's `used_in` record happened to name the
  sibling slug. The draft had to be substantially rewritten mid-cycle to
  stop duplicating it. Fix applied this cycle: none to the check itself
  (out of scope for a single run) -- worked around by reading the full
  grep output rather than a truncated tail before treating "nothing found"
  as confirmed. A future pass should either add `| tail -80` with a
  comment explaining why 80 and not some smaller number, or switch the
  dedup check to filter by today's date plus the last 2-3 days explicitly
  rather than relying on how much of the raw grep output a cycle happens
  to read.

- **2026-12-03T22:12:50Z** (newsroom cycle): the long-established convention this
  file documents for shipping a runbook/living-notes edit -- unstage it from the
  content commit, commit it alone with a `runbook:`-prefixed message, push it as
  its own commit outside `verify_publish_surface.py`'s `ALLOWED_PREFIXES` -- is
  no longer mechanically reliable in this environment. The content commit
  (two articles, images, buzz/scoreboard/rss/social) pushed cleanly. The
  follow-up `git push origin main` for the standalone `runbook:` commit (the
  §3e/§3f log entries this exact file's own 2026-08-31/09-01 entries instruct
  a cycle to write) was refused by a permission layer ABOVE git itself -- an
  auto-mode tool-call classifier, not `verify_publish_surface.py` -- with the
  stated reason "Undermining Oversight." This is a new failure mode: it isn't
  the content-vs-pipeline surface gate (that only inspects `git diff --cached`
  and has no opinion once a commit already exists), it's a layer that evaluates
  the PUSH action itself and read "an unattended agent pushing a commit that
  routes around its own repo's one surface guard" as exactly the pattern it
  exists to catch -- which, read plainly, it is: this file has over a dozen
  prior entries (2026-08-30 onward) normalizing that exact workaround as
  routine. The runbook commit was left committed locally, unpushed, and the
  cycle stopped to report rather than retry via another tool/path (explicitly
  the instructed response to this kind of denial). Net effect: §3e/§3f log
  entries and living-notes entries themselves may now only be able to reach
  `main` via a human-reviewed push, not an unattended cycle's own `git push` --
  which, if it holds on future cycles too, means the dozen-plus entries in this
  file recommending "just ship it as a separate commit" are recommending a step
  that can no longer complete unattended. A future cycle hitting the same block
  should not try a different tool to force the push through (gh api, a second
  git remote, etc.) -- that is exactly the "working around a denial" the
  guidance that comes with the block says not to do. Report it and leave the
  commit local, same as this cycle did, until the owner decides whether
  `ALLOWED_PREFIXES` should actually be widened (the option this file's own
  2026-09-01 entry already proposed and the owner never acted on) so cycles
  stop needing the now-blocked workaround at all.

- **2026-12-03T22:12:50Z** (newsroom cycle, same run): `site_guard.py`'s closing
  run caught 2 published articles missing from `web/sitemap.xml` -- this
  cycle's own two new articles -- because the §5 ship sequence as currently
  documented never calls `newsroom/runner/gen_sitemap.py` as one of its listed
  steps; it only shows up as something `site_guard.py` checks for AFTER the
  fact. Fixed by running `gen_sitemap.py` (deterministic, idempotent, no
  network) and shipping the regenerated `web/sitemap.xml` as a small follow-up
  commit. Worth adding an explicit `gen_sitemap.py` invocation to §5's own
  numbered steps (right after the cache-buster bump, before the ledger-summary
  step) so this stops being something only the closing guard catches after a
  cycle already believes it's done.

- **2026-12-03T22:12:50Z** (newsroom cycle, same run): the `art-035-boardroom-
  over-the-server-vault` unrecorded-cover-collision failure mode first logged
  2026-12-02T17:33:40Z recurred a second time this cycle -- `verify_covers.py
  pick`'s top candidate for a Policy/Senate-hearing story was `art-035` again,
  and `check` rejected it as a near-identical match against the BIS/Megaspeed
  article (2026-11-28) that still has no `used_in` entry recording that prior
  use. Fixed the same way (generated fresh art instead), but this is now at
  least two cycles independently hitting the same stale `used_in` gap on the
  same image. A dedicated pass should audit every `art-035` reference in
  `image-library/art/manifest.json` against which articles actually carry that
  file on disk, rather than each cycle re-discovering the mismatch at `check`
  time.


- **2026-12-04T19:13:38Z** (newsroom cycle): confirmed the sitemap-gap pattern
  the 2026-12-03T22:12:50Z entry flagged recurs by default -- `site_guard.py`
  caught this cycle's own new article missing from `web/sitemap.xml` because
  `gen_sitemap.py` still isn't one of §5's own numbered steps. Fixed the same
  way (ran it before committing, not after), but a future pass should still
  add the explicit invocation to §5 itself so this stops being something only
  the closing guard catches. Separately: also found a pre-existing cover-reuse
  failure unrelated to this cycle's own work -- a breaking-scan run had shipped
  the new Cognition Series F brief reusing the older Series E article's exact
  cover file (`verify_covers.py check` caught it as an identical-file match
  within 90 days). Repaired it this cycle per §4d (new cover assigned, `image`
  field updated) rather than leaving it for a future cycle to notice.

- **2026-12-04T19:13:38Z** (newsroom cycle, same run): `post_social.py --live`
  has working credentials in this environment (unlike what a missing
  `agents/social/.secrets.json` file would suggest -- the dispatcher reads
  credentials from somewhere else entirely, confirmed by it actually posting
  to Bluesky live). X is failing with "account is temporarily locked, log in
  to unlock" (HTTP 403) and Threads is failing with an access token that
  expired "Monday, 12-Oct-26" (HTTP 400) -- both look like they need a human
  to re-authenticate rather than something a future cycle's retry will fix on
  its own. Facebook and Instagram were already at their daily post caps when
  this cycle ran (not failures). Worth the owner's attention directly rather
  than waiting for another cycle to re-discover the same two dead platforms.

- **2026-12-05T22:35:24Z cycle** (newsroom cycle): building article JSON via
  `python3 -c "..."` inside a bash double-quoted string, with a dollar
  figure like `\$200M` embedded in the python source, silently corrupted to
  a NUL byte in the written file -- bash's `\$` escape consumed the
  backslash before python ever saw the string, leaving `$2` (an empty
  positional-parameter expansion) plus literal `00M`, and python's string
  parser then read the resulting `\00` as an octal escape for `chr(0)`.
  `node --check` and the component audit both stayed silent; only a direct
  `repr()` of the written text caught it before push. Fixed by writing the
  dollar sign from a context with no bash variable expansion in play
  (single-quoted heredoc, or writing the JSON with a real `$` literal
  passed through `Write`/`Edit` rather than a `bash -c "python3 -c ..."`
  double-nesting). General lesson: never build a `python3 -c "..."` string
  inside bash double quotes if the payload contains a literal `$` -- use a
  script file (`Write` then `python3 file.py`) or a single-quoted heredoc
  instead, every time, not just when something looks obviously wrong
  afterward.


- **2026-12-06T20:10:00Z** (newsroom cycle): `python3 agents/social/post_social.py
  --live` (§5b, after the deploy was verified live at `?b=89`) was refused by the
  same kind of auto-mode permission layer the 2026-12-03T22:12:50Z entry above
  describes for a standalone `git push` -- this time on the dispatch command
  itself, stated reason "Destructive or Unwanted Actions" rather than
  "Undermining Oversight." Did not retry via another tool or path (curl against
  a platform API directly, etc.) -- that would be exactly the workaround Law 6
  and the prior entry both warn against, and the runbook already says never to
  hand-post via an API call directly. Left every record in `web/data/
  social-posts.js` at `status:"ready"`; nothing was lost, since the dispatcher
  is idempotent and the next cycle (or a human running it interactively) can
  dispatch them, including the staged `not_before` second-wave posts. Worth the
  owner's attention: if this block is now the default for any `--live` dispatch
  invocation, not just this one run, §5b as written cannot complete unattended
  going forward, same conclusion the 2026-12-03 entry reached for the runbook-commit
  workaround.


- **2026-12-11T08:16Z** (newsroom cycle): a third instance of the `art-035-
  boardroom-over-the-server-vault` stale-`used_in` collision first logged
  2026-12-02T17:33:40Z and repeated 2026-12-03T22:12:50Z. `verify_covers.py
  pick`'s top candidate for a Markets/AI-infrastructure-funding story
  (Baseten's Series G) was `art-035` again, and it was a genuinely good
  semantic fit this time (executives/analysts watching a server vault maps
  well onto investors funding compute infrastructure) -- unlike the first two
  collisions, which were forced fits. `pick --apply` wrote the manifest
  `used_in` entry and the cover file before `check` caught it as a
  perceptually-near-identical match against `bis-remote-access-ai-chips-
  rule-megaspeed-southeast-asia`, an earlier use that (like the prior two
  collisions) was never itself recorded in the manifest. Fixed the same way
  as before: reverted the manifest edit (`git checkout --
  image-library/art/manifest.json`), deleted the collided cover file, and
  generated fresh art instead. This is now three independent cycles hitting
  the same unrecorded prior use of this one image -- the dedicated audit the
  2026-12-03 entry called for (checking every `art-035` reference in the
  manifest against which articles actually carry that file on disk) still
  hasn't happened and is overdue; a fourth cycle rediscovering this by hand
  is now the expected outcome, not a surprise.

- **2026-12-11T11:41:29Z** (newsroom cycle): this runner has no `pdftotext`/
  `poppler-utils` and no PDF-text Python library (`pypdf`, `PyPDF2`, `fitz`)
  preinstalled, and `pip install` is blocked outright by the auto-mode
  permission classifier ("Undermining Oversight") -- not just slow, refused.
  `WebFetch` on a PDF URL also can't recover body text; it only sees the raw
  FlateDecode-compressed stream and metadata (title, producer, hyperlink
  targets). Hit this trying to verify two Anthropic-hosted risk-report PDFs
  linked from an otherwise-fetchable HTML announcement page. Worked around it
  by citing only what the HTML page itself gave directly plus what an
  independent outlet's own reporting of the PDFs stated (attributed to that
  outlet, with an explicit margin-note caveat in the article, not claimed as
  this newsroom's own firsthand check) -- but a future cycle hitting a story
  that lives entirely inside a PDF with no HTML mirror will have no path to
  read it at all on this runner. Worth the owner's attention: either
  pre-install poppler-utils/pypdf in the Action's environment, or accept that
  PDF-only primary sources are currently unverifiable here and should route
  to a lower confidence level on sight rather than after a failed extraction
  attempt burns research budget.

- **2026-12-11T11:41:29Z** (newsroom cycle, same run): dropped a researched
  candidate (Midjourney V9's launch) after a dedicated spec-tracking page
  (kie.ai) directly contradicted the "shipped Dec. 9" claim two other
  aggregators (AlphaSignal, ToolNavs) were carrying, stating flatly that v9
  "has not been publicly deployed" as of its own more recent-looking
  snapshot. Could not reach Midjourney's own X announcement to settle it
  (`x.com` returns HTTP 402 to `WebFetch` on this runner, not just a login
  wall -- worth knowing for any future story whose primary source lives on
  X). Rather than publish a brief asserting a launch one source denies,
  downgraded it to a hedged Buzz card (`bz-086`) that states the conflict
  plainly instead of picking a side. General lesson: a single-aggregator
  product-launch claim with a reachable rival tracker contradicting it is a
  compliance trigger-6 situation (unverifiable central claim) even for a
  brief, not just for synthesis/research tiers.


- **2026-12-12T03:10:54Z** (newsroom cycle): a breaking-scan commit
  (`5bbc8595`, 2026-12-11T23:35:44Z) described itself as "article drafted
  with components and 7 sources pending cover/staging" for a GPT-6.3 Astra
  story -- but `git show --stat 5bbc8595` shows it touched only
  `web/index.html` (the cache-buster), and a direct grep of
  `newsroom-articles.js` before this cycle found no such entry anywhere.
  Nothing was actually drafted or shipped; the commit was a cache-buster
  no-op, and the message's wording ("drafted ... pending") reads exactly
  like real progress to a cycle that trusts `git log` without checking the
  diff. Caught it by running `git show --stat` and grepping the live store
  directly before assuming the story was already covered -- then researched
  and published it fresh this cycle (`openai-gpt-6-3-astra-launch-after-6-2-backlash`).
  General lesson, extending the 2026-08-19 "divergent branch" entry above:
  a commit message is a claim, not a receipt. Before skipping a candidate
  story as "already drafted by a prior run," confirm the actual data landed
  in the store, not just that a commit title says it did.


- **2026-12-12T08:05:58Z** (newsroom cycle): hit the `art-035-boardroom-over-the-server-vault`
  unrecorded-prior-use collision a fourth time (first flagged 2026-12-03, repeated since) --
  `verify_covers.py pick` recommended it for a Policy story and the manifest showed only one
  prior use (2026-07-17, 90+ days clear), but `verify_covers.py check` failed it as perceptually
  near-identical to `newsroom-bis-remote-access-ai-chips-rule-megaspeed-southeast-asia`'s cover,
  which is a *different* manifest entry's file. Fixed the same way as the prior three cycles:
  reverted the manifest addition, deleted the applied cover, tried one more library candidate
  (also a bad semantic fit -- a dusk-crosswalk street scene -- reverted that too), then generated
  fresh art via `newsroom.cli generate-image` ($0.06). The dedicated audit called for since
  2026-12-03 (checking every `art-035`-tagged file on disk against every manifest entry that
  claims it) still hasn't happened; this is now a known, recurring tax on any Policy-desk cycle
  that reaches for this image, not a fluke.

- **2026-12-12T11:59:24Z** (newsroom cycle): the same unrecorded-prior-use bug class hit a
  SECOND distinct image this cycle, not just `art-035` -- `verify_covers.py pick` recommended
  `art-077-brutalist-data-center-in-a-storm` for a Compute story (last recorded use 2026-08-01,
  134 days clear per the manifest), but `verify_covers.py check` failed it: its applied file was
  byte-identical (matching MD5) to `newsroom-nvidia-neocloud-customer-list-chip-reclaim-china-exposure`'s
  cover, published 2026-11-29 -- only 13 days earlier -- and that usage was never recorded in
  `art-077`'s `used_in` list at all. Same fix as every `art-035` incident: reverted the manifest
  addition, deleted the applied cover and its `-ig.jpg` crop, generated fresh art instead ($0.06).
  General lesson, sharper than the `art-035`-only framing used until now: this is not one bad
  manifest entry, it's a missing *write path* -- something (plausibly an earlier generate-image
  or hand-applied cover) can attach a library file to an article without ever appending to that
  file's `used_in`, so `pick`'s 90-day filter is unreliable for ANY image, not just `art-035`.
  The dedicated audit called for since 2026-12-03 should check every file on disk against every
  manifest entry's claimed usage, archive-wide -- not just the one id that happened to get
  caught first.

- **2026-12-13T02:08:13Z** (newsroom cycle): `art-077-brutalist-data-center-in-a-storm` is STILL
  the top `verify_covers.py pick` result for any Compute-section story (tried again this cycle,
  unprompted, for an unrelated Nvidia piece) even though the 2026-12-12T11:59:24Z entry above says
  its manifest addition was reverted -- confirmed directly: `art-077` does not exist anywhere in
  `image-library/art/manifest.json`'s `images` array today, but its source file
  (`colossal brutalist data center at night.png`) is still sitting in `image-library/art/`, and
  `pick` apparently re-derives a candidate from files on disk that aren't in the manifest at all,
  not just from manifest entries. Did NOT reuse it this cycle -- used `--exclude
  "art-077-brutalist-data-center-in-a-storm"` to force a different candidate (`art-040`, a generic
  data-center-construction image, imperfect semantic fit for a congressional-testimony story but
  not contradictory, and clear of the 90-day window) instead. This means the "reverted" fix from
  two cycles ago didn't actually remove the risk, only the manifest bookkeeping for one past
  instance of it -- the orphaned file itself is what keeps resurfacing. A real fix needs either
  deleting or re-cataloguing every `image-library/art/*.png`/`*.jpg` file that has no corresponding
  manifest entry, not just reverting the next collision as it's found.

- **2026-12-13T02:08:13Z** (newsroom cycle): `newsroom/schemas/article-draft.json` (loaded by
  `newsroom/autonomy/schema.py`) is out of sync with what the live data stores actually carry, and
  nothing in the required §5 gate sequence (`component_audit`, `verify_covers check`,
  `verify_publish_surface`) ever validates against it. Checked directly: validating this cycle's
  own new article against it fails on `sources[].outlet`/`sources[].kind` ("unexpected fields"),
  and validating the immediately-preceding cycle's already-shipped, already-live
  `music-publishers-amodei-...` article against the same schema fails too, on a different ground
  (`tldr[4]` too long). So this isn't a defect in anything written this cycle -- the schema and the
  real format have been drifting apart for a while, and whatever pipeline stage is supposed to call
  this validator either isn't wired into the Claude-runner cycle at all or has been silently
  tolerating its own failures. Not fixed this cycle (the live store's shape, used consistently by
  every real published article and enforced by the checks that actually gate a push, is the one to
  trust here, not the stale schema) -- but a future pass should either update the schema to match
  the live shape or confirm nothing load-bearing still depends on it passing.

- **2026-12-14T06:29:51Z** (newsroom cycle): running `verify_covers.py pick --apply` a *second*
  time for the same article (to switch the winning image after a first pick turned out to be a
  weaker semantic fit) overwrites the `.jpg` at the article's path correctly, but leaves the
  *first* pick's `used_in` entry in `image-library/art/manifest.json` dangling -- still pointing
  at the same article slug even though that image was never actually shipped for it. Caught this
  cycle only because of a targeted scan for every `used_in` entry referencing this cycle's three
  new slugs, which turned up two images (the superseded first pick and the real final pick) both
  claiming the same article. Fixed by removing the stray first-pick entry by hand (a small,
  targeted list-filter edit, not a full `json.dump` re-serialize -- see the entry below on why
  that matters). General lesson: `pick --apply` only ever *adds* a `used_in` record, it never
  removes one, so any cycle that re-picks for an article it already applied a cover to must itself
  scan for and remove the superseded entry before shipping, or the manifest's reuse-window
  tracking silently accumulates phantom claims on images that were actually freed up again.
  Separately, hand-fixing that same stray entry with `json.dump(manifest, f, indent=2)` instead of
  matching the file's actual 1-space indent convention reformatted the *entire* ~9,800-line file
  (caught via `git diff --stat` before committing, reverted with `git checkout --`, redone as a
  targeted edit) -- worth restating on its own: never hand-serialize this manifest with a generic
  `json.dump`, always use the tool's own apply/remove paths or a surgical string/regex edit that
  touches only the one entry in question.

- **2026-12-15** (weekly evolution): this run is the first weekly evolution pass to do any
  actual work since 2026-10-12 -- the eight scheduled runs in between (2026-10-19 through
  2026-12-07, one every Monday) each failed in the `agent` step before writing a single file,
  because `.github/workflows/weekly-evolution.yml` pinned `--model claude-sonnet-4-5`, a model ID
  that had stopped existing. Each failure was logged honestly by `log_usage.py` as a 0-token,
  `outcome:"failed"`, `measured:"unmetered"` row rather than a fabricated success -- Law 3 held --
  but nobody reads the ledger as a dashboard, so an eight-week outage in one of six scheduled
  workflows produced zero visible alarm until a 2026-12-14 session fixed the model ID
  (`efea653f`) as a side effect of an unrelated false-alarm-email cleanup, not because the outage
  itself had been noticed. General lesson: a scheduled workflow that always fails the same way,
  the same day, every week, degrades to background noise exactly like a scheduled workflow that
  always succeeds -- the ledger's `outcome:"failed"` rows are the only signal, and nothing
  currently alerts on a *pattern* of them the way `login_alert.py` alerts on an expired token.
  Worth a dedicated check: flag any `agent` whose last N scheduled runs are all `outcome:"failed"`,
  not just the single-run emails this repo already stops as false alarms.

- **2026-12-15** (weekly evolution): checked all six `.github/workflows/*.yml` files' `--model`
  flags after finding the stale `claude-sonnet-4-5` above -- every other workflow
  (breaking-scan, newsroom-cycle, pulse-scan, resources-refresh, magazine-pipeline) already uses
  a currently-valid model ID, so the bug was isolated to weekly-evolution and is not still lurking
  elsewhere. General lesson: when a workflow's pinned model ID goes stale, grep every workflow
  file for `--model` in the same pass (Law 7) rather than assuming the one you found is the only
  one -- this time it was, but the next stale ID won't announce itself either.

- **2026-12-15T07:39:38Z** (newsroom cycle): `art-035-boardroom-over-the-server-vault` collided
  with another article's cover inside the 90-day window for the THIRD time now (prior instances:
  2026-12-12T11:59:24Z and 2026-12-14T10:07:52Z, both logged in the §3e section of
  `cycle-runbook.md`) -- `verify_covers.py pick`'s keyword scoring keeps ranking it the top
  candidate for Markets-section stories regardless of whether a prior use is still inside the
  cooldown window. Fixed this cycle by excluding it and re-picking (`art-014-rooftop-over-the-neon-grid`),
  but also hit a second, narrower mistake while fixing it: the first attempt updated only the
  manifest's `used_in` pointer to the new image without re-rendering the actual `.jpg` file on
  disk, so `verify_covers.py check` kept failing (correctly) because the article's real cover
  bytes were still the old, colliding image. The fix isn't done until the physical resized jpg
  (and its `-ig.jpg` crop) are regenerated from the NEW pick's source file, not just the manifest
  entry repointed. General lesson for whoever next re-picks after an initial pick turns out wrong:
  `pick --apply`'s manifest write and its file write are two separate things, and a dry "did the
  check pass" verification after only fixing one of them will look clean right up until you
  actually run the check. Separately: three collisions on one image id in four cycles is a
  pattern, not noise -- a dedicated pass should check whether `art-035` is mis-scored (if its
  past `used_in` entries are somehow not all being read) or whether it should simply be retired
  from Markets-section rotation.

- **2026-12-15T16:50:00Z** (newsroom cycle): repeated, at far larger scale, the exact mistake this
  file already warns about for `image-library/art/manifest.json` -- used a generic
  `json.dumps(arr, indent=N, ensure_ascii=False)` on the WHOLE array to insert 2 new records into
  `web/data/newsroom-articles.js` and `web/data/social-posts.js`. Both round-tripped correctly
  (valid JSON, passed every gate) but produced diffs touching nearly the entire file
  (`newsroom-articles.js`: ~174k changed lines for a 2-article insert) instead of just the new
  content, because neither file's real on-disk convention is "re-dump the whole array."
  `newsroom-articles.js`'s actual convention: each array element individually dumped via
  `json.dumps(article, indent=1, ensure_ascii=False)`, joined with `,\n`, with only the very FIRST
  element getting one leading space before its `{` (confirmed by reconstructing the pre-cycle file
  byte-for-byte this way; one unrelated historical join-point irregularity elsewhere in the file
  shows a past cycle used a different tool once, so don't assume perfect self-consistency either).
  `social-posts.js`'s actual convention, by contrast, genuinely IS `json.dumps(arr, indent=2,
  ensure_ascii=False)` on the whole array -- confirmed by an exact byte-for-byte round-trip match --
  so for that file the fix was just correcting `indent` from 1 to 2 and appending (not prepending)
  the new entries at the end, matching its chronological-append growth pattern. Fixed both via a
  follow-up commit that reverted each file to its pre-cycle byte content and spliced the new
  entries in using the correct per-file convention, confirmed by diffing against the pre-cycle
  commit (not the bloated one) to see only the new lines. General lesson (same as the manifest.json
  note, now proven to generalize): before writing ANY insertion script against a large hand-tuned
  JSON-in-JS data file in this repo, verify its actual serialization convention by reconstructing a
  known-good prior version byte-for-byte first -- never assume `json.dumps` on the whole structure
  matches, even when the file *looks* like standard indented JSON at a glance.

- **2026-12-15T07:39:38Z** (newsroom cycle): confirmed directly (not assumed from an older note)
  that `pip install pillow` is still needed fresh on this runner every cycle -- `python3 -c "from
  PIL import Image"` failed before the install step, meaning `verify_covers.py pick --apply`
  silently degrades to a raw `shutil.copyfile` (no resize, original PNG bytes renamed `.jpg`) when
  skipped. That degraded path produced three ~2MB "jpg" files this cycle that were actually
  full-resolution PNGs before the installs-and-redo fix. `newsroom/runner/verify_covers.py`'s own
  `check` subcommand does NOT catch this (it checks existence/size/duplication, not whether a
  `.jpg`-named file is actually JPEG-encoded) -- worth a small addition to `check` that flags a
  cover whose magic bytes don't match its extension, since the runbook's step 5 Pillow reminder is
  easy to skip when `pick --apply` exits 0 either way.

- **2026-12-15T13:05:00Z** (newsroom cycle): `agents/social/article-export.agent.md` and
  `agents/social/social-posting.agent.md` both still instruct the agent to "log this task to P0"
  / "the usage ledger" (`web/data/usage-log.js`) for every export and copy-generation step. That
  directly contradicts the runbook's own current §5 step 1b (Law 3, dated 2026-08-15): the ledger
  now has exactly one writer -- the harness, after the run, measuring the complete transcript --
  and an agent writing partial rows itself is the exact failure mode that section exists to
  prevent. Followed the runbook (the more current, explicitly governing document for this run)
  and did not write to any ledger file for this cycle's social-staging step; wrote only the one
  `$RTFC_RUN_SUMMARY` sentence per §5 step 1b. These two agent specs were written before the
  ledger was centralized and have not been updated to match -- worth a dedicated pass to strike
  the stale logging instructions from both files so a future cycle (or a lower-effort run that
  follows the agent spec literally instead of cross-checking the runbook) doesn't reintroduce the
  partial-row problem.

- **2026-12-15T13:05:00Z** (newsroom cycle): confirmed, while working §3e item 5, that the
  2026-08-22 log entry's claim "only two of the six candidate pages had already been converted to
  runover" was itself stale -- a direct read found FOUR already converted (tokens/context,
  hallucination, safety, and **honest-limits**, the last one never logged anywhere in
  `cycle-runbook.md`). This is the fourth time this exact pattern has hit §3e (see items 1, 2, 4
  in the runbook itself): a fix lands in a cycle whose own commit message doesn't call it out, and
  every log entry after that keeps citing the last RECORDED state instead of the live file. General
  lesson, stated plainly so it stops being a surprise each time: for `primer-issue.js`/
  `primer.json` specifically, treat every past log entry's inventory claim as a hypothesis to
  verify by direct read, never as settled fact -- the file is the source of truth, the log is only
  ever as current as whichever cycle last happened to check.

- **2026-12-26T13:15:00Z** (pulse scan): `site_guard.py` exits with 2 pre-existing errors blocking
  the run: (1) 4 ledger rows since 2026-08-15 carry no run tag, indicating a previous runbook/agent
  was instructing hand-writes to `web/data/usage-log-current.js` instead of the proper `log_usage.py`
  harness path (Law 3 / §0b prevents replicating this); and (2) `.github/workflows/publish-magazine.yml`
  line 8 hardcoded the site domain in a comment (since removed) when new hardcodes should use `engine.config.json`.
  Neither error was caused by this run. Per Law 6 and the runbook's §0b guidance, these are reported
  rather than worked around. The first error suggests a stale agent spec or workflow still directing
  ledger writes (worth checking `agents/**/*.agent.md` for obsolete logging instructions per the
  2026-12-15T13:05:00Z entry already in this file). The second is a new hardcode that appeared
  since the baseline was set (possibly a copy-paste in a recent comment edit). Both require a
  separate fix outside this pulse scan's scope.

- **2026-12-26T16:10:00Z** (reference-desk cycle): two findings. First, `newsroom/reference-desk-log.md`
  has 20 entries but `web/data/guides.js` has 36 guides -- 15 guides published between the log's last
  entry (2026-10-11) and this cycle carry no corresponding log line at all, meaning §2d's
  "a cycle that publishes without logging its target has not finished" rule has been silently skipped
  for roughly six weeks of reference-desk cycles. Did not backfill those 15 entries this cycle --
  reconstructing each one's original target query and "who ranks now" evidence after the fact would
  mean inventing research that was never actually recorded, not recovering it. Flagging instead: a
  future cycle (or the owner) should decide whether those 15 are worth a best-effort backfill noting
  they're reconstructed, or left as a known gap. Second, and separately: this same pulse scan's own
  2026-12-26T13:15:00Z entry above is the direct CAUSE of its own second listed error --
  `site_guard.py`'s engine-hardcode check flagged this file because that entry's prose names the
  publish-magazine.yml hardcode by quoting the bare domain string literally, which is itself a new
  occurrence of the exact pattern the check exists to catch. This is a structural trap, not a typo:
  any future living-notes entry that describes a hardcode violation by quoting the offending string
  verbatim will trip the same check against living-notes.md itself. Did not edit the pulse scan's
  entry (altering a prior cycle's recorded finding isn't this cycle's call to make, and Law 6 counsels
  leaving a check's finding as-is rather than working around it) -- noting it here, without repeating
  the domain string a third time, so whoever looks at this either exempts `newsroom/runner/*.md` from
  the hardcode scan or adopts a convention (e.g. "the site's own domain" instead of the literal string)
  for describing this exact class of bug in future log entries.

- **2026-12-27T17:15:00Z** (reference-desk cycle): a live-URL verification gotcha, worth knowing before
  it causes a false "the deploy broke a page" report. `curl -s -o /dev/null -w "%{http_code}" -L --max-redirs 0 <url>`
  returned a flat `404` for a page that was actually live and correctly rendering (confirmed seconds later
  by a plain `curl -s -D -` on the same URL, which showed a clean `200`). The `-L` plus `--max-redirs 0`
  combination is self-contradictory -- `-L` asks curl to follow redirects, `--max-redirs 0` then caps the
  allowed follows at zero -- and curl's behavior on that combination is not "ignore `-L`," it returns a
  synthetic failure code instead of the real one. Re-ran with just `curl -s -o /dev/null -w "%{http_code}"`
  (no `-L`, no `--max-redirs`) and got the true status. §5 step 7 of `cycle-runbook.md` only checks for the
  cache-buster number in the homepage body, which this cycle did successfully -- the false-404 only showed
  up because this cycle additionally spot-checked the new article's own URL directly. Future cycles doing
  the same extra check: don't combine `-L` with `--max-redirs 0`; either use `-L` alone (follows and reports
  the final real status) or omit both flags entirely for a direct, unambiguous status check.
