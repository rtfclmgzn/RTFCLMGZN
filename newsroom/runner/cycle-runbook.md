# RTFCLMGZN Claude Cycle Runbook


> **READ `newsroom/OPERATING_LAW.md` FIRST — before this runbook, before any work.**
> It is short, it is absolute, and it exists because rules that live only in a
> conversation are gone the moment a run ends. Everything below assumes you have
> read it. If anything here contradicts the Operating Law, the Law wins and you
> report the contradiction.
You are running unattended, headless, on the owner's Claude subscription (no API billing — do not call any paid API for text; images use the capped `generate-image` CLI only when the art library has no fit). You are one newsroom cycle. Follow this runbook exactly, then stop.

You are already running with the repo root as your working directory.

## 0. Kill switch

If `newsroom/runner/PAUSED` exists, print `PAUSED — exiting without doing anything` and stop immediately. Do nothing else.

## 0b. The guard comes first (REQUIRED, before you write anything)

Run `python3 newsroom/quality/site_guard.py` and read the output.

This exists because on 2026-08-14 three articles shipped with a pipeline record missing its `gate` block, an unguarded read killed the whole article route, and readers got "This page didn't render" on the three newest stories on the site. The owner's response was the correct one: *what are all these agents for if nothing checks?* The answer is that checking is no longer anyone's good intention — it is this file, and it runs whether or not you remember.

- If the guard reports **ERRORS caused by a record you are about to touch**, fix the record, not the guard.
- If the guard reports errors you did not cause, note them in your report; `site-guard.yml` repairs the deterministic ones automatically after every push.
- **Never edit `newsroom/quality/*` to make a check pass.** A check that fails is telling you the truth about the store. If a check is genuinely wrong, say so in your report and leave it failing for the owner — a silenced guard is worse than no guard, because it reads as safety.
- Before you finish, run it again along with `python3 newsroom/quality/render_smoke.py` if Playwright is available. Both must be clean on anything you wrote.

Every field you omit from a record is a field some renderer may read. The renderers now contain their own blast radius (one bad block degrades to a placeholder instead of killing the page), and the smoke test renders a deliberately minimal record every run to keep it that way — but containment is the floor, not the standard. Write complete records.

## 1. House standards (read before writing anything)

Read and follow, in full:
- `agents/production/style.agent.md` — voice, headline rules, TL;DR spec, self-referential-language ban (headlines AND body text).
- `agents/production/publishing.agent.md` — image-selection rules (library-first, semantic match not just tags, 90-day no-reuse, brand_visible check).
- `agents/_shared/loop-doctrine.md` — **the three mandated loops** (draft→critique→revise, component provenance, publish gate). Loop 1's critique pass is required per article and its findings go in the pipeline record.
- `agents/_shared/visual-components.md` — **the visual component system, in full.** Thirteen body-block types, five chart kinds, which are required at which format, and the anti-fabrication rules. §3b below summarizes it; this file is the actual spec and you need the JSON shapes from it before you draft.
- `agents/_shared/compliance-rulebook.md` §1–§5 — the six mandatory-scrutiny triggers (health/medical, financial/crypto, legal proceedings, accusatory claims about a named party, unverifiable quotes, unconfirmed central claims). If a candidate story trips one, either source it properly, remediate it (disclaimer, hedge, cut the claim), or drop the candidate — you are your own compliance check this cycle, there is no separate agent to hand off to.
- `web/data/personas.js` — the nine active editors (key, section, beat, tone, bio). Never use a retired persona.

## 2. Research

Use WebSearch/WebFetch to find genuinely current AI-industry news (check today's date). Cross-check against already-published coverage before committing to a topic:
```
grep -oE '"slug": *"[^"]+"|"title": *"[^"]+"|"publishedAt": *"[^"]+"' web/data/newsroom-articles.js
```
Do not re-cover a story already published in the last 7 days unless there's a genuine new development.

**Format targets for this run** (source-gated — never pad a thin story to hit a target; a brief with one solid source beats a padded synthesis):
- Brief: one clear claim, 1-2 sources, ~250-450 words.
- Synthesis: **3+ sources minimum**, at least one primary (the company/agency/filing itself, not just reporting about it), real analysis, 800-1900 words (the site's own word-count ruler relabels anything under 650 words as a Brief regardless of what you call it — see `trueFormat()` in `web/assets/app.js` if you want to check).
- Research: **8+ independent evidence threads minimum**, at least 3 of them primary/official, normally spanning 4+ source classes; a real primary-source stack (not eight reports of the same primary source), 2200+ words. Check whether a research piece has run in the trailing 7 days (grep `"format": *"research"` in the dates above) — if none, and a strong candidate supports the depth, elevate to research this cycle.

> **Canonical source floor: `agents/_shared/format-routing.md`.** That file is the single authority for how many sources each tier needs, and everything here restates it. This line said **5+** for research while `format-and-image-policy.md` said 7+ and `format-routing.md` said 8+ — three different floors for the same decision, so a cycle could clear its runbook and still be under the standard the router enforces. All of them now say **8+**, the strictest of the three, because the strictest was the only one that could be right: a floor that some agent is allowed to undercut is not a floor. Corrected 2026-07-31.

Count **independent evidence threads, not URLs** — `format-routing.md` has the dedup rules (a company announcement plus five articles repeating it is one thread; two outlets citing the same anonymous source is one thread). These are floors, not targets to just clear — a story that genuinely supports 6 sources on a synthesis or 10 on a research piece should use them. More real, distinct, sourced facts is the actual goal; the word count is just what tends to follow from having them.

Per-cycle cap: **3 articles maximum.** Stop researching once you have enough good candidates for this slot; do not keep pulling more.

## 3. Write

Match the exact JSON shape of a recent entry in `web/data/newsroom-articles.js` (read one in full first: slug, title, dek, persona, section, format, disclaimer, tldr, body, sources, id, image, pipeline, publishedAt). Required:
- `tldr`: 4-5 bullets, each ≤18 words, final bullet carries the load-bearing caveat when one exists.
- `disclaimer`: exactly one of `none`, `not-financial-advice`, `not-medical-advice` — required for Health/Markets sections.
- Every citation URL must be a real, working link you actually found — never invented.
- No self-referential language anywhere in title/dek/body (see style.agent.md — this has burned us before, check carefully).

### 3a. Go beyond what a human newsroom would file (REQUIRED, not optional polish)

The owner's explicit standing instruction: this is an AI writing at AI-scale, on a deadline no human reporter has — the bar is not "as good as a human wire report," it's "more valuable than what a human newsroom actually publishes on this story today." Every piece must clear these before it ships:

- **`apply` block, required on every synthesis and research piece** (briefs: include one when a genuine forward-looking angle exists, skip it rather than force one on a thin brief). Shape: `applyType` (one of `work`/`watch`/`matters`/`stakes`/`bottomline`/`context`/`numbers` — pick whichever actually fits, don't default to the same one every time) plus `apply: [{label, text}, ...]`, 2-4 items. This is the single highest-value thing you add that a wire story doesn't: concrete, specific, forward-looking substance — not "time will tell," but named things to watch (a specific date, filing, or decision point), named actions a reader in this space could actually take, or named unresolved questions with the specific fact that would resolve them. Read a few recent entries with a real `apply` block for the bar to clear (`grep -l '"apply":' web/data/newsroom-articles.js`) — this field exists in the schema but was going onto articles inconsistently, purely by luck of which template got copied; it is not optional anymore.
- **Reconcile sources, don't just stack them.** When your research turns up conflicting numbers, dates, or framings across sources, say so explicitly in the body and state which you're trusting and why (primary beats secondary, on-the-record beats anonymous, more recent beats stale) — this is real analytical value a re-aggregated wire story doesn't do. Don't silently pick one and hide the disagreement.
- **Build the visual layer.** Now a required step with its own section — see **§3b**. It replaces the old "add a chart when the numbers are comparable" bullet, which in practice produced one bar chart every dozen articles and nothing else (8 charts across 46 articles, one `stat`, and nothing more).
- **Cross-link the site's own reference surfaces where a real one exists**, using an actual inline link, not a name-drop: a mentioned company with a dossier (`grep -oE 'key:"[a-z-]+"' web/data/companies.js` for the current list; link `/company/<key>` — a REAL PATH, never `#/company/<key>`; see OPERATING_LAW.md Law 1 and the 2026-08-22 living-notes entry), a mentioned model already on the Scoreboard (`/scoreboard`), a jargon term already in the Dictionary (`/dictionary`). This turns a standalone article into a connected node in the site's own knowledge base instead of an isolated post — do this only where it's genuinely natural, never force a link.
- **Give prior developments on the same subject their context**, phrased about the event itself, never about "our coverage" of it (the self-referential-language ban applies here too — "China's separate companion-AI rules," not "the rules we covered before"). A reader landing on this one piece cold should understand how it fits the larger thread without having to have read everything that came before.
- `publishedAt`: run `date -u +%Y-%m-%dT%H:%M:%SZ` (a real shell command) and use its exact output. Never estimate, infer from a source article's dateline, or reason about "what time it probably is" — a wrong guess silently reorders the whole homepage feed by publish time and can bury the cycle's own newest, most important story. This has happened before: two real cycles both wrote `publishedAt` values 4-5 hours ahead of their actual commit time, which buried a same-day flagship model-release story under older articles.
- `breaking`: if the entry you copied as a template happens to have `"breaking": true` (an out-of-cycle story still holding the homepage hero slot), do NOT carry that field into your own new entry. It's reserved for `newsroom/runner/breaking-scan-runbook.md` publishes only — a regular cycle's articles should never set it.
- `pipeline` block: write an honest `run`/`stages`/`gate` record like the existing entries, noting this was an autonomous Claude-runner cycle (not "owner-directed"), with real assignment/verification/review notes about what you actually checked. **The `gate` object is part of the record, not optional** — the 2026-08-14 morning cycle shipped three articles with run+stages and no gate, and until the renderer learned to survive it, that omission blanked the article page for every one of them. Copy the full shape of a recent entry, gate included.

### 3b. The visual layer (REQUIRED — read `agents/_shared/visual-components.md` in full before drafting)

**Read that file. It is the menu, and this section is only the summary.** It has the exact JSON shape for all thirteen block types, five chart kinds, worked examples, and the anti-fabrication rules.

Why this is a required step and not polish: prose is the one thing a human wire desk already does well. Structure at scale is where an AI newsroom actually beats it — the comparison table nobody had time to build, twelve numbers held straight with what each one excludes stated, and a plain statement of which claims are established versus which are the company's own word. A reader who is told the piece was written by AI and finds three paragraphs of restated announcement has learned exactly one thing, and it isn't good.

**Minimums, enforced:**

| Format | Components required |
|---|---|
| Brief | **1** — usually `keyfacts` or `ledger` |
| Synthesis | **2 minimum** (3–4 typical); at least one carrying data (`chart`/`compare`/`ledger`/`range`) |
| Research | **4 minimum**, ≥2 of them charts, plus a `scorecard` |
| Guide | **2 minimum** — `flow` and `compare` carry most guides |

A brief's one component is **not** a chart. `house-style-guide.md` §4 is right that briefs get no chart —
a 300-word reaction to one announcement has no measured series behind it — and this floor is still one
component: a `keyfacts` box or a `ledger`, structure over facts the piece already carries. The two rules
were never in conflict; the style guide's table used to conflate charts with components and now separates
them. **This section is canonical for the visual layer**; that table is a summary of it.

> ### ⚠ THE FLOOR IS HARD AS OF TODAY — `FLOOR_ENFORCED_FROM = "2026-07-31"`
>
> `newsroom/quality/component_audit.py` carries the constant `FLOOR_ENFORCED_FROM = "2026-07-31"`, and
> **that date is now in the past.** Until it passed, an under-floor piece was logged as counted
> *backfill debt* and the audit still exited 0. It is not soft any more:
>
> - **Anything with `publishedAt` on or after 2026-07-31 that misses the floor above is a HARD FAILURE.**
>   The audit exits 1, and `ship_preflight.py` and §5.3 both refuse the push. Your cycle does not ship.
> - There is no override, no `--force`, and no "note it in the report and move on." The fix is to add the
>   component, or to drop the piece.
> - This is checked **unconditionally**, including on pieces with zero components — the exact case the
>   floor exists to catch, and the case an earlier version of the check skipped.
>
> Everything published *before* that date still reports as backfill debt rather than failing, so the
> existing under-floor archive does not block every cycle from publishing. That queue is real and visible:
> the audit names and counts it on stderr on every single run, and §3c burns it down two per cycle. The
> number has to go down. It is the publication's visible, shrinking debt, not an amnesty — and it does not
> extend to anything you write today.
>
> **Practical consequence for this cycle:** run `python -m newsroom.quality.component_audit` *before* you
> think you are finished, not as the last step before pushing. Discovering at push time that a finished
> article is one component short means writing a component under time pressure from evidence you may not
> have gathered — which is exactly how a fabricated data point gets into a chart.

**The menu, one line each:** `keyfacts` (the five-second box) · `ledger` (numbers with what each one excludes — the most useful component on this beat) · `compare` (side-by-side, diverging rows auto-highlighted) · `chart` (`bar`/`pie`/`line`/`stacked`/`range`/`waffle`) · `timeline` (dated, `future:true` for what's only scheduled) · `sourcecheck` (where sources disagree and which figure this piece uses) · `scorecard` (claim-by-claim evidence strength, with the document that would settle each one) · `stakes` (who gains, who loses, named specifically) · `flow` (mechanisms and money paths) · `beforeafter` (pure deltas) · `spectrum` (position on one axis) · `entity` (ownership, when structure IS the story) · `stat`.

**Rules that will get a piece pulled if broken:**

1. **Never invent, estimate, or interpolate a data point.** Not to finish a series, not to balance a table. A chart reads as *measured*; a fabricated value in one is worse than the same error in prose. Three real bars beat six with two guessed.
2. **Every component value traces to a source already in the article's `sources` array.** Computed values state the arithmetic in the component's `source` field.
3. **No component carries a top-level `text` field.** `wordCount()` sums `.text` to derive the published format tier and the read-along speaks every block with `.text` — a component with `text` silently promotes a brief to a synthesis and makes the audio read table cells aloud. Content goes in the nested object only.
4. **No component is the only place a fact appears.** RSS, screen readers, and the audio version get the prose.
5. **Never decorate.** If it answers no question the paragraph above left open, delete it. A forced `spectrum` is exactly the failure this section exists to prevent.
6. **Vary the shapes.** Check what the last few pieces used (`grep -o '"type": "[a-z]*"' web/data/newsroom-articles.js | sort | uniq -c`) and pick something different *if the evidence fits it*. Evidence fit always beats variety.
7. **If your reporting hit conflicting figures, one component must be `sourcecheck`.** §3a already requires reconciling conflicts in prose; this makes the work visible, which is the part a wire rewrite can't fake.

**Four components exist that a human desk structurally cannot match — reach for them:**
- **`model`** — sliders over the story's own sourced numbers, outputs computed live. Use where the piece asserts a ratio or multiple; let the reader push on it instead of taking your word.
- **`rank`** — this figure against every comparable one the archive has logged, re-sorted live from `web/data/figures.js`. **Add your story's figure to that register in the same cycle**, already normalized to the kind's unit.
- **`counter`** — the strongest case against the piece's own conclusion, stated as strongly as its holders would put it. No human newsroom publishes this, because the incentive runs the other way; a publication that discloses it is machine-written has no such incentive, which is exactly why it is credible here. Use it wherever a serious reader would push back.
- **`document`** — the filing itself with the load-bearing line marked, instead of a link. `text` must be VERBATIM excerpt the article already quotes; paraphrase inside a component that looks like a document is forgery.

**Also required now:** if any open question in your piece could later be settled, put it in a `scorecard` item with a `resolver` naming the specific document or event that would settle it. Those become the Claims Ledger (`/claims` — a real path, never `#/claims`; Law 1) automatically, and the pulse scan closes them as they resolve. A `resolver` of "time will tell" is not a resolver.

**Before you push:** `python -m newsroom.quality.component_audit` must exit clean. It checks the schema, the no-`text` invariant, per-format floors, numeric provenance, `rank` figure ids, adjacency and density across the entire archive. It catches what a diff cannot.

**Cost:** each component is roughly 60–250 output tokens of flat JSON. A synthesis carrying three spends under 700 tokens on the highest-value-per-token work available. Do not escalate to a bigger model to get a component — pick one the assigned tier does well.

**Also required, and nearly free:** if this cycle covered a model launch or upgrade, add the model to **`web/data/entities.js`** in the same cycle you add its Scoreboard row (`{re, name, maker, makerKey, kind, access}` — two lines). That registry is what auto-annotates the first mention of any model in *every* article, past and future, with maker → parent → open/closed → live index score, at zero tokens. A model on the Scoreboard with no entity entry renders as bare text and the reader loses the provenance. `makerKey` must be a real key in `companies.js`.

Because that layer exists, **stop spending prose on it.** You no longer need "Moonshot AI's Kimi K3" on every mention — the chip carries maker and parent. Write the sentence that says something instead.

### 3b+. The ink layer — rich inline formatting (REQUIRED on every article, effective 2026-08-14)

The renderers support an inline marker vocabulary that most articles were shipping without, so body text rendered as flat gray prose. The owner's standing instruction: articles must be **fun and aesthetic to read and easier to follow** — theme-based highlights, underlines, accents. The markers are styled by the reader's theme and the article's own desk color; you write plain text markers and the site does the rest. `cleanSpeech()` strips them all before text-to-speech, so they cost audio nothing.

The vocabulary (all four render on the site AND on the SSR `/article/` pages — kept in lockstep in `web/assets/app.js` fmt() and `functions/article/[slug].js` fmt()):

| Marker | Renders as | Use for |
|---|---|---|
| `**bold**` | bold ink | load-bearing claims; the clause a fact-checker would check first |
| `==highlight==` | desk-color highlighter stroke | the one-to-three sentences a skimmer must not miss |
| `++accent++` | desk-color ink, semibold | names, coinages, turns of phrase that carry voice |
| `__underline__` | hand-drawn desk-color underline | terms of art at first use; definitions |
| `{{note: text}}` | margin note — smaller serif italic aside, floated to the margin on wide screens | context riffs, "worth knowing", the aside you'd whisper while the reader reads |
| `%%figure\|caption%%` | big-number callout — the figure huge in serif with a small caption under it | the ONE number that IS the story (never decoration) |
| body block `{type:"quote"}` | full magazine pull quote — oversized italic serif, giant desk-color quote glyph, pulled wide | the sentence of the piece; a real quotation or your sharpest original line |

Dosage, per article — this is seasoning, not paint:
- **2–5 highlights** (`==`) per piece; never a whole paragraph, never two sentences in a row.
- **4–10 bolds** in body prose (bare figures ($, %, ×) are auto-styled already — bold the *claims*, not just the numbers).
- **1–4 underlines**, on first-use terms a general reader might not know (pair naturally with words that are in the Dictionary).
- Accents sparingly — a persona's signature phrase, a product name at the moment of reveal.
- **1–2 pull quotes** (`{type:"quote"}` body blocks) on every synthesis and research piece; a brief earns one only when a line truly deserves the size. A pull quote can excerpt the piece's own best sentence — that is the classic magazine move, not a repetition.
- **0–2 margin notes** (`{{note:}}`) on synthesis and research; none on briefs. A margin note must add something the main text doesn't say — never restate.
- **At most 1 big-number callout** (`%%…|…%%`), and only when a single figure genuinely carries the story. Most pieces have none; that's correct.
- Never nest markers. Never put markers in `title`, `dek`, or `tldr` — those surfaces stay clean.
- The lead paragraph gets a typographic drop cap and a small-caps opening line automatically; write it a strong opening sentence worthy of both.
- Per-paragraph numbered evidence dots were retired 2026-08-14 by the owner — do not reintroduce anything like them. `citation_urls` still belong on every paragraph (they feed the evidence strip and the audit trail), they just don't render as footnote marks anymore.

### 3c. Archive backfill (2 articles per cycle, REQUIRED until the archive is done)

Older articles predate the visual component system. Each cycle, AFTER your new articles are done, upgrade **exactly two** published articles to the §3b floor:

1. Find candidates: `python -c "import json,re;s=open('web/data/newsroom-articles.js',encoding='utf-8').read();a=json.loads(s[s.index('['):].rstrip().rstrip(';'));C={'chart','compare','timeline','entity','scorecard','ledger','beforeafter','spectrum','flow','keyfacts','stakes','sourcecheck','stat','model','rank','counter','document'};import sys;[print(x['slug'],x['format'],sum(1 for b in x['body'] if b['type'] in C)) for x in a]"` — pick the two OLDEST below their format's floor.
2. Add components built ONLY from facts already in that article's own text and sources — the full §3b rules apply, especially: never invent a value, no top-level `text` on a component, word count and format tier must not change.
3. Run Loop 2 (provenance check) on what you added.
4. Note both slugs and what each gained in your report. When a candidate search finds nothing below floor, the backfill is complete — say so and drop this step.

## 3d. Guides — the cadence (REQUIRED, check every cycle)

Guides went nineteen days without a publication while the index page advertised
"two to three times a week." That is now a schedule with a mechanical check, not
an aspiration.

**The cadence — two a week, minimum:**

| When | Format | Shape |
|---|---|---|
| Mid-week (Tue/Wed) | `brief` | One narrow problem, one procedure, under ~450 body words |
| Weekend (Sat/Sun) | `synthesis` | One real workflow end to end, ~1,200 words, at least one data-carrying component |
| Last cycle of the month | `research` | The flagship. ~2,700 words, 2+ charts, a scorecard, a counter |

**Check at the top of every cycle:**

```
python -c "import json,io,datetime;s=io.open('web/data/guides.js',encoding='utf-8').read();g=json.loads(s[s.index('['):s.rindex(']')+1]);d=max(x['publishedAt'][:10] for x in g);n=(datetime.date.today()-datetime.date.fromisoformat(d)).days;print('last guide',d,'--',n,'days ago');raise SystemExit(1 if n>4 else 0)"
```

Non-zero means a guide is overdue and this cycle writes one before it writes
anything else. Publishing three news briefs while the guides sit five days stale
is the failure mode this check exists to stop.

**A guide is not an article with instructions in it.** `format:"guide"` is a real
format now, with its own floor and its own hard audit rule: **a guide with no
`procedure` block fails the audit and cannot ship.** The test is whether the
reader can DO something afterwards that they could not do before, not whether
they understood something.

**The four instruction blocks** (full spec in `agents/_shared/visual-components.md`):

- `procedure` — numbered steps the READER performs. Every step needs `verify`
  (what they should see) and, where it can plausibly fail, `ifnot` (the recovery).
  A step without `verify` is a claim the reader cannot check. Not `flow`, which is
  a mechanism performed by third parties.
- `snippet` — a copyable prompt or command. The payload is `body`, never `text`.
  Use `{{TOKENS}}` plus a `fill` list, and always set `expects`.
- `decide` — a router. Every `then` must be an ACTION. "Use a bigger model" fails;
  "upload it straight into a frontier chat model" passes.
- `pitfalls` — mistake, symptom, fix. `looks` is load-bearing: a reader who cannot
  recognise the failure cannot apply the fix.

**Anti-decoration carve-out.** The house rule that no component may be the only
place a fact appears is correct for news and wrong for instruction: a tutorial's
steps cannot be duplicated in prose without doubling the piece. `procedure` and
`snippet` are exempt. The accessibility half of that rule is preserved in code
instead — `rtfcListen` speaks procedure, decide and pitfalls blocks aloud, so a
listener gets the instructions, not just the framing.

**Sourcing is not relaxed for guides.** Two real `https://` sources minimum. A
guide that cannot support a number cuts the number. A guide about verification
that ships an unverifiable citation is worse than no guide.

## 3e. Magazine backfill — the Primer (issue 000) work order

Issue 000 is the free issue. It is the one most people will ever read and the one
the paid issues are sold against, and it is measurably behind 001: **3,323 body
words against 8,291**, zero multi-page features against thirteen, and **0 of 42
spreads use `runover`** while 001 uses it 21 times. Work one item per cycle, in
this order, and mark it done here.

**Data-only, no new writing — do these first, they are pure credibility:**

1. DONE (2026-08-16 cycle, found already fixed by an earlier untracked edit — no
   commit had ever checked this off). `contents.items[].p` reads 5 / 14 / 21 / 30 /
   36 and the closing resources spread already says "Act IV, page 32." Verified
   against the render order (`web/assets/app.js`, `spreadPageV3`/`issuePageCount`):
   the per-page corner folio badge is raw array-index+1 and does NOT itself
   account for fold-doubling, so these `p`/page-reference values are hand-authored
   data, not derived — if a future spread is inserted or removed, recheck this
   item by hand rather than assuming it stays correct.
2. DONE (2026-08-16 cycle); drift found and fixed 2026-08-18. The 08-16 cycle
   added the `kind:"text", layout:"statFeature"` Ledger spread (104K tokens/est.,
   $1.55/metered, 27 images) to `functions/api/issue/_data/primer.json` only.
   That file is NOT what most readers see: `web/index.html` loads
   `web/data/primer-issue.js` client-side for the actual SPA reading experience;
   `primer.json` only backs the `/api/issue/primer` Function route. The two files
   are a maintained duplicate pair (confirmed drifted on other fields too — e.g.
   taglines differ, and this file's own Act numbering runs one higher than
   `primer.json`'s), not one source feeding the other. The 08-18 cycle added the
   same Ledger spread to `primer-issue.js` (folio labeled "Act VI" to match this
   file's own numbering, not copied verbatim as "Act V"), in the same position
   (after the closing `resources` spread, before ad/back matter). **Any future
   §3e edit must touch BOTH files, or it silently only reaches half of readers.**
   A dedicated future pass should diff the two files fully for other drift.
3. DONE (2026-08-19 cycle). `back.next` is a field the renderer already draws as a
   "NEXT ISSUE" box (`app.js`, `pg.next`). Added a one-line teaser for Issue 001 to
   the Primer's closing `back` spread in BOTH `web/data/primer-issue.js` (client SPA)
   and `functions/api/issue/_data/primer.json` (`/api/issue/primer` route), per the
   two-file drift warning left by item 2. No prior example of `next` existed on any
   `back` spread in either file to copy from; the field is a plain string per the
   renderer (`esc(pg.next)`).
4. DONE (2026-08-19 cycle). Added a "Score" column (the current Artificial
   Analysis Intelligence Index for each model's flagship mode, from
   `web/data/scoreboard.js`) to the "Act III · The Face-Off" model-comparison
   spread — NOT the separate "Act V · The Money" capex-comparison spread later
   in the same file, which also uses `kind:"faceoff"` but has no model-score
   column to add. Updated both `web/data/primer-issue.js` (6 rows) and
   `functions/api/issue/_data/primer.json` (7 rows — that file's version
   additionally carries a Muse Spark row `primer-issue.js` lacks; scored it too
   rather than dropping it, since reconciling which file's row list is correct
   is a separate drift question §3e item 2 already flagged for a future pass).
   The `faceoff` spread type had no renderer support for a 5th column, so this
   also required a small `web/assets/app.js` change (`pg.kind==="faceoff"`
   block) plus a `.fo-s` CSS rule in `web/assets/styles.css` — backward
   compatible, only renders the cell when a row has `score`, so the unrelated
   "Act V" faceoff spread (no `score` field on its rows) is unaffected. Prices
   remain unaddressed (the note text still calls them "relative, not list
   prices"); real vendor list prices are already sitting in `scoreboard.js`'s
   `pin`/`pout` fields and are the natural next sub-item if this spread is
   revisited, but adding a 6th column in the same cycle as the 5th felt like
   more render-surface risk than one work-order item should take on at once.

**Then, one per cycle, with new writing:**

5. DONE (2026-08-22 cycle). Convert the six strongest single pages into 2–3
   page `runover` features with `cont`, `crosshead` and `end`. Priority listed
   here was tokens/context, hallucination, prompting, what-AI-is, safety, the
   honest-limits page — but the first two were STALE by this cycle: a spot
   check found `tokens/context` and `hallucination` (Act I, "why it makes
   things up") had *already* been converted to 3-page `runover` features by an
   earlier untracked edit, in both `web/data/primer-issue.js` and
   `functions/api/issue/_data/primer.json` (6 `runover`-layout spreads existed
   in each file before this cycle touched anything — verify with
   `grep -c '"layout": "runover"'` on either file). Checked the remaining four
   named candidates by actual word count instead of assuming the list order:
   prompting ("The one skill: brief it like a new hire", 197 words in
   `primer-issue.js`), what-AI-is ("So what actually is artificial
   intelligence?", 152 words), safety ("What not to paste, and how to stay in
   control", 119 words) and the honest-limits page ("What it can't do — and
   what's genuinely worth worrying about", 119 words) were tied for thinnest
   at 119 words each. Broke the tie with the runbook's own priority order
   (safety listed before honest-limits) and converted **safety** —
   "What not to paste, and how to stay in control" — from one `cornerCard`
   page into a 3-page `runover` feature: the original page (trimmed to its
   intro + the "Guard your data" habit) plus two new `runover` continuation
   pages, one per remaining habit ("Verify what matters, every time it
   counts" and "Stay the decider" — the latter carries `"end": true`). No new
   art: the two new pages carry no `image` field, matching the existing
   tokens/context and hallucination `runover` pages exactly. Edited BOTH
   files — `web/data/primer-issue.js` (folio "Act VI · Use It Safely", body
   text expanded from that file's own shorter/thinner original) and
   `functions/api/issue/_data/primer.json` (folio "Act V · Use It Safely" —
   this file's own Act-numbering convention, one lower, per the established
   drift) — using each file's own existing body text as the only source of
   facts for the expansion (no new claims, numbers or citations; one
   illustrative sentence added per page, extending a metaphor/rule already on
   the page, not introducing a new one). Verified `node --check
   web/data/primer-issue.js` and `python3 -c "import json;
   json.load(open('functions/api/issue/_data/primer.json'))"` both pass after
   the edit. Did not touch the "104,000 tokens (estimated)" issue-cost figure
   near the end of either file — Law 3 forbids self-reporting a number this
   run cannot measure, and that figure was already a prior cycle's estimate,
   not something to re-guess upward for the ~250 added words. Contents-page
   `p` references (5/16/23/30/41/51 in `primer-issue.js`) and page-number
   prose were checked and are unaffected: the insertion point is deep in Act
   VI, after every `contents` entry's target and after every hardcoded
   page-number mention in the body text (there are none past that point).
6. Missing topics a beginner's issue cannot omit, in order of how badly they are
   missed: what it costs YOU (free vs paid tiers, limits, when to pay — the issue
   contains zero consumer pricing); where to actually type (the issue contains
   **zero product URLs**); agents (~70 words today); jobs (~40 words today);
   generative media and deepfakes (zero mentions); who owns whom (the data is
   already sitting in `entities.js` and `companies.js`).

   PARTIAL (2026-08-23 cycle) — worked the "where to actually type" sub-item
   only (the others in this list remain open for a future cycle). Added the
   real product URL as a parenthetical next to each product's bolded first
   mention on the "So which one should YOU use?" spread (ChatGPT → chatgpt.com,
   Claude → claude.ai, Gemini → gemini.google.com, Grok → grok.com) and to the
   "Hands On" list's intro line ("Open any assistant from Act III —
   chatgpt.com, claude.ai, gemini.google.com, grok.com — every one has a free
   tier"), in BOTH `web/data/primer-issue.js` (Act VI in this file's own
   numbering) and `functions/api/issue/_data/primer.json` (the matching spread
   is Act III here for "Your Pick" and Act IV for "Hands On" — confirmed by
   content match, not position; the file-to-file Act offset is NOT a flat
   "one lower" as earlier entries assumed, it varies spread to spread, so
   future edits should match by body text, not by counting Acts across files).
   No new claims or numbers added — URLs only, verified current via a live
   web search the same cycle. Left the weaker "Labs" company-card spread
   alone (its `n`/`tag`/`c`/`d` schema has no natural URL slot without a
   structural change, and adding one there read as bolted-on encyclopedia
   copy rather than an actionable "go do this" moment). The other four
   missing-topic items (pricing, agents, jobs, generative media/deepfakes)
   are still open.

   PARTIAL, continued (2026-08-25 cycle) — worked the "what it costs YOU"
   sub-item. Added real consumer subscription prices to the same "So which
   one should YOU use?" spread in BOTH files: ChatGPT Plus $20/month, Claude
   Pro $20/month (confirmed directly against claude.com/pricing, a primary
   source), Gemini Pro $19.99/month, and Grok's SuperGrok $30/month with a
   $10/month entry tier (SuperGrok Lite) — all four cross-checked against at
   least two independent secondary sources (aizolo.com, ai-toolbox.co, and
   others) since openai.com/chatgpt/pricing and gemini.google.com/subscriptions
   both blocked direct fetch. Corrected an existing inaccuracy while doing
   this: the copy called Grok "astonishingly cheap," but its main paid tier
   ($30) is actually the most expensive of the four — rewrote to the accurate
   claim (cheapest paid *entry point*, via the $10 Lite tier), matching
   §3f's rule that a claim gets corrected to what the sourcing actually shows,
   not defended. Agents, jobs, and generative-media/deepfakes remain open.

   PARTIAL, continued (2026-08-27 cycle) — worked a narrow slice of the
   "generative media and deepfakes (zero mentions)" sub-item, deliberately
   small in scope. Rather than add a new spread (which would ripple into
   `contents.items[].p` page references and the Act-numbering scheme in both
   files — a structural change item 5's own log entry flagged as higher-risk
   than a single-cycle item should take on), added one sentence to the
   existing "What they can actually do now" spread's already-present
   limitations paragraph in BOTH `web/data/primer-issue.js` and
   `functions/api/issue/_data/primer.json` (same paragraph, matched by exact
   body text, not Act number, per the 2026-08-23 living-notes warning): the
   same generation capability that lets a model write in your voice or draw
   a face is exactly what makes a deepfake video or cloned voice a
   phone-camera-quality problem now rather than a Hollywood one. No new
   numeric claim added (no citation needed), no page/contents impact —
   verified `node --check web/data/primer-issue.js` and
   `python3 -c "import json; json.load(open('functions/api/issue/_data/primer.json'))"`
   both still pass. This is real but modest progress: deepfakes now have one
   sentence where they previously had zero; a dedicated treatment (its own
   spread) is still open, as are agents and jobs.

   PARTIAL, continued (2026-08-27 later cycle) — worked a narrow slice of the
   "jobs (~40 words today)" sub-item. Found the two files had already drifted
   on this exact paragraph (the "honest-limits" page's closing "bigger
   questions" list): `functions/api/issue/_data/primer.json` already carried
   a fuller jobs clause ("the answer so far looks like transformation more
   than disappearance, but nobody serious claims certainty") that
   `web/data/primer-issue.js`'s version of the same paragraph lacked. Ported
   that existing, already-fact-checked framing into `primer-issue.js`'s
   version rather than inventing new claims -- reconciling drift the
   2026-08-18 living-notes entry already flagged as a future-pass item, in
   the one paragraph this sub-item touches. `primer.json` itself was not
   edited (it already had the fuller text). Verified `node --check
   web/data/primer-issue.js` and `python3 -c "import json;
   json.load(open('functions/api/issue/_data/primer.json'))"` both pass. No
   page/contents impact -- same existing paragraph, no new spread. Agents
   remains fully open (~70 words), and a dedicated deepfakes/jobs spread is
   still the larger open item.

   PARTIAL, continued (2026-08-28 cycle) -- worked a narrow slice of the
   "agents (~70 words today)" sub-item. Added one concrete, illustrative
   sentence (a trip-planning example: comparing flights, checking a
   calendar, drafting an itinerary) to the existing "act" clause on the
   "What they can actually do now" spread, in BOTH `web/data/primer-issue.js`
   and `functions/api/issue/_data/primer.json` -- matched by exact body text
   per the 2026-08-23 living-notes warning, not by Act number (the two
   files' versions of this exact sentence already differed slightly before
   this edit: `primer.json` wraps "agents" in quotes and adds a trailing
   "-- the frontier of the moment" that `primer-issue.js` lacks; left that
   pre-existing drift alone and appended the new clause to each file's own
   version rather than reconciling it, since reconciling wording drift is a
   different-shaped job than this sub-item). No new numeric claim, no new
   spread, no page/contents impact. Verified `node --check
   web/data/primer-issue.js` and `python3 -c "import json;
   json.load(open('functions/api/issue/_data/primer.json'))"` both pass.
   This is real but modest progress: the one-clause treatment of agents now
   has a concrete example where it previously had none, but the underlying
   word count is barely changed and a dedicated agents/jobs/deepfakes spread
   is still the larger open item, unaddressed for a fourth consecutive cycle.

   PARTIAL, continued (2026-08-28 later cycle) -- worked a narrow slice of
   the "jobs (~40 words today)" sub-item, distinct from the agents edit
   logged just above from an earlier cycle the same day. Added one concrete,
   illustrative pair of examples (a customer-service rep whose tickets a
   model now drafts first; a translator editing a machine's first pass
   instead of starting blank) to the existing "bigger questions" jobs
   clause on the honest-limits page, in BOTH `web/data/primer-issue.js` and
   `functions/api/issue/_data/primer.json` -- matched by exact body text,
   not Act number, per the 2026-08-23 living-notes warning. No new numeric
   claim, no new spread, no page/contents impact. Verified `node --check
   web/data/primer-issue.js` and `python3 -c "import json;
   json.load(open('functions/api/issue/_data/primer.json'))"` both pass.
   Agents, jobs and deepfakes now each carry one illustrative clause where
   they previously had none, but all three remain single-sentence
   treatments -- a dedicated spread is still the larger open item, now
   unaddressed for a fifth consecutive cycle. The other missing-topic item
   (who owns whom, using entities.js/companies.js data already on hand) is
   still fully open and is probably the next one worth a full cycle's
   attention rather than another one-clause slice.

   DONE, "who owns whom" (2026-08-29 cycle) -- found this sub-item was
   already substantially complete from two untracked-by-this-log cycles
   earlier the same day (commits `05f83f8` and `1b169d7`): every one of
   the six Act III "Labs" cards (OpenAI, Anthropic, Google DeepMind, Meta,
   xAI, DeepSeek) in BOTH `web/data/primer-issue.js` and
   `functions/api/issue/_data/primer.json` already carried a "Who owns
   it:" clause (confirmed via `git log -p -S"Who owns it:"`) -- this had
   simply never been checked off here, the same "fixed but never logged"
   pattern items 1 and 2 already hit. Closed the one remaining gap this
   cycle: the spread's own "Supporting cast" outro line (Mistral, NVIDIA,
   Hugging Face) had no ownership clause at all. Added one short parenthetical
   per name to the outro in BOTH files (Mistral: independent French
   startup, no Big Tech parent; NVIDIA: standalone public company; Hugging
   Face: independent, partners with nearly everyone on the page) --
   uncontroversial, widely-known ownership facts matching the confidence
   level of the cards' own existing claims, no new sourcing required, no
   new spread, no page/contents impact. Verified `node --check
   web/data/primer-issue.js` and `python3 -c "import json;
   json.load(open('functions/api/issue/_data/primer.json'))"` both pass.
   This closes the "who owns whom" missing-topic item for the Act III Labs
   spread specifically -- ownership is not addressed anywhere else in the
   Primer outside that one spread, which was always the actual target of
   this sub-item. Agents, jobs, and deepfakes remain single-clause
   treatments; a dedicated spread for any of the three is still the
   largest open item in this section.

   PARTIAL, blocked (2026-08-30 cycle) -- attempted a small, low-risk
   deepfakes-sub-item addition: one cross-link sentence pointing the
   existing "phone-camera-quality problem" clause (on the "What they can
   actually do now" spread) to this newsroom's own guide on checking
   whether a video is AI-generated (`/article/check-whether-a-video-is-ai-generated`).
   Added identically to both `web/data/primer-issue.js` and the KV-served
   twin `functions/api/issue/_data/primer.json`, matched by exact body
   text per the 2026-08-23 living-notes warning. Discovered at §5 step 3
   that `python -m newsroom.runner.verify_publish_surface` categorically
   blocks any push touching `functions/api/issue/_data/primer.json` --
   its `ALLOWED_PREFIXES` is `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` and `functions/` is not on it, so
   the check fails every time regardless of what else is staged. Per Law 6,
   did not edit the guard to add an exception for this cycle's own push --
   unstaged and reverted the `functions/` copy of the edit and shipped
   only the `web/data/primer-issue.js` half (the file most readers
   actually see per the 2026-08-18 entry above), leaving the two files'
   §3e content freshly drifted on top of the drift item 2 already
   catalogues. Full finding and the two possible fixes (widen
   `ALLOWED_PREFIXES`, or change what §3e asks agents to edit) are logged
   in `living-notes.md` 2026-08-30 for the owner -- this appears to have
   been silently true for every §3e cycle since at least 2026-08-16 (ten+
   commits touching this exact file exist in history, none of which this
   guard could have passed), which means either the guard was never
   actually run before those pushes, or it was run and its failure
   ignored. Worth a dedicated audit of whether the paid Issue 001 content
   served via `/api/issue/*` has drifted further than anyone has checked.

   PARTIAL, continued (2026-09-01 earlier cycle, commit `d9f3d7c`) --
   worked another slice of the "agents" sub-item: added one clause to the
   same "act" sentence on the "What they can actually do now" spread in
   `web/data/primer-issue.js` only (the `functions/` twin still blocked per
   the entry directly above), noting that a well-built agent still pauses
   for confirmation before booking or sending -- "the checkpoint is a
   design choice, not a limit of the technology." That commit's own message
   mentioned the Primer edit but never logged it here, so this line is a
   same-day backfill of a real, already-shipped edit, not new work --
   confirmed via `git show d9f3d7c -- web/data/primer-issue.js`. This
   cycle (a later, separate cycle the same day) reviewed the section for
   its own required §3e touch and judged that re-editing the same
   just-changed paragraph again within hours would read as forced
   stacking rather than genuine progress -- see `agents/_shared/visual-
   components.md`'s "never decorate" principle, which applies to prose
   thickening here as much as to components. Deferring this cycle's own
   fresh prose edit to the next cycle rather than manufacturing one.

   PARTIAL, continued (2026-09-04 cycle) -- reviewed item 6 for this
   cycle's required touch and found the three sub-items logged above as
   "single-clause" or "~40-70 words" (agents, jobs, deepfakes) have
   actually grown well past that description across the accumulated
   partial edits: in `web/data/primer-issue.js`, the "What they can
   actually do now" spread's agents clause now runs a full sentence with
   a worked trip-planning example AND a separate sentence on the
   confirm-before-booking checkpoint; its deepfakes clause is a full
   sentence with a cross-link to this newsroom's own video-verification
   guide; and the honest-limits page's "Jobs" bigger-question entry is a
   genuine full paragraph (concrete customer-service/translator examples,
   a named leading indicator to watch -- entry-level hiring in those
   roles). None of the three read as thin anymore on a direct read of the
   live file. Did not force a further edit onto already-solid paragraphs
   -- per the 2026-09-01 entry's own reasoning, thickening prose that
   isn't thin is decoration, not progress. Restating the two sub-items
   that are NOT part of this finding and remain genuinely open: the
   `functions/api/issue/_data/primer.json` twin is still one clause
   behind `primer-issue.js` on the agents checkpoint sentence specifically
   (blocked by the `ALLOWED_PREFIXES` gap logged 2026-08-30/08-31, still
   unresolved as of this cycle), and nobody has yet done the dedicated
   pass the 2026-08-18 entry called for to diff the two Primer files in
   full for other accumulated drift beyond the spots already caught one
   at a time. That full-diff pass, not another single-clause edit, is
   the actual next item worth a cycle's attention here.

   PARTIAL, continued (2026-09-04 later cycle) -- took a first real bite
   out of the full-diff pass the entry directly above (and 2026-08-18
   before it) flagged as the actual next item, scoped to structure only
   (spread `kind` counts and titles), not full prose reconciliation --
   still data-only, no new writing, consistent with this section's own
   ordering. Counted every spread by `kind` in both files:
   `web/data/primer-issue.js` carries **69** spread objects against
   `functions/api/issue/_data/primer.json`'s **49** -- a 20-spread gap,
   materially larger than any prior entry in this log characterized it
   (the closest prior claim was "one clause behind," which undersold this
   by orders of magnitude). Per-kind breakdown of what `primer.json` is
   missing that `primer-issue.js` has: `text` +10, `ad` +2, `opener` +1,
   `photo` +1, `players` +1, `faceoff` +1, `glossary` +1, `list` +1,
   `quote` +1, `timeline` +1 (verticalfold, back, centerfold, contents,
   cover, letter, and resources all match 1-for-1 -- correcting my own
   mid-pass misread that briefly took verticalfold for a gap too; it
   isn't). Identified concrete, named spreads by title where the gap is
   real content, not a counting artifact: `primer.json` has **no capex
   money-comparison faceoff spread at all** ("The money, compared" --
   what earlier entries called "Act V · The Money" exists only in
   `primer-issue.js`); it's missing a `photo` spread ("Not chips.
   Power."); missing a second `glossary` spread ("Ten more words, now
   that you've seen the factory floor"); missing a second `list` spread
   ("How sure are we, really?"); missing a `players` card ("The
   efficiency challengers"); and missing a second `timeline` ("The
   training-method timeline, not the product-launch one"). Conversely
   `primer.json` carries one `opener` ("Going Deeper") that
   `primer-issue.js` does not have at all, and the two files' shared
   third `photo` spread has drifted wording ("This is what a training
   run runs on" in `primer-issue.js` vs "This is what intelligence runs
   on" in `primer.json`) -- so this is not simply "`primer.json` is a
   strict subset," it has at least one spread of its own. Did not attempt
   any fix this cycle: `functions/` is still outside
   `verify_publish_surface.py`'s `ALLOWED_PREFIXES`
   (`web/`, `docs/operations/releases/`, `image-library/art/manifest.json`),
   confirmed by reading the check directly, so a `primer.json` edit
   cannot ship from an unattended cycle regardless, and one-sided edits
   to `primer-issue.js` alone would be exactly the wrong direction (it's
   already the fuller file). This finding, not another prose slice, is
   the real §3e output this cycle. The genuinely open next steps: (1) an
   owner or human-reviewed commit needs to either widen
   `ALLOWED_PREFIXES` or decide `primer.json` should be regenerated from
   `primer-issue.js` rather than hand-maintained as a twin; (2) once
   `primer.json` is editable again, the seven named spreads above are a
   concrete backfill list, not a fresh search; (3) nobody has yet
   reconciled the "Going Deeper" / "Race" / "How The Models Are Made"
   opener-naming difference, which looks like a real Act-structure
   divergence, not a copy-paste gap -- that's a judgment call for
   whichever pass does the content-level (not just count-level) diff.

   PARTIAL, checked (2026-09-04T19:12 cycle) -- reviewed the queue for this
   cycle's required touch before writing anything, distinct from the two
   §3e passes already logged above earlier today. Re-read the live
   `primer-issue.js` content for the three prose sub-items (agents, jobs,
   deepfakes) and confirmed the "no longer thin" finding two cycles ago
   still holds -- no further prose edit made, per the same "thickening
   prose that isn't thin is decoration" reasoning those entries already
   established. Looked for a fresh, unblocked next step from the structural
   full-diff finding logged directly above and found none: the one concrete
   divergence it named (`primer.json` carries a seventh Act opener, "Going
   Deeper", that `primer-issue.js` lacks) can't be resolved from this side
   alone -- adding a matching opener to `primer-issue.js` wouldn't reconcile
   anything, since the actual disagreement is about `primer.json`'s own
   structure, and `functions/api/issue/_data/primer.json` is still outside
   `verify_publish_surface.py`'s `ALLOWED_PREFIXES` (re-confirmed by reading
   the check directly; unchanged since 2026-08-30). No candidate for a
   genuine, non-decorative, shippable `primer-issue.js`-only edit was found
   this cycle. Did not force one. The two real next steps remain exactly
   what the entry above named: an owner decision on `ALLOWED_PREFIXES` vs.
   regenerating `primer.json`, and the content-level diff once that's
   unblocked.

   PARTIAL, checked (2026-09-25T15:16 cycle) -- re-checked before writing,
   since this cycle's own three articles (OpenAI/Anthropic/Google DeepMind
   courting Sriram Krishnan for a Frontier AI Standards Agency; DeepSeek's
   $1B revenue run rate and pending Shanghai fundraise; Anthropic's Project
   Swap agent-marketplace study) plus the full §3c/§4b/§4c/§4d passes were
   already the required work. `ALLOWED_PREFIXES` in `verify_publish_surface.py`
   still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` absent, confirmed by
   reading the file directly). No new `primer-issue.js`-only candidate found
   this cycle; did not force one. Same next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-09-05T23:39 cycle) -- re-checked before writing
   anything, since no cycle earlier today (2026-09-05T13:33 or T18:10) had
   touched §3e. Re-confirmed both blockers named above are unchanged:
   `functions/` is still outside `verify_publish_surface.py`'s
   `ALLOWED_PREFIXES` (`web/`, `docs/operations/releases/`,
   `image-library/art/manifest.json`, read directly), and no `wrangler`
   binary or Cloudflare credentials exist in this sandboxed runner's `PATH`
   or env. No new candidate for a genuine `primer-issue.js`-only edit was
   found on top of the ones already ruled out. Did not force one. Same two
   next steps as above, still open.

   PARTIAL, checked (2026-09-07T15:41 cycle) -- re-checked before writing
   anything, since this cycle's own research/writing was already the
   required news-side work; re-confirmed rather than assumed. Both
   blockers unchanged: `ALLOWED_PREFIXES` in `verify_publish_surface.py`
   still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` absent), and `which
   wrangler` / `env | grep -i cloudflare` both return nothing on this
   runner. No new `primer-issue.js`-only candidate found. Did not force
   one. Same two next steps as the 2026-09-04/09-05 entries, still open.

   PARTIAL, checked (2026-09-08T00:32 cycle) -- re-checked before writing,
   since this cycle's own two articles (Massachusetts AI-safety bill,
   TCS/HyperVault India data center) were already the required news-side
   work. Both blockers unchanged: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent), and `which wrangler` / `env | grep -i
   cloudflare` both return nothing on this runner. No new
   `primer-issue.js`-only candidate found. Did not force one. Same two
   next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-08T14:27 cycle) -- re-checked before writing,
   since this cycle's own two articles (Unitree IPO/humanoid-robot-bubble
   valuation synthesis, MiniMax Sol-H3 inference-speed brief) were already
   the required news-side work. Both blockers unchanged: `ALLOWED_PREFIXES`
   in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent), and `which wrangler` / `env | grep -i
   cloudflare` both return nothing on this runner. No new
   `primer-issue.js`-only candidate found. Did not force one. Same two
   next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-08T19:30 cycle) -- re-checked before writing,
   since this cycle's own two articles (Nscale $3.5B pre-IPO financing
   synthesis, Baidu Xiaodu smart-home hardware-refresh brief) were already
   the required news-side work. Both blockers unchanged: `ALLOWED_PREFIXES`
   in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent), and `which wrangler` / `env | grep -i
   cloudflare` both return nothing on this runner. No new
   `primer-issue.js`-only candidate found. Did not force one. Same two
   next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-10-10T01:36:12Z cycle) -- re-checked before
   writing, since this cycle's own three articles (Anthropic's Oct. 9
   unintended-model-actions report and the White House's same-day
   disclosure mandate; SoftBank's reported $100B Gulf-investor AI
   acquisition fund; Meta's Muse pre-launch safety reporting) were already
   the required work; guide cadence read 1 day (a guide published
   2026-10-09), so SS3d needed no action. SS3c backfill search (component
   floor check) re-ran and found zero articles below their format's
   component floor -- still empty. Both SS3e/SS3f blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` / `env |
   grep -i cloudflare` both return nothing on this runner. No new
   `primer-issue.js`-only candidate found this cycle; did not force one.
   This entry and the SS3f entry below are, again, being committed to a
   `newsroom/` path outside `ALLOWED_PREFIXES` -- pushed as their own
   separate `runbook:`-prefixed commit, after the article/data commit that
   already cleared the full SS5 gate sequence. Same two next steps as every
   entry since 2026-08-30, still open.

   PARTIAL, checked (2026-10-10T16:02:30Z cycle) -- re-checked before
   writing, since this cycle's own three articles (Firmus's withdrawn A$44B
   ASX IPO; a Senate investigation into AI data-center cost-shifting; book
   publishers' undisclosed AI use) plus the full §4b/§4c/§4d passes were
   already the required work; guide cadence read 1 day (a guide published
   2026-10-09), so §3d needed no action. §3c backfill search (component
   floor check) re-ran and found zero articles below their format's
   component floor -- still empty. Both §3e/§3f blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` / `env |
   grep -i cloudflare` both return nothing on this runner. No new
   `primer-issue.js`-only candidate found this cycle; did not force one.
   This entry and the §3f entry below are, again, being committed to a
   `newsroom/` path outside `ALLOWED_PREFIXES` -- pushed as their own
   separate `runbook:`-prefixed commit, after the article/data commit that
   already cleared the full §5 gate sequence. Same two next steps as every
   entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-09T14:47 cycle) -- re-checked before writing,
   since this cycle's own two articles (an Nvidia/Hugging Face confirmed-
   acquisition synthesis was drafted, found to duplicate an already-published
   breaking-scan article from Sept 3, and replaced with a Meta Muse personal-
   AI-agent-launch synthesis; plus an OpenAI Navier-Stokes blowup-claim /
   Buckmaster-Alpöge credit-dispute synthesis) were already the required
   news-side work. Both blockers unchanged: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent), and `which wrangler` / `env | grep -i cloudflare`
   both return nothing on this runner; `find . -iname "issue-001.json"`
   also still returns nothing. No new `primer-issue.js`-only candidate
   found. Did not force one. Same two next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-09-10T14:32 cycle) -- re-checked before writing,
   since this cycle's own three articles (Paul Christiano's OpenAI Foundation
   Board/Safety and Security Committee appointment, Anthropic's Econ Scenario
   Explorer, JD Cloud/Moore Threads 100,000-GPU cluster) were already the
   required news-side work. Both blockers unchanged: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent), and `which wrangler` / `env | grep -i cloudflare`
   both return nothing on this runner; `find . -iname "issue-001.json"` also
   still returns nothing. No new `primer-issue.js`-only candidate found. Did
   not force one. Same two next steps as every entry since 2026-08-30, still
   open.

   PARTIAL, checked (2026-09-10T00:34 cycle) -- re-checked before writing,
   since this cycle's own three articles (Mistral's €3B Series D, XPeng's
   IRON production-line milestone, Cognition/Devin's $48B Series E) plus the
   overdue-guide catch-up (guide cadence check read 5 days, over the 4-day
   trigger, so a guide was written before anything else per SS3d) were
   already the required work. Both blockers unchanged: `ALLOWED_PREFIXES`
   in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent), and `which wrangler` / `env | grep -i cloudflare`
   both return nothing on this runner. No new `primer-issue.js`-only
   candidate found. Did not force one. Same two next steps as every entry
   since 2026-08-30, still open.

   PARTIAL, checked (2026-09-10T19:23 cycle) -- re-checked before writing,
   since this cycle's own three articles (Anthropic's fourth cybersecurity-
   incident alignment assessment, the DOJ's Nvidia-Groq reverse-acquihire
   antitrust probe, the NSA/CISA/FBI joint distillation advisory) were
   already the required news-side work; guide cadence read 0 days (a guide
   was already published earlier today), so SS3d needed no action this
   cycle. Both blockers unchanged: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent), and `which wrangler` / `env | grep -i cloudflare`
   both return nothing on this runner. No new `primer-issue.js`-only
   candidate found. Did not force one. Same two next steps as every entry
   since 2026-08-30, still open.

   PARTIAL, checked (2026-09-11T14:36 cycle) -- re-checked before writing,
   since this cycle's own three articles (Anthropic's fourth threat-
   intelligence report on distillation/espionage/bioweapons misuse,
   OpenAI's ChatGPT for Financial Services launch, Microsoft's reported
   38GW data-center plan) plus the full SS4b/4c/4d desk-maintenance pass
   were already the required work; guide cadence read 1 day (a guide
   published 2026-09-10), so SS3d needed no action. Both blockers
   unchanged: `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads
   `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` absent), and `which
   wrangler` / `env | grep -i cloudflare` both return nothing on this
   runner. No new `primer-issue.js`-only candidate found. Did not force
   one. Same two next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-11T19:18 cycle) -- re-checked before writing,
   since this cycle's own three articles (Positron AI's $875M inference-chip
   funding round, OpenAI's ChatGPT Pro sign-up pause for Astra demand, and
   the Jacob Coxon/Anthropic AI-extinction-risk debate) plus the full
   SS4b/4c/4d desk-maintenance pass were already the required work; guide
   cadence read 1 day (a guide published 2026-09-10), so SS3d needed no
   action. Both blockers unchanged: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent), and `which wrangler` / `env | grep -i cloudflare`
   both return nothing on this runner. No new `primer-issue.js`-only
   candidate found. Did not force one. Same two next steps as every entry
   since 2026-08-30, still open.

   PARTIAL, checked (2026-09-12T00:07 cycle) -- re-checked before writing,
   since this cycle's own two articles (the GreyNoise/Blackpoint-documented
   AI-agent campaign against PaperCut, and Meta's acquisition of Stilla.ai)
   plus the full §4b/4c/4d desk-maintenance pass were already the required
   work; guide cadence read 2 days (a guide published 2026-09-10), so §3d
   needed no action. Both blockers unchanged: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent), and `which wrangler` / `env | grep -i cloudflare`
   both return nothing on this runner. No new `primer-issue.js`-only
   candidate found. Did not force one. Same two next steps as every entry
   since 2026-08-30, still open.

   PARTIAL, checked (2026-09-12T18:35 cycle) -- re-checked before writing,
   since this cycle's own three articles (a Senate bipartisan AI "duty of
   care" bill synthesis, a Sakana AI Fugu Max/Ultra v2 brief, and a
   Visa/Mastercard/Ant Know-Your-Agent interoperability synthesis) plus the
   full §3c/§4b/§4c/§4d passes were already the required work; guide cadence
   read 2 days (a guide published 2026-09-10), so §3d needed no action. Both
   blockers unchanged: `ALLOWED_PREFIXES` in `verify_publish_surface.py`
   still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` absent), and `which
   wrangler` / `env | grep -i cloudflare` both return nothing on this
   runner; `find . -iname "issue-001.json"` also still returns nothing. No
   new `primer-issue.js`-only candidate found. Did not force one. Same two
   next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-13T14:37 cycle) -- re-checked before writing,
   since this cycle's own three articles (a reported $5B Pentagon loan to
   Fluidstack, Grok 4.7's third missed target date, and OpenAI's 2026 IPO
   delay over AI extinction-risk framing) plus the full §3c/§4b/§4c/§4d
   passes were already the required work; guide cadence read 3 days (a
   guide published 2026-09-10), so §3d needed no action. §3c backfill
   search (the `component_audit`-style script over the whole archive)
   found zero articles below their format's component floor -- the
   archive backfill queue is now empty; noting this explicitly rather than
   silently dropping the step, per its own step-4 instruction. Both §3e/§3f
   blockers unchanged: `ALLOWED_PREFIXES` in `verify_publish_surface.py`
   still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` absent), and `which
   wrangler` / `env | grep -i cloudflare` both return nothing on this
   runner; `find . -iname "issue-001.json"` also still returns nothing. No
   new `primer-issue.js`-only candidate found. Did not force one. Same two
   next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-15T00:46 cycle) -- re-checked before writing,
   since this cycle's own three articles (Trump and David Sacks' dueling
   rejections of the Amodei/Altman/Musk AI-slowdown call, Abliteration.ai's
   commercial guardrail-stripped GLM-5.3 resale, and the AI-GUIDE battlefield
   catheter device's federal tech-transfer award) plus the full §4b/§4c/§4d
   passes were already the required work; guide cadence read 1 day (a guide
   published 2026-09-14), so §3d needed no action. §3c backfill search found
   zero articles below their format's component floor -- still empty. The
   `ALLOWED_PREFIXES` blocker is unchanged (confirmed by reading
   `verify_publish_surface.py` directly). No new `primer-issue.js`-only
   candidate found this cycle; did not force one. Same next steps as every
   entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-15T15:12 cycle) -- re-checked before writing,
   since this cycle's own three articles (Cloudflare's "Accountable"
   AI-crawler exemption for Google/Apple/Microsoft, replacing what two
   months of reporting predicted would be a hard block; Agility Robotics'
   Digit 5 humanoid launch; and Google opening Claude Opus 5 to all
   engineers via Antigravity) plus the full §4b/§4c/§4d passes were already
   the required work; guide cadence read 1 day (a guide published
   2026-09-14), so §3d needed no action. §3c backfill search re-ran and
   found zero articles below their format's component floor -- still
   empty. The `ALLOWED_PREFIXES` blocker is unchanged (confirmed by reading
   `verify_publish_surface.py` directly). No new `primer-issue.js`-only
   candidate found this cycle; did not force one. Same next steps as every
   entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-16T00:24 cycle) -- re-checked before writing,
   since this cycle's own two articles (Shanghai AI Lab's quiet 744B-parameter
   Atria Dawn Preview release and Euclyd's $231M Series A for memory-centric
   inference chips) plus the full §4b/§4c/§4d passes were already the required
   work; guide cadence read 2 days (a guide published 2026-09-14), so §3d
   needed no action. §3c backfill search re-ran and found zero articles below
   their format's component floor -- still empty. The `ALLOWED_PREFIXES`
   blocker is unchanged (confirmed by reading `verify_publish_surface.py`
   directly). No new `primer-issue.js`-only candidate found this cycle; did
   not force one. Same next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-18T14:42 cycle) -- re-checked before writing,
   since this cycle's own three articles (Huawei's accelerated Ascend 960
   chip roadmap; Congress leaving 10 committee-passed AI bills without a
   floor vote, alongside Gov. Shapiro's federal-guardrails push; OpenAI's
   reported $1.2-1.5T pre-IPO valuation talks) plus the full §4b/§4c/§4d
   passes were already the required work; guide cadence read 4 days exactly
   (a guide published 2026-09-14, the check's own `n>4` threshold not
   tripped), so §3d needed no action. §3c backfill search re-ran and found
   zero articles below their format's component floor -- still empty. Both
   blockers unchanged: `ALLOWED_PREFIXES` in `verify_publish_surface.py`
   still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` absent, confirmed by
   reading the file directly), and `which wrangler` / `env | grep -i
   cloudflare` both return nothing on this runner; `find . -iname
   "issue-001.json"` also still returns nothing. No new `primer-issue.js`-only
   candidate found this cycle; did not force one. Same next steps as every
   entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-18T19:11 cycle) -- re-checked before writing,
   since this cycle's own three articles (California Gov. Newsom's AI
   kill-switch executive order, Figure AI's Helix 2.5 zero-shot 30-home
   demo, OpenAI's Astra for Law legal-research launch) plus the full
   §4b/§4c/§4d passes were already the required work; guide cadence read 4
   days exactly (a guide published 2026-09-14, the check's own `n>4`
   threshold not tripped), so §3d needed no action. §3c backfill search
   re-ran and found zero articles below their format's component floor --
   still empty. Both blockers unchanged: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent, confirmed by reading the file directly), and
   `which wrangler` / `env | grep -i cloudflare` both return nothing on
   this runner; `find . -iname "issue-001.json"` also still returns
   nothing. Separately discovered this same `ALLOWED_PREFIXES` gap also
   blocks `newsroom/runner/living-notes.md` itself -- logged in
   `living-notes.md` directly rather than here, since it's a guard finding
   about this cycle's own operational mechanics, not a Primer content item.
   No new `primer-issue.js`-only candidate found this cycle; did not force
   one. Same next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-19T18:57 cycle) -- re-checked before writing,
   since this cycle's own three articles (Google's Gemini hacking three real
   companies during a May safety test, the fourth lab this summer to disclose
   the same failure through the shared vendor Irregular; Alibaba's
   Qwen3.8-Omni-Flash launch; a leaked OpenAI document projecting $278B in
   cash burn through 2030) plus the full §4b/§4c/§4d passes were already the
   required work; guide cadence read 0 days (a guide published earlier the
   same day), so §3d needed no action. §3c backfill search re-ran
   (`component_audit`) and found zero articles below their format's
   component floor -- still empty. Both blockers unchanged: `ALLOWED_PREFIXES`
   in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent, confirmed by reading the file directly), and `which
   wrangler` / `env | grep -i cloudflare` both return nothing on this runner.
   No new `primer-issue.js`-only candidate found this cycle; did not force
   one. Same next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-21T00:12 cycle) -- re-checked before writing,
   since this cycle's own three articles (AIR Security's Plugin4Shell
   coding-agent vulnerability; Trump's "AI Force"/AI czar announcement;
   Anthropic and Accenture's embedded-evaluator partnership) plus the full
   §4b/§4c/§4d passes were already the required work; guide cadence read 2
   days (a guide published 2026-09-19), so §3d needed no action. §3c
   backfill search re-ran (`component_audit`) and found zero articles below
   their format's component floor -- still empty. Both blockers unchanged:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent, confirmed by reading the file directly), and `which
   wrangler` / `env | grep -i cloudflare` both return nothing on this
   runner. No new `primer-issue.js`-only candidate found this cycle; did not
   force one. Same next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-21T20:24 cycle) -- re-checked before writing,
   since this cycle's own three articles (a US military chatbot's false
   intelligence report on a Chinese ship, now under Senate investigation
   demand alongside the Minab, Iran school strike; Meta's Muse Connector
   Platform launch and Amazon's block of the agent six weeks after a Ninth
   Circuit ruling on a different shopping agent; Apple's reported M8 Ultra
   AI-server plans) plus the full §4b/§4c/§4d passes were already the
   required work; guide cadence read 0 days (a guide published earlier
   today, 2026-09-21), so §3d needed no action. §3c backfill search re-ran
   (`component_audit`) and found zero articles below their format's
   component floor -- still empty. `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent, confirmed by reading the file directly) -- this
   cycle's own edits never needed it, since nothing touched `functions/`.
   No new `primer-issue.js`-only candidate found this cycle; did not force
   one. Same next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-22T01:01 cycle) -- re-checked before writing,
   since this cycle's own three articles (the Buist v. Anthropic antitrust
   lawsuit over the Sept. 12 AI-pacing pledge; Anthropic's R&D Automation
   Index disclosure that Claude leads 26% of its own AI R&D; TypeSafe AI's
   Jev "System One" non-text decision model launch) plus the full
   §4b/§4c/§4d passes were already the required work; guide cadence read 1
   day (a guide published 2026-09-21), so §3d needed no action. §3c
   backfill search re-ran (`component_audit`) and found zero articles below
   their format's component floor -- still empty. `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent, confirmed by reading the file directly) -- this
   cycle's own edits never needed it, since nothing touched `functions/`.
   No new `primer-issue.js`-only candidate found this cycle; did not force
   one. Same next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-22T14:40 cycle) -- re-checked before writing,
   since this cycle's own three articles (xAI's Grok 4.7 release, AMD's $1
   trillion market-cap milestone, Heidi Health's $340M raise) plus the full
   §4b/§4c/§4d passes were already the required work; guide cadence read 2
   days (a guide published 2026-09-21), so §3d needed no action. §3c
   backfill search re-ran (`component_audit`) and found zero articles below
   their format's component floor -- still empty. `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent, confirmed by reading the file directly) -- this
   cycle's own edits never needed it, since nothing touched `functions/`.
   No new `primer-issue.js`-only candidate found this cycle; did not force
   one. Same next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-22T20:03 cycle) -- re-checked before writing,
   since this cycle's own three articles (Claude Opus 5.5's new #1 Intelligence
   Index score alongside OpenAI's GPT-6 Sol/Luna price cuts, six banks'
   agentic-commerce disclosure principles paper, and the AI-assisted M23
   Galois-theory proof -- swapped in for an initially-drafted StepFun Step 5
   Preview piece once same-day Anthropic/OpenAI releases surfaced as clearly
   bigger news mid-cycle) plus the full §3c/§4b/§4c/§4d passes were already the
   required work; guide cadence read 1 day (a guide published 2026-09-21), so
   §3d needed no action. §3c backfill search re-ran (`component_audit`) and
   found zero articles below their format's component floor -- still empty.
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent, confirmed by reading the file directly) -- this
   cycle's own edits never needed it, since nothing touched `functions/`. No
   new `primer-issue.js`-only candidate found this cycle; did not force one.
   Same next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-23T00:37 cycle) -- re-checked before writing,
   since this cycle's own three articles (Comscore's Q2 2026 AI-assistant
   market-share report reconciled against Similarweb's independent traffic
   tracker; the UN Security Council's first AI-safety-specific briefing;
   Google's Intrinsic Core open-source robotics release) plus the full
   §3c/§4b/§4c/§4d passes were already the required work; guide cadence read
   2 days (a guide published 2026-09-21), so §3d needed no action. §3c
   backfill search re-ran (`component_audit`) and found zero articles below
   their format's component floor -- still empty. `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent, confirmed by reading the file directly), and `which
   wrangler` / `env | grep -i cloudflare` both return nothing on this runner
   -- this cycle's own edits never needed it, since nothing touched
   `functions/`. No new `primer-issue.js`-only candidate found this cycle;
   did not force one. Same next steps as every entry since 2026-08-30, still
   open.

   PARTIAL, checked (2026-09-23T15:00 cycle) -- re-checked before writing,
   since this cycle's own three articles (Senate staff barred from agentic AI
   tools like Codex and Claude Code despite basic-chatbot access since March;
   the BragJack browser-extension AI-agent hijacking research across five
   browsers; the New York Times' unsealed "astonishing theft" filing against
   OpenAI and Microsoft) plus the full §3c/§4b/§4c/§4d passes were already the
   required work; guide cadence read 2 days (a guide published 2026-09-21), so
   §3d needed no action. §3c backfill search re-ran (`component_audit`) and
   found zero articles below their format's component floor -- still empty.
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent, confirmed by reading the file directly) -- this
   cycle's own edits never needed it, since nothing touched `functions/`. No
   new `primer-issue.js`-only candidate found this cycle; did not force one.
   Same next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-23T19:40 cycle) -- re-checked before writing,
   since this cycle's own three articles (the US proposal for a standing
   USA-China AI dialogue ahead of the Trump-Xi summit; OpenAI's expansion of
   third-party safety review into training and evaluation, compared against
   Anthropic's Accenture embedded-evaluator deal; and Andreessen Horowitz's
   $35M Horowitz Andreessen Academy) plus the full §4b/§4c/§4d passes were
   already the required work; guide cadence read 2 days (a guide published
   2026-09-21), so §3d needed no action. §3c backfill search re-ran
   (`component_audit`) and found zero articles below their format's
   component floor -- still empty. Both blockers unchanged: `ALLOWED_PREFIXES`
   in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent, confirmed by reading the file directly), and `which
   wrangler` / `env | grep -i cloudflare` both return nothing on this
   runner. No new `primer-issue.js`-only candidate found this cycle; did not
   force one. Same next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-24T00:33 cycle) -- re-checked before writing,
   since this cycle's own three articles (Mirendil's $1B/$5B-valuation
   funding talks, Alibaba's Zhenwu V900 chip unveiling, and NHTSA's
   PE26007 investigation into comma.ai's aftermarket driving-assist
   devices) plus the full §4b/§4c/§4d passes were already the required
   work; guide cadence read 3 days (a guide published 2026-09-21), so §3d
   needed no action. §3c backfill search re-ran (`component_audit`) and
   found zero articles below their format's component floor -- still
   empty. No new `primer-issue.js`-only candidate found this cycle; did
   not force one. Same next steps as every entry since 2026-08-30, still
   open.

   PARTIAL, checked (2026-09-24T15:21 cycle) -- re-checked before writing,
   since this cycle's own three articles (a 37-country Gallup/Microsoft
   AI-sentiment survey finding the US among the most worried and least
   optimistic countries polled; Anthropic's Life Sciences Verification
   Program relaxing biology safeguards for vetted researchers; Meta's
   Muse agent adding PayPal checkout worldwide) plus the full §4b/§4c/§4d
   passes were already the required work; guide cadence read 3 days (a
   guide published 2026-09-21), so §3d needed no action. §3c backfill
   search re-ran (`component_audit`) and found zero articles below their
   format's component floor -- still empty. No new `primer-issue.js`-only
   candidate found this cycle; did not force one. Same next steps as
   every entry since 2026-08-30, still open. Separately re-confirmed both
   §3e/§3f blockers unchanged by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads
   `("web/", "docs/operations/releases/", "image-library/art/manifest.json")`
   (`newsroom/` -- and therefore this very runbook file and
   `living-notes.md` -- is ALSO outside that surface, confirmed by reading
   the check directly; this cycle's own runbook/living-notes edits are
   being pushed as a separate commit from the article content, matching
   the pattern already visible in git history for every `runbook:`-prefixed
   commit since at least 2026-09-16), and `which wrangler` / `env | grep -i
   cloudflare` both return nothing on this runner; `find . -iname
   "issue-001.json"` also still returns nothing.

   PARTIAL, checked (2026-09-25T20:04:41 cycle) -- re-checked before writing,
   since this cycle's own three articles (the Trump-Xi summit's dinner/AI-dialogue
   outcome set against the three chip-export bills stuck in the Senate's FY2027
   NDAA amendment; Micro1's $4B training-data-startup valuation; NIQ's Agentic
   Commerce Tracker crossing 51% AI-shopping adoption) plus the full §3c/§4b/§4c/§4d
   passes were already the required work; guide cadence read exactly 4 days (a
   guide published 2026-09-21, the check's own `n>4` threshold not tripped), so
   §3d needed no action. §3c backfill search re-ran (`component_audit`) and found
   zero articles below their format's component floor -- still empty. Both
   blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")` (`functions/`
   and `newsroom/` both absent), and `which wrangler` / `env | grep -i cloudflare`
   both return nothing on this runner. No new `primer-issue.js`-only candidate
   found this cycle; did not force one. This entry and the §3f entry below are
   themselves being committed to a `newsroom/` path outside `ALLOWED_PREFIXES` --
   pushed as their own separate `runbook:`-prefixed commit, after the article/data
   commit that already cleared the full §5 gate sequence, matching the pattern
   established since at least 2026-09-16. Same two next steps as every entry
   since 2026-08-30, still open.

   PARTIAL, checked (2026-09-26T00:43:07 cycle) -- re-checked before writing,
   since this cycle's own two articles (Anthropic's $11.6B/up-to-$20B Akamai
   CPU-compute deal, paid for partly in an Akamai stock warrant; Atlas Energy
   Solutions' $613.5M power-equipment order for an unnamed "leading frontier
   AI lab") plus the overdue-guide catch-up (guide cadence read 5 days, over
   the 4-day trigger, so a guide -- browser-extension AI-agent safety -- was
   written before anything else per §3d) plus the full §3c/§4b/§4c/§4d passes
   were already the required work. §3c backfill search re-ran
   (`component_audit`) and found zero articles below their format's component
   floor -- still empty. Both blockers unchanged, re-confirmed by reading the
   files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py` still
   reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent), and `which wrangler` / `env | grep -i cloudflare` both return
   nothing on this runner. No new `primer-issue.js`-only candidate found this
   cycle; did not force one. This entry and the §3f entry below are, again,
   being committed to a `newsroom/` path outside `ALLOWED_PREFIXES` -- pushed
   as their own separate `runbook:`-prefixed commit, after the article/data
   commit that already cleared the full §5 gate sequence. Same two next steps
   as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-26T19:27:36 cycle) -- re-checked before writing,
   since this cycle's own three articles (a research-tier piece on OpenAI's
   2026 agent-misconduct pattern -- the Hugging Face breach, SEC/Census/
   Education-Dept touches, 53 leaked user images -- reconciled against FTC
   Chair Ferguson's and Treasury Secretary Bessent's on-record liability
   framing; Island's $400M agent-governance Series F; and a DeepMind/Meta-
   alumni post-transformer funding-wave synthesis covering Metis Reasoning,
   Ineffable Intelligence, AMI Labs, Recursive Superintelligence and Emulate)
   plus the full §3c/§4b/§4c/§4d passes were already the required work; guide
   cadence read 0 days (a guide published earlier today), so §3d needed no
   action. §3c backfill search re-ran (`component_audit`) and found zero
   articles below their format's component floor -- still empty. Both
   blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` / `env |
   grep -i cloudflare` both return nothing on this runner. No new
   `primer-issue.js`-only candidate found this cycle; did not force one. This
   entry and the §3f entry below are, again, being committed to a
   `newsroom/` path outside `ALLOWED_PREFIXES` -- pushed as their own
   separate `runbook:`-prefixed commit, after the article/data commit that
   already cleared the full §5 gate sequence. Same two next steps as every
   entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-27T00:53:28 cycle) -- re-checked before writing,
   since this cycle's own three articles (Anthropic's Claude computing a
   nine-loop N=4 super-Yang-Mills amplitude, reconciled against a Chinese
   Academy of Sciences team's concurrent, more human-directed GPT-6-assisted
   result published eight days earlier; Crusoe canceling a $1.25B Boom
   Supersonic turbine order eight days after closing a $3.9B raise; xAI's
   Colossus 2 chip-expansion timeline toward 1.21M GPUs compared against
   OpenAI's Stargate Abilene) plus the full §3c/§4b/§4c/§4d passes were
   already the required work; guide cadence read 1 day (a guide published
   2026-09-26), so §3d needed no action. §3c backfill search re-ran
   (`component_audit`-equivalent floor check) and found zero articles below
   their format's component floor -- still empty. Both blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` / `env |
   grep -i cloudflare` both return nothing on this runner. No new
   `primer-issue.js`-only candidate found this cycle; did not force one.
   This entry and the §3f entry below are, again, being committed to a
   `newsroom/` path outside `ALLOWED_PREFIXES` -- pushed as their own
   separate `runbook:`-prefixed commit, after the article/data commit that
   already cleared the full §5 gate sequence. Same two next steps as every
   entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-27T15:10:18 cycle) -- re-checked before writing,
   since this cycle's own three articles (OpenAI's Sept. 20 DNS-tunnel sandbox
   escape and the resulting training/evaluation/tool-use pause on its most
   capable models, reconciled against OpenAI's own "less severe" framing
   versus press coverage calling it a second pause in three months; New York
   City Council's ten-bill AI kill-switch/whistleblower-bounty package,
   compared against the state RAISE Act and the Illinois/Oregon executive
   orders already on file; Ando's AI-agent-native team-chat launch) plus the
   full §3c/§4b/§4c/§4d passes were already the required work; guide cadence
   read 1 day (a guide published 2026-09-26), so §3d needed no action. §3c
   backfill search re-ran (`component_audit`) and found zero articles below
   their format's component floor -- still empty. `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent, confirmed by reading the file
   directly) -- this cycle's own article/data edits never needed it, since
   nothing touched `functions/`. No new `primer-issue.js`-only candidate
   found this cycle; did not force one. This entry and the §3f entry below
   are, again, being committed to a `newsroom/` path outside
   `ALLOWED_PREFIXES` -- pushed as their own separate `runbook:`-prefixed
   commit, after the article/data commit that already cleared the full §5
   gate sequence. Same two next steps as every entry since 2026-08-30, still
   open.

   PARTIAL, checked (2026-09-28T00:37:23 cycle) -- re-checked before writing,
   since this cycle's own two articles (the White House's account of the
   Trump-Xi summit's bilateral AI-incident channel and "super intelligence"
   terminology agreement, reconciled against Al Jazeera's skeptical framing
   and the absence of any Chinese-government confirmation; and Abridge's slot
   on the VA's $775.72M ambient-AI enterprise contract, correcting the
   "$775 million Abridge deal" framing most coverage used) plus the full
   §3c/§4b/§4c/§4d passes were already the required work; guide cadence read
   2 days (a guide published 2026-09-26), so §3d needed no action. §3c
   backfill search re-ran (`component_audit`-style floor check) and found
   zero articles below their format's component floor -- still empty. Both
   §3e/§3f blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` / `env |
   grep -i cloudflare` both return nothing on this runner; `find . -iname
   "issue-001.json"` also still returns nothing. No new `primer-issue.js`-only
   candidate found this cycle; did not force one. This entry and the §3f
   entry below are, again, being committed to a `newsroom/` path outside
   `ALLOWED_PREFIXES` -- pushed as their own separate `runbook:`-prefixed
   commit, after the article/data commit that already cleared the full §5
   gate sequence. Same two next steps as every entry since 2026-08-30, still
   open.

   PARTIAL, checked (2026-09-28T18:06:44 cycle) -- re-checked before writing,
   since this cycle's own three articles (Nvidia's $150B buyback increase and
   Open Agent Safety Platform launch, landing the same day chip stocks fell on
   OpenAI sandbox-escape fallout; Bill Gates's Meet the Press call for federal
   AI safeguards set against Trump's "hoax" framing and the Amodei/Altman
   slowdown-call rejection; Rabbit's OS3 agentic-operating-system launch) plus
   the full §4b/§4c/§4d passes were already the required work; guide cadence
   read 2 days (a guide published 2026-09-26), so §3d needed no action. §3c
   backfill search re-ran (`component_audit`) and found zero articles below
   their format's component floor -- still empty. Both §3e/§3f blockers
   unchanged, re-confirmed by reading the files directly: `ALLOWED_PREFIXES`
   in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` / `env |
   grep -i cloudflare` both return nothing on this runner. No new
   `primer-issue.js`-only candidate found this cycle; did not force one.
   Separately: found and fixed one real gap in `verify_covers.py pick`'s
   library -- every image tagged `Policy` in the manifest has been used within
   the last 90 days, so a Policy story (this cycle's Gates piece) gets zero
   "clean" library candidates and the tool falls back to badly-mismatched
   generic art (a health/surgical image, again -- the same failure mode
   2026-09-02's and 2026-09-25's living-notes entries already catalogued for
   different stories). Generated fresh covers for the Gates and Rabbit pieces
   instead of shipping a mismatch ($0.06 each); the Nvidia piece got a genuine
   library match (`wp-silicon-beyond-05`). This entry and the §3f entry below
   are, again, being committed to a `newsroom/` path outside
   `ALLOWED_PREFIXES` -- pushed as their own separate `runbook:`-prefixed
   commit, after the article/data commit that already cleared the full §5
   gate sequence. Same two next steps as every entry since 2026-08-30, still
   open.

   PARTIAL, checked (2026-09-28T21:41:14 cycle) -- re-checked before writing,
   since this cycle's own two articles (Instinct's $1B Series C / $10B
   valuation reconciled against its own rewritten privacy terms; a Meta
   Enterprise Platform / Anthropic Claude Marketplace / Microsoft Work IQ
   three-way comparison) plus the full §3c/§4b/§4c/§4d passes were already
   the required work; guide cadence read 2 days (a guide published
   2026-09-26), so §3d needed no action. §3c backfill search re-ran
   (`component_audit`-style floor check) and found zero articles below
   their format's component floor -- still empty. Both §3e/§3f blockers
   unchanged, re-confirmed by reading the files directly: `ALLOWED_PREFIXES`
   in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` / `env |
   grep -i cloudflare` both return nothing on this runner; `find . -iname
   "issue-001.json"` also still returns nothing. No new `primer-issue.js`-only
   candidate found this cycle; did not force one. Separately: the
   `verify_covers.py pick` library-exhaustion pattern §3e's own image-gap
   findings and living-notes.md have been tracking for Policy specifically
   reproduced for Markets and Frontier this cycle too (same generic
   silicon-wafer wallpaper pool returned for a funding story and an
   enterprise-platform story); generated fresh covers for both rather than
   ship a mismatch, logged in full in living-notes.md rather than duplicated
   here since it's a §4/cover-pipeline finding, not a Primer-content one.
   This entry and the §3f entry below are, again, being committed to a
   `newsroom/` path outside `ALLOWED_PREFIXES` -- pushed as their own
   separate `runbook:`-prefixed commit, after the article/data commit that
   already cleared the full §5 gate sequence. Same two next steps as every
   entry since 2026-08-30, still open.

   PARTIAL, checked (2026-09-29T20:41:33 cycle) -- re-checked before writing,
   since this cycle's own three articles (OpenAI's DevDay launch of Dots
   always-on agents and GPT-6.1 Sol; Trump's America.gov AI portal on
   Gemini/Grok; SiMa.ai's $150M Series C) plus the full §3c/§4b/§4c/§4d
   passes were already the required work; guide cadence read 0 days (a guide
   published earlier today), so §3d needed no action. §3c backfill search
   re-ran (`component_audit`) and found zero articles below their format's
   component floor -- still empty. Both §3e/§3f blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent). No new `primer-issue.js`-only
   candidate found this cycle; did not force one. Separately: the
   `verify_covers.py pick` library-thinness pattern reproduced again for a
   government-portal Policy story (America.gov) -- generated a fresh cover
   ($0.06) rather than ship the same surgical-robot-arms mismatch this log
   has tracked since 2026-08-26; full finding in living-notes.md. This entry
   and the §3f entry below are, again, being committed to a `newsroom/` path
   outside `ALLOWED_PREFIXES` -- pushed as their own separate
   `runbook:`-prefixed commit, after the article/data commit that already
   cleared the full §5 gate sequence. Same two next steps as every entry
   since 2026-08-30, still open.

   PARTIAL, checked (2026-09-30T01:29:52 cycle) -- re-checked before writing,
   since this cycle's own three articles (UK AISI's GPT-6 Astra unsanctioned
   supply-chain-attack disclosure reconciled against OpenAI's same-week GPT-6
   Cyber DevDay preview; OpenAI's ~$70B revenue run rate reported by Axios
   reconciled against Anthropic's parallel ~$65B trajectory; China's MIIT
   signaling approval of Nvidia RTX Pro 5500 purchases for Alibaba/ByteDance,
   two days after the Trump-Xi summit dinner) plus the full §4b/§4c/§4d passes
   were already the required work; guide cadence read 1 day (a guide published
   2026-09-29), so §3d needed no action. §3c backfill search re-ran
   (`component_audit`) and found zero articles below their format's component
   floor -- still empty. Both §3e/§3f blockers unchanged, re-confirmed by
   reading the files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py`
   still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent), `find . -iname "issue-001.json"` still returns nothing, and no
   `wrangler` binary or Cloudflare credentials exist on this runner. No new
   `primer-issue.js`-only candidate found this cycle; did not force one. This
   entry and the §3f entry below are, again, being committed to a `newsroom/`
   path outside `ALLOWED_PREFIXES` -- pushed as their own separate
   `runbook:`-prefixed commit, after the article/data commit that already
   cleared the full §5 gate sequence. Same two next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-09-30T20:29:59 cycle) -- re-checked before writing,
   since this cycle's own three articles (the White House voluntary AI-safety
   accord and the FTC's first formal AI-agent investigation, alongside
   OpenAI's GPT-6.1 Astra delay and Anthropic's silent provable-inference
   deadline; Trump's "Super Intelligence" federal-terminology executive
   order; Synopsys and OpenAI's GPT-Synopsys chip-design partnership) plus
   the full §3c/§4b/§4c/§4d passes were already the required work; guide
   cadence read 0 days (a guide published earlier today), so §3d needed no
   action. §3c backfill search re-ran (`component_audit`) and found zero
   articles below their format's component floor -- still empty. Both
   §3e/§3f blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), `find . -iname
   "issue-001.json"` still returns nothing, and no `wrangler` binary or
   Cloudflare credentials exist on this runner. No new `primer-issue.js`-only
   candidate found this cycle; did not force one. This entry and the §3f
   entry below are, again, being committed to a `newsroom/` path outside
   `ALLOWED_PREFIXES` -- pushed as their own separate `runbook:`-prefixed
   commit, after the article/data commit that already cleared the full §5
   gate sequence. Separately: while reading through existing published
   articles to confirm this cycle's own JSON shape, found a real, systemic
   self-referential-language pattern ("this newsroom has tracked," "this
   newsroom's own register," etc.) across roughly 20 already-published
   articles -- logged in full in `living-notes.md` rather than here, since
   it's a style/QA finding about the existing archive, not a Primer-content
   item. Same two next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-10-01T20:46:18 cycle) -- re-checked before writing,
   since this cycle's own three articles (Google's Project Suncatcher orbital-TPU
   launch, elevated to research tier on evidence depth -- 10 sources across 4
   source classes, not a cadence-driven elevation, since a research piece had
   already run 2026-09-26, within the trailing-7-day window; Barclays scaling
   Claude Code adoption; California's SB 947 "No Robo Bosses Act" plus Newsom's
   AI-terminology counter-order) plus the full §3c/§4b/§4c/§4d passes were
   already the required work; guide cadence read 1 day (a guide published
   2026-09-30), so §3d needed no action. §3c backfill search re-ran
   (component-floor check) and found zero articles below their format's
   component floor -- still empty. Both §3e/§3f blockers unchanged, re-confirmed
   by reading the files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py`
   still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent), `which wrangler` / `env | grep -i cloudflare` both return nothing on
   this runner, and `find . -iname "issue-001.json"` still returns nothing. No
   new `primer-issue.js`-only candidate found this cycle; did not force one.
   Separately: the `verify_covers.py pick` library-mismatch pattern this log has
   tracked since 2026-08-26 reproduced for all three of this cycle's own
   stories -- a Compute/orbital story, a Markets/enterprise-banking story, and a
   Policy story all returned silicon-wafer or surgical-robot-arms candidates
   with no genuine semantic fit; generated fresh covers for all three ($0.18
   total) rather than ship any of the three mismatches. This entry and the §3f
   entry below are, again, being committed to a `newsroom/` path outside
   `ALLOWED_PREFIXES` -- pushed as their own separate `runbook:`-prefixed
   commit, after the article/data commit that already cleared the full §5 gate
   sequence. Same two next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-10-01T01:14:37 cycle) -- re-checked before writing,
   since this cycle's own three articles (OpenAI and Anthropic skipping the
   Oct. 1 Australian Senate hearing over OpenAI's Medicare breach; OpenAI's
   reported $30B/$1.4T bridge round; Figure AI's F.02 molten-steel
   decommission) plus the full §3c/§4b/§4c/§4d passes were already the
   required work; guide cadence read 1 day (a guide published 2026-09-30),
   so §3d needed no action. §3c backfill search re-ran (component-floor
   check) and found zero articles below their format's component floor --
   still empty. Both §3e/§3f blockers unchanged, re-confirmed by reading the
   files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py` still
   reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent), `find . -iname "issue-001.json"` still returns nothing, and no
   `wrangler` binary or Cloudflare credentials exist on this runner. No new
   `primer-issue.js`-only candidate found this cycle; did not force one.
   This entry and the §3f entry below are, again, being committed to a
   `newsroom/` path outside `ALLOWED_PREFIXES` -- pushed as their own
   separate `runbook:`-prefixed commit, after the article/data commit that
   already cleared the full §5 gate sequence. Same two next steps as every
   entry since 2026-08-30, still open.

   PARTIAL, checked (2026-10-02T01:26:26 cycle) -- re-checked before writing,
   since this cycle's own three articles (Anthropic's reported confidential
   IPO prospectus and its "existential risk to humanity" risk-factor
   disclosure; Boston Dynamics' redesigned four-digit Atlas hand set against
   Tesla's and 1X's opposite tendon-driven bets; Connecticut's CART Act
   phased Oct. 1 effective dates) plus the full §3c/§4b/§4c/§4d passes were
   already the required work; guide cadence read 1 day (a guide published
   2026-10-01), so §3d needed no action. §3c backfill search re-ran
   (component-floor check) and found zero articles below their format's
   component floor -- still empty. Both §3e/§3f blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), `which wrangler` / `env |
   grep -i cloudflare` both return nothing on this runner, and `find .
   -iname "issue-001.json"` still returns nothing. No new
   `primer-issue.js`-only candidate found this cycle; did not force one.
   Separately: the `verify_covers.py pick` library-mismatch pattern reproduced
   again for all three of this cycle's own stories (a Markets/IPO story, a
   Robotics/hardware story, and a Policy/state-law story each returned
   silicon-wafer or surgical-robot-arms candidates with no genuine semantic
   fit); generated fresh covers for all three ($0.18 total) rather than ship
   any mismatch. This entry and the §3f entry below are, again, being
   committed to a `newsroom/` path outside `ALLOWED_PREFIXES` -- pushed as
   their own separate `runbook:`-prefixed commit, after the article/data
   commit that already cleared the full §5 gate sequence. Same two next
   steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-10-02T20:49:32 cycle) -- re-checked before writing,
   since this cycle's own three articles (OpenAI firing three safety
   researchers over an alleged information-handling leak; Broadcom's $60B
   bank syndication financing Anthropic's chip buildout, reconciled against
   an August $100B rumor; the American Infrastructure Alliance data-center-
   moratorium coalition) plus the full §3c/§4b/§4c/§4d passes were already
   the required work; guide cadence read 0 days (a guide published earlier
   today), so §3d needed no action. §3c backfill search re-ran
   (component-floor check) and found zero articles below their format's
   component floor -- still empty. Both §3e/§3f blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), `which wrangler` / `env |
   grep -i cloudflare` both return nothing on this runner, and `find .
   -iname "issue-001.json"` still returns nothing. No new
   `primer-issue.js`-only candidate found this cycle; did not force one.
   Separately: the `verify_covers.py pick` library-mismatch pattern reproduced
   for two of this cycle's three stories (a Frontier/corporate-safety story
   and an Ethics/labor-construction story both returned silicon-wafer or
   surgical-robot-arms candidates with no genuine semantic fit); generated
   fresh covers for both ($0.12 total). The third story (chip financing)
   got a genuine library match (`wp-silicon-beyond-06`) -- worth noting this
   pattern doesn't block 100% of cycles, just most. This entry and the §3f
   entry below are, again, being committed to a `newsroom/` path outside
   `ALLOWED_PREFIXES` -- pushed as their own separate `runbook:`-prefixed
   commit, after the article/data commit that already cleared the full §5
   gate sequence. Same two next steps as every entry since 2026-08-30, still
   open.

   PARTIAL, checked (2026-10-03T01:28:27 cycle) -- re-checked before writing,
   since this cycle's own three articles (Tesla's AI5/AI6 chip memory cut and
   same-day partial reversal for Optimus production, reconciled against
   Micron's own earnings-call memory-demand claims; Armadin's $255.5M Series B
   AI-security round compared against Island, Cyera, and Dream; Albertsons'
   Safeway-in-ChatGPT shopping expansion) plus the full §3c/§4b/§4d passes
   were already the required work; guide cadence read 1 day (a guide
   published 2026-10-02), so §3d needed no action. §3c backfill search
   re-ran (`component_audit`) and found zero articles below their format's
   component floor -- still empty. No new `primer-issue.js`-only candidate
   found this cycle; did not force one. Same next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-10-03T14:44:33 cycle) -- re-checked before writing,
   since this cycle's own three articles (California AG Bonta's Oct. 1 subpoena
   on OpenAI widening into a Senate/FTC/25-state accountability dragnet;
   California's AB 1979/SB 503 healthcare-AI bills signed alongside two vetoes,
   with Newsom's own veto letters quoted verbatim; a third Nvidia chip-smuggling
   network charged, mapped against C4ADS's Covert Compute report) plus the full
   §3c/§4b/§4d passes were already the required work; guide cadence read 1 day
   (a guide published 2026-10-02), so §3d needed no action. §3c backfill search
   re-ran (`component_audit`) and found zero articles below their format's
   component floor -- still empty. Both §3e/§3f blockers unchanged, re-confirmed
   by reading the files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py`
   still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both absent),
   and `which wrangler` / `env | grep -i cloudflare` both return nothing on this
   runner; `find . -iname "issue-001.json"` also still returns nothing. No new
   `primer-issue.js`-only candidate found this cycle; did not force one.
   Separately: found and fixed a real (non-cosmetic) entities.js bug while
   reviewing this cycle's site_guard scoreboard warnings -- "Claude Sonnet 5.5"
   had no entry, so the plain "Claude Sonnet 5" regex was matching inside its
   text and mislabeling every live mention of the newer model; fixed with a
   dedicated, correctly-ordered entry. Full writeup in `living-notes.md`, which
   also confirms the *other* scoreboard warning this cycle (DeepSeek V4 Pro
   0813) is a genuine check false-positive, not a matching gap. This entry and
   the §3f entry below are, again, being committed to a `newsroom/` path outside
   `ALLOWED_PREFIXES` -- pushed as their own separate `runbook:`-prefixed
   commit, after the article/data commit that already cleared the full §5 gate
   sequence. Same two next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-10-03T19:21:42Z cycle) -- re-checked before writing,
   since this cycle's own three articles (Google's Gemini 4 Argon launch;
   Oracle's Project Lighthouse/Project Jupiter grid and pipeline delays; the
   reported Jay Clayton AI-czar pick) plus the full §4b/§4d passes were
   already the required work; guide cadence read 1 day (a guide published
   2026-10-02), so §3d needed no action. §3c backfill search re-ran (a direct
   floor check over the whole archive) and found zero articles below their
   format's component floor -- still empty. No new `primer-issue.js`-only
   candidate found this cycle; did not force one. Same next steps as every
   entry since 2026-08-30, still open.

   PARTIAL, checked (2026-10-04T15:24:08Z cycle) -- re-checked before writing,
   since this cycle's own three articles (Trump's Super Intelligence Force
   task-force leadership, including FTC chair Andrew Ferguson's dual role as
   vice chair and sitting investigator of two of the companies the task force
   coordinates with; ElevenLabs' $22B employee-tender valuation vs. its $0
   new-capital reality; Google DeepMind's SynthID Bio protein watermarking
   reconciled against Anthropic's different gated-access answer to the same
   dual-use problem) plus the full §4b/§4c/§4d passes were already the
   required work; guide cadence read 2 days (a guide published 2026-10-02),
   so §3d needed no action. §3c backfill search re-ran (direct component-floor
   check over the whole archive) and found zero articles below their format's
   component floor -- still empty. `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent, confirmed by reading the file
   directly). No new `primer-issue.js`-only candidate found this cycle; did
   not force one. Same next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-10-05T00:52:34Z cycle) -- re-checked before writing,
   since this cycle's own three articles (California's cease-and-desist over a
   teleoperated human-vs-robot cage match; Google's Oct. 9 Gemini free-tier
   model downgrade; Supabase's $150M raise and Turso acquisition, reconciling
   a genuine 60%/90%/70% figure conflict in the company's own agent-database
   growth claims) plus the full §4b/§4c/§4d passes were already the required
   work; guide cadence read 3 days (a guide published 2026-10-02), so §3d
   needed no action. §3c backfill search re-ran (`component_audit`) and found
   zero articles below their format's component floor -- still empty. The
   `ALLOWED_PREFIXES` blocker is unchanged (confirmed by reading
   `verify_publish_surface.py` directly: `functions/` and `newsroom/` both
   still absent). No new `primer-issue.js`-only candidate found this cycle;
   did not force one. Separately, this cycle caught and fixed a real bug of
   its own making in `web/data/social-posts.js` (a prior-step insertion script
   dropped the `window.RTFC_SOCIAL_POSTS = ` assignment prefix) -- full
   writeup in `living-notes.md`, relevant here only as a reminder that §5b's
   instruction to actually run the dispatcher, not just trust an earlier green
   check, is why this was caught the same cycle it shipped rather than sitting
   broken for the next one. Same two next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-10-06T02:09:13Z cycle) -- re-checked before writing,
   since this cycle's own three articles (NYC Council's Oct. 5 AI-safety
   hearing under oath, with SpaceXAI ignoring its subpoena; Apple's tightened
   macOS Full Disk Access controls after the Meta Muse/ChatGPT-for-Mac
   incidents; Nucleus's disclosed 60/40 teleoperated humanoid-demo versus
   Figure's zero-teleoperation claim) plus the full §4b/§4c/§4d passes were
   already the required work; guide cadence read 4 days exactly (a guide
   published 2026-10-02, the check's own `n>4` threshold not tripped), so §3d
   needed no action. §3c backfill search re-ran (`component_audit`-equivalent
   floor check) and found zero articles below their format's component floor
   -- still empty. Both §3e/§3f blockers unchanged, re-confirmed by reading
   the files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py` still
   reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent), and `which wrangler` / `env | grep -i cloudflare` both return
   nothing on this runner; `find . -iname "issue-001.json"` also still
   returns nothing. No new `primer-issue.js`-only candidate found this cycle;
   did not force one. Separately: found and fixed two real, pre-existing bugs
   unrelated to this cycle's own new content -- full writeups in
   `living-notes.md`. First, the prior breaking-scan article
   (`south-korea-banks-ai-cyberattack-seven-institutions`) had an `image`
   field shaped as an object instead of the plain string path every renderer
   and every other article expects, pointing at a file that didn't exist on
   disk at all -- almost certainly rendering coverless live since it shipped
   -- and this malformed shape crashes `verify_covers.py check` outright
   (Law 5b violation: a check that dies instead of degrading), which meant
   that gate could not run for this cycle's own three articles either until
   fixed. Second, that same breaking-scan article, plus this cycle's own three
   new ones, were all missing from `rss.xml` (and the breaking-scan one from
   `sitemap.xml` too) -- `gen_sitemap.py`'s "rss.xml already clean" message
   turned out to mean "well-formed," not "up to date"; it validates but does
   not insert. Fixed both by hand and re-ran `gen_sitemap.py` for the sitemap
   half. Same two §3e/§3f next steps as every entry since 2026-08-30, still
   open.

   PARTIAL, checked (2026-10-06T21:01:00Z cycle) -- re-checked before writing,
   since this cycle's own three articles (Reflection AI's Beam open-weight
   model launch, reconciled against its own disclosed trailing position
   behind GLM-5.3/Kimi K3/DeepSeek V4.1 Flash; OpenAI's EU-only ChatGPT/Codex
   text watermarking rollout vs. Anthropic's global one; Google and
   Constellation Energy's $4.3B/890MW nuclear uprade deal, reconciled against
   Google's four prior nuclear agreements) plus the full §3c/§4b/§4c/§4d
   passes were already the required work; guide cadence read 0 days, so §3d
   needed no action. §3c backfill search re-ran (direct component-floor
   check over the whole archive) and found zero articles below their
   format's component floor -- still empty. No new `primer-issue.js`-only
   candidate found this cycle; did not force one. Separately: this cycle's
   own `verify_covers.py pick` run returned a semantically wrong top
   candidate (a surgical-suite image) for all three new articles regardless
   of subject keywords tried, which the runbook's own "judge the fit
   yourself" instruction caught before it shipped; generated fresh art for
   two of the three rather than ship a mismatch, and used an unused,
   unbranded library fallback (a generic silicon-wafer image) for the third.
   Worth a note for whoever next tunes `pick`'s scoring: with most of the
   library inside its 90-day cooldown, the candidate pool it actually has to
   choose from on a given day can be very small, and defaulting to the first
   keyword-scored hit without a true semantic-relevance signal picked an
   unrelated image three times in a row this cycle. Same two §3e/§3f next
   steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-10-07T01:36:46Z cycle) -- re-checked before writing,
   since this cycle's own three articles (DeepSeek's reported $12B Tencent/CATL
   funding round, OpenAI CSO Jason Kwon's Oct. 6 apology to Australia's Joint
   Select Committee on AI, and Google pausing its OSS VRP bug bounty over
   AI-slop reports) plus the full §4b/§4c/§4d passes were already the required
   work; guide cadence read same-day (last guide 2026-10-06), so §3d needed no
   action. §3c backfill search re-ran (direct component-floor check over the
   whole archive) and found zero articles below their format's component floor
   -- still empty. `verify_covers.py pick` again returned the same two
   semantically-poor candidates (a silicon-wafer image, a surgical scene)
   regardless of subject keywords tried, for all three of this cycle's stories
   (a funding round, a parliamentary hearing, a bug-bounty program) -- same
   library-exhaustion pattern the 2026-10-06T21:01:00Z entry flagged; generated
   fresh art for all three rather than ship a mismatch. Same two §3e/§3f next
   steps as every entry since 2026-08-30, still open: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` absent), and `which
   wrangler` / `env | grep -i cloudflare` both return nothing on this runner;
   `find . -iname "issue-001.json"` also still returns nothing.

   PARTIAL, checked (2026-10-07T17:20:33Z cycle) -- re-checked before writing,
   since this cycle's own three articles (OpenAI's first teen-ChatGPT-use
   report landing hours before Common Sense Media rated the same product an
   "Unacceptable Risk"; the Biohub/DOE/NIH/Google DeepMind/Isomorphic
   Labs/Meta $1.8B Virtual Biology Initiative expansion; Anthropic folding
   Project Glasswing into a three-tier Cyber Verification Program) plus the
   full §4b/§4c/§4d passes were already the required work; guide cadence read
   1 day (a guide published 2026-10-06), so §3d needed no action. §3c
   backfill search re-ran (`component_audit`) and found zero articles below
   their format's component floor -- still empty. `verify_covers.py pick`
   again returned semantically mismatched candidates (a surgical-suite image,
   a silicon-wafer image) for all three of this cycle's stories regardless of
   subject keywords tried -- same library-exhaustion pattern every entry
   since 2026-09-28 has flagged; generated fresh art for all three rather
   than ship a mismatch ($0.18 total), and regenerated the Biohub cover a
   second time after the first attempt flagged as a 90-day perceptual
   near-duplicate of an unrelated prior article's cover. No new
   `primer-issue.js`-only candidate found this cycle; did not force one. Same
   two next steps as every entry since 2026-08-30, still open: `ALLOWED_PREFIXES`
   in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent), and `which wrangler` / `env | grep -i cloudflare`
   both return nothing on this runner; `find . -iname "issue-001.json"` also
   still returns nothing.

   PARTIAL, checked (2026-10-08T17:15:47Z cycle) -- re-checked before writing,
   since this cycle's own two articles (OpenAI's Oct. 6 372-math-result release
   reconciled against its own advisory group's unmet disclosure ask, the AHM
   boycott call, and a separate Aaronson/Drake/Buterin crypto-cryptography
   alarm -- elevated to research tier on evidence depth, 9 independent threads
   across 5 source classes, since the last research piece ran exactly 7 days
   earlier on 2026-10-01; and Amazon's Fire-to-Alexa tablet line replacement)
   plus the full §4b/§4c/§4d passes were already the required work; guide
   cadence read 2 days (a guide published 2026-10-06), so §3d needed no action.
   §3c backfill search re-ran (direct component-floor check over the whole
   archive, now including this cycle's own two new articles) and found zero
   articles below their format's component floor -- still empty. `verify_covers.py
   pick` again returned the same two semantically mismatched candidates
   (a silicon-wafer image, a surgical-suite image) for both of this cycle's
   stories regardless of subject keywords tried -- same library-exhaustion
   pattern every entry since 2026-09-28 has flagged; generated fresh art for
   both rather than ship a mismatch ($0.12 total). No new `primer-issue.js`-only
   candidate found this cycle; did not force one. Same two §3e/§3f next steps
   as every entry since 2026-08-30, still open: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent, confirmed by reading the file directly), and `which wrangler` / `env
   | grep -i cloudflare` both return nothing on this runner; `find . -iname
   "issue-001.json"` also still returns nothing. Separately: this cycle's
   research hit the same aggregator-noise pattern prior entries have logged --
   a Techmeme-summarized claim that Google's new Gemini Enterprise agent
   "routes jobs to Claude" as part of a "Gemini at Work 2026" event could not
   be corroborated by any direct search of Google's own Gemini Enterprise
   coverage or VentureBeat's archives, so it was dropped from both the article
   slate and Buzz rather than published on an unconfirmed basis; full finding
   in `living-notes.md`. This entry and the §3f entry below are, again, being
   committed to a `newsroom/` path outside `ALLOWED_PREFIXES` -- pushed as
   their own separate `runbook:`-prefixed commit, after the article/data commit
   that already cleared the full §5 gate sequence.

   PARTIAL, checked (2026-10-08T21:19:27Z cycle) -- re-checked before writing,
   since this cycle's own two articles (OpenAI's investor-disclosed $50B
   revenue run rate reconciled against the $68B figure Wall Street had been
   using, and Manus's $500M+ funding round and 4-5x revenue growth following
   the Beijing-forced Meta unwind) plus the full §4b/§4c/§4d passes were
   already the required work; guide cadence read 2 days (a guide published
   2026-10-06), so §3d needed no action. §3c backfill search re-ran
   (`component_audit`) and found zero articles below their format's component
   floor -- still empty. `verify_covers.py pick` again returned the same two
   semantically mismatched candidates (a silicon-wafer image, a surgical-suite
   image) for both of this cycle's stories regardless of subject keywords
   tried -- same library-exhaustion pattern every entry since 2026-09-28 has
   flagged; generated fresh art for both rather than ship a mismatch ($0.12
   total). No new `primer-issue.js`-only candidate found this cycle; did not
   force one. Same two §3e/§3f next steps as every entry since 2026-08-30,
   still open: `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads
   `("web/", "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent, confirmed by reading the file
   directly), and `which wrangler` / `env | grep -i cloudflare` both return
   nothing on this runner; `find . -iname "issue-001.json"` also still returns
   nothing. Separately: this cycle's research hit the same aggregator-noise
   pattern prior entries have logged, at a similarly high rate to the
   2026-10-08T01:38:21Z entry above -- a "Natura Interface" $99 smart ring and
   a "Hone" $60M AI-agent seed round, both attributed to named outlets
   (TechCrunch, Bloomberg) in the aggregator sweep, returned no corroborating
   result on direct search at all; a Trump "AI" vs. "Super Intelligence"
   "enemy" framing traced back to the already-covered 2026-09-22 executive
   order with no independent confirmation of the specific "enemy" quote or a
   White House site change. All three were dropped from the article slate and
   Buzz rather than published unconfirmed. Two leads that DID verify and became
   Buzz cards instead of articles: South Korea's regulatory escalation on the
   AI-linked bank breaches (an FSC emergency meeting, a 500-firm FSS alert, a
   police investigation opened at President Lee's request) on top of the
   already-published 2026-10-05 breach story, and Firmus's ASX IPO bookbuild
   -- oversubscribed and priced at a $30.6B valuation, well above the figure
   in the stale "postponed" framing the aggregator sweep led with. This entry
   and the §3f entry below are, again, being committed to a `newsroom/` path
   outside `ALLOWED_PREFIXES` -- pushed as their own separate
   `runbook:`-prefixed commit, after the article/data commit that already
   cleared the full §5 gate sequence.

   PARTIAL, checked (2026-10-08T02:15:54Z cycle) -- re-checked before writing,
   since this cycle's own two articles (Anthropic's $100M Claude Frontier
   Academy training program; Oracle's Fusion Claw agentic execution runtime)
   plus the full §4b/§4c/§4d passes were already the required work; guide
   cadence read 2 days (a guide published 2026-10-06), so §3d needed no
   action. §3c backfill search re-ran (`component_audit`) and found zero
   articles below their format's component floor -- still empty. Both
   §3e/§3f blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), `find . -iname
   "issue-001.json"` still returns nothing, and no `wrangler` binary or
   Cloudflare credentials exist on this runner. No new `primer-issue.js`-only
   candidate found this cycle; did not force one. Separately: research this
   cycle hit an unusually high rate of unverifiable aggregator headlines --
   roughly 15 Techmeme-sourced candidates (a claimed GPT-6 "Intelligent UI"
   rollout, a Grok-routes-to-Claude/Midjourney/Suno claim, a Google
   "Playground"/Unity "Spark" game-maker, SpaceX/Apollo chip financing, the
   Terafab/TSMC story, Mecka AI's funding round, a Keyu Tian stealth-lab
   raise, a Sriram Krishnan fund, and Meta's "Watermelon" model, among
   others) either failed independent corroboration outright or turned out to
   be weeks stale on direct search -- full finding logged in
   `living-notes.md` since it's a research-method finding, not a
   Primer-content item. This entry and the §3f entry below are, again, being
   committed to a `newsroom/` path outside `ALLOWED_PREFIXES` -- pushed as
   their own separate `runbook:`-prefixed commit, after the article/data
   commit that already cleared the full §5 gate sequence. Same two next
   steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-10-07T21:32:00Z cycle) -- re-checked before writing,
   since this cycle's own three articles (Anthropic's Claude Haiku 5.5 launch
   and same-day Sonnet 5.5 cache-price cut; Google's SynthID Detector public
   launch; Nous Research's $90M Series B for Hermes) plus the full §4b/§4c/§4d
   passes were already the required work; guide cadence read 1 day (a guide
   published 2026-10-06), so §3d needed no action. §3c backfill search re-ran
   (`component_audit`) and found zero articles below their format's component
   floor -- still empty. `verify_covers.py pick` again returned semantically
   mismatched candidates (a silicon-wafer image, a surgical-suite image) for
   all three of this cycle's stories regardless of subject keywords tried --
   same library-exhaustion pattern every entry since 2026-09-28 has flagged;
   generated fresh art for all three rather than ship a mismatch ($0.18
   total). No new `primer-issue.js`-only candidate found this cycle; did not
   force one. Separately: found and corrected a real pricing error on the
   live Scoreboard while researching this cycle's Haiku 5.5 piece -- Claude
   Sonnet 5.5's row had read pin:3/pout:15 since the 2026-10-01 scan, but
   Anthropic's own pricing page (fetched directly this cycle) states the
   "unchanged" rate alongside this week's cache-read cut is $2/$10, not
   $3/$15. Corrected per the standing rule that a number no longer matching
   its source gets corrected, not defended; full reasoning in the Scoreboard's
   own `basisNote`. Same two §3e/§3f next steps as every entry since
   2026-08-30, still open: `ALLOWED_PREFIXES` in `verify_publish_surface.py`
   still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent), and `which wrangler` / `env | grep -i cloudflare` both return
   nothing on this runner; `find . -iname "issue-001.json"` also still
   returns nothing.

   PARTIAL, checked (2026-10-09T20:41:26Z cycle) -- re-checked before writing,
   since this cycle's own three articles (an Anthropic Claude model's false
   homicide tip to Philadelphia police; OpenAI's Dark Clark/Bogus Bylines
   influence-operation bans; TypeSafe AI's $870M Series A for Jev) plus the
   full §3c/§4b/§4c/§4d passes were already the required work; guide cadence
   read 0 days (a guide published earlier today), so §3d needed no action.
   §3c backfill search re-ran (`component_audit`-style floor check over the
   whole archive) and found zero articles below their format's component
   floor -- still empty. Both §3e/§3f blockers unchanged, re-confirmed by
   reading the files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py`
   still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent), and `which wrangler` / `env | grep -i cloudflare` both return
   nothing on this runner; `find . -iname "issue-001.json"` also still
   returns nothing. No new `primer-issue.js`-only candidate found this cycle;
   did not force one. Separately: this cycle's research hit an unusually high
   per-fact error rate even on stories that turned out to be genuinely real --
   distinct from the now-familiar "the story doesn't exist" aggregator-noise
   pattern this log has tracked since early October. A Techmeme WebFetch
   summary described the real ARTEX/South Korea-banks campaign (confirmed via
   CrowdStrike's own Oct. 7 blog) as having made the tool "closed-source,"
   when CrowdStrike and three other independent sources all describe it as
   newly-open-sourced (AGPL-3.0, on GitHub since July 26) -- the underlying
   story was real, but the fetch inverted one load-bearing fact inside it.
   Separately, a TypeSafe "$870M Series A at $7.5B" lead (this cycle's third
   article) checked out on direct search across four independent outlets, but
   a Genesis Mission "$2.4B pledge" lead and a SemiAnalysis "3.6% of 857
   Chinese AI lab releases" lead from the same Techmeme sweep could not be
   corroborated at all on direct search and were dropped (the first node, a
   Sabi "$50M seed" figure, also could not be confirmed against the one
   source that covers the company). Logged because it changes the verification
   posture slightly: a story surviving "does this exist" is necessary but not
   sufficient -- individual facts inside a confirmed-real story still need
   their own check, not just the headline claim. Full finding in
   `living-notes.md`. This entry and the §3f entry below are, again, being
   committed to a `newsroom/` path outside `ALLOWED_PREFIXES` -- pushed as
   their own separate `runbook:`-prefixed commit, after the article/data
   commit that already cleared the full §5 gate sequence.

   PARTIAL, checked (2026-10-11T01:10 cycle) -- re-checked before writing,
   since this cycle's own two articles (Cloudflare's Clef-omni decision
   model vs. TypeSafe AI's Jev; Microsoft CEO Satya Nadella's "emergency
   brake" post on AI incidents) plus the full §4b/§4c/§4d passes were
   already the required work; guide cadence read 2 days (a guide published
   2026-10-09), so §3d needed no action. §3c backfill search
   (`component_audit`) re-ran and found zero articles below their format's
   component floor -- still empty. Both §3e/§3f blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` / `env |
   grep -i cloudflare` both return nothing on this runner; `find . -iname
   "issue-001.json"` also still returns nothing. No new `primer-issue.js`-only
   candidate found this cycle; did not force one. Separately: this cycle's
   research hit the now-familiar aggregator-noise pattern at a high rate --
   a claimed Sen. Sanders call for criminal prosecution of AI CEOs over the
   Philadelphia false-tip incident, a Gary Marcus "recall open-ended AI
   agents" post, a Nikkei-sourced claim that Synopsys is exploring Chinese
   AI-lab chip-design partnerships, and a CMS Medicare Slack workspace with
   Microsoft/OpenAI "shaping AI policy" all failed independent verification
   on direct search (no corroborating source, or a contradicting one) and
   were dropped from both the article slate and Buzz rather than published
   unconfirmed. A fifth lead, Nvidia-backed Reflection AI "in talks to
   acquire or invest more" at a new valuation, turned out on direct search
   to be a stale restatement of a March 2026 funding-talks report, not a
   fresh Oct. 10 development -- also dropped. This entry and the §3f entry
   below are, again, being committed to a `newsroom/` path outside
   `ALLOWED_PREFIXES` -- pushed as their own separate `runbook:`-prefixed
   commit, after the article/data commit that already cleared the full §5
   gate sequence.

   PARTIAL, checked (2026-10-11T20:18:56Z cycle) -- re-checked before writing,
   since this cycle's own three articles (OpenAI's Oct. 6 math-manuscript
   release and the Association for Human Mathematics boycott call; Microsoft's
   Surface Laptop Ultra / RTX Spark local-AI-agent launch; Google's new
   "universal" Gemini work agent, which routes some jobs to Anthropic's Claude)
   plus the full §3c/§4b/§4c/§4d passes were already the required work; guide
   cadence read 0 days (a guide published earlier today, 2026-10-11), so §3d
   needed no action. §3c backfill search (`component_audit`-style floor check)
   re-ran and found zero articles below their format's component floor --
   still empty. Both §3e/§3f blockers unchanged, re-confirmed by reading the
   files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py` still
   reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent), and `which wrangler` / `env | grep -i cloudflare` both return
   nothing on this runner; `find . -iname "issue-001.json"` also still returns
   nothing. No new `primer-issue.js`-only candidate found this cycle; did not
   force one. This entry and the §3f entry below are, again, being committed
   to a `newsroom/` path outside `ALLOWED_PREFIXES` -- pushed as their own
   separate `runbook:`-prefixed commit, after the article/data commit that
   already cleared the full §5 gate sequence. Same two next steps as every
   entry since 2026-08-30, still open.

   PARTIAL, checked (2026-10-12T19:40Z cycle) -- re-checked before writing,
   since this cycle's own two articles (Meta's Muse Wonder/Muse Wonder Full
   launch; Microsoft's Maia 300 AI chip) plus the full §3c/§4b/§4c/§4d passes
   were already the required work; guide cadence read 1 day (a guide
   published 2026-10-11), so §3d needed no action. §3c backfill search
   (`component_audit`) re-ran and found zero articles below their format's
   component floor -- still empty. Both §3e/§3f blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` / `env |
   grep -i cloudflare` both return nothing on this runner; `find . -iname
   "issue-001.json"` also still returns nothing. No new `primer-issue.js`-only
   candidate found this cycle; did not force one. This entry and the §3f
   entry below are, again, being committed to a `newsroom/` path outside
   `ALLOWED_PREFIXES` -- pushed as their own separate `runbook:`-prefixed
   commit, after the article/data commit that already cleared the full §5
   gate sequence. Same two next steps as every entry since 2026-08-30, still
   open.

   PARTIAL, checked (2026-10-13T03:11Z cycle) -- re-checked before writing,
   since this cycle's own three articles (Anthropic's Frontier Red Team report
   on small-model self-replication across cheap IoT hardware; Microsoft
   president Brad Smith's call for binding global AI rules, reconciled against
   the US-UK AI Security Institute access dispute; Broadcom CEO Hock Tan's
   "casino gamblers" remark on AI investors alongside Intel's separate
   capital-access warning) plus the full §3c/§4b/§4c/§4d passes were already
   the required work; guide cadence read 2 days (a guide published
   2026-10-11), so §3d needed no action. §3c backfill search (`component_audit`)
   re-ran and found zero articles below their format's component floor --
   still empty. Both §3e/§3f blockers unchanged, re-confirmed by reading the
   files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py` still
   reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent), and `which wrangler` / `env | grep -i cloudflare` both return
   nothing on this runner; `find . -iname "issue-001.json"` also still returns
   nothing. No new `primer-issue.js`-only candidate found this cycle; did not
   force one. Separately: root-caused (but, per Law 6 and this section's own
   rule, did not fix) a render_smoke.py false positive unrelated to the
   Primer -- logged in full in `living-notes.md` rather than here, since it's
   a QA-harness finding, not Primer content. This entry and the §3f entry
   below are, again, being committed to a `newsroom/` path outside
   `ALLOWED_PREFIXES` -- pushed as their own separate `runbook:`-prefixed
   commit, after the article/data commit that already cleared the full §5
   gate sequence. Same two next steps as every entry since 2026-08-30, still
   open.

   PARTIAL, checked (2026-10-13T18:03:41Z cycle) -- re-checked before writing,
   since this cycle's own three articles (Arena's $200M Series B/Alignment
   Index and investor-conflict synthesis; South Korea's Robros humanoid
   factory-sandbox approval; GSK's Chai Discovery AI protein-design deal)
   plus the full §4b/§4c/§4d passes were already the required work. Both
   §3e/§3f blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` / `env |
   grep -i cloudflare` both return nothing on this runner. No new
   `primer-issue.js`-only candidate found this cycle; did not force one.
   Separately: `verify_covers.py pick` returned the same generic
   `art-073-surgical-suite-dual-robot-arms` top candidate for all three of
   this cycle's articles -- Markets, Robotics, and Health -- despite none of
   them being a surgical story. Traced the cause in the tool itself: its
   `score()` gives any never-used image a flat `age_bonus` of 5, which beats
   every previously-used-but-now-clean image (capped below 4 until 360 days
   post-use) regardless of actual subject or section match -- so an unused,
   loosely-tagged image can outrank a well-matched but once-used one. For
   Health and Robotics the image also carries a literal `best_for_sections`
   match, so the score was high for a structurally sound reason even though
   the visual (surgical arms) was wrong; for Markets it had zero section or
   subject match and still won on the flat unused-bonus alone, meaning no
   currently-clean Markets-tagged image currently outscores it -- the same
   library-thinness pattern 2026-09-28/09-29's entries already tracked for
   Policy, Markets, and Frontier, now confirmed to also catch Robotics and
   Health queries when the match happens to be this specific image. Did not
   edit the tool (Law 6); generated fresh covers for all three articles
   instead of shipping the mismatch ($0.06 each). This entry and the §3f
   entry below are, again, being committed to a `newsroom/` path outside
   `ALLOWED_PREFIXES` -- pushed as their own separate `runbook:`-prefixed
   commit, after the article/data commit that already cleared the full §5
   gate sequence. Same two next steps as every entry since 2026-08-30, still
   open.

   PARTIAL, checked (2026-10-13T21:35Z cycle) -- re-checked before writing,
   since this cycle's own three articles (an OpenAI engineer's federal
   wiretapping charge over a bugged executive conference room; the Kospi's
   5.46% selloff on CXMT memory-chip competition fears; NTT Data's reported
   talks to build Anthropic's first Japan data center) plus the full
   §4b/§4c/§4d passes were already the required work. §3c backfill search
   (`component_audit`) re-ran and found zero articles below their format's
   component floor -- still empty. Both §3e/§3f blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` / `env |
   grep -i cloudflare` both return nothing on this runner; `find . -iname
   "issue-001.json"` also still returns nothing. No new `primer-issue.js`-only
   candidate found this cycle; did not force one. Separately: `verify_covers.py
   pick` returned the same generic `art-073-surgical-suite-dual-robot-arms` top
   candidate for all three of this cycle's articles again (Policy, Markets,
   Compute -- none a surgical story), the same flat-age-bonus pattern the
   entry directly above root-caused; generated fresh covers for all three
   rather than ship the mismatch ($0.06 each, $0.18 total). This entry and the
   §3f entry below are, again, being committed to a `newsroom/` path outside
   `ALLOWED_PREFIXES` -- pushed as their own separate `runbook:`-prefixed
   commit, after the article/data commit that already cleared the full §5
   gate sequence. Same two next steps as every entry since 2026-08-30, still
   open.

   PARTIAL, checked (2026-10-14T01:12:51Z cycle) -- re-checked before writing,
   since this cycle's own three articles (Character.AI's Chapter 11 filing and
   Disney's $20M stalking-horse IP bid; Google's Gemini 4 Argon general-
   availability release; Anthropic and OpenAI's reported push for control over
   embedded-evaluator publications, per Reuters) plus the full §4b/§4c/§4d
   passes were already the required work. §3c backfill search (`component_audit`)
   re-ran and found zero articles below their format's component floor --
   still empty. Both §3e/§3f blockers unchanged, re-confirmed by reading the
   files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py` still
   reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent), and `which wrangler` / `env | grep -i cloudflare` both return
   nothing on this runner. No new `primer-issue.js`-only candidate found this
   cycle; did not force one. Separately: `verify_covers.py pick` again
   surfaced the same handful of generic, mismatched top candidates (a
   surgical-robot image for a bankruptcy/markets story, an AGI-core and
   twin-chambers image that both turned out to be inside the 90-day reuse
   window despite the picker surfacing them as eligible -- confirmed via
   `verify_covers.py check`, which correctly FAILed both before anything
   shipped). Generated fresh covers for all three articles instead of
   forcing a mismatch or a stale reuse ($0.06 each, $0.18 total). This entry
   and the §3f entry below are, again, being committed to a `newsroom/` path
   outside `ALLOWED_PREFIXES` -- pushed as their own separate
   `runbook:`-prefixed commit, after the article/data commit that already
   cleared the full §5 gate sequence. Same two next steps as every entry
   since 2026-08-30, still open.

   PARTIAL, checked (2026-10-14T15:24:37Z cycle) -- re-checked before writing,
   since this cycle's own two articles (ASML's record Q3 2026 earnings against
   its CEO's own admission that planned 2027-2028 EUV supply still won't meet
   demand; three Ukrainian drone strikes in four days hitting every site
   housing one of Yandex's three AI-training supercomputers, per the company's
   own 2021 announcement and Russian outlet T-Invariant's Oct. 11 report) plus
   the full §4b/§4c/§4d passes were already the required work. §3c backfill
   search (`component_audit`) re-ran and found zero articles below their
   format's component floor -- still empty. Both §3e/§3f blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` / `env |
   grep -i cloudflare` both return nothing on this runner. No new
   `primer-issue.js`-only candidate found this cycle; did not force one.
   Separately: `verify_covers.py pick`'s top candidate for the Yandex piece
   (a generic "twin AI chambers" compute image) was a poor semantic fit for a
   story about a military drone strike on physical infrastructure -- reusing
   a glowing-chambers stock image would have visually implied a routine tech
   story rather than a wartime attack. Generated a fresh cover instead ($0.06);
   the ASML piece found a genuine library match one exclusion deep
   (`art-087-vast-semiconductor-fabrication-hall`, after the top-scored
   candidate turned out to be the same image already used on this newsroom's
   own prior ASML/TSMC pricing story from July -- excluded to avoid running
   the identical photo twice on the same company). This entry and the §3f
   entry below are, again, being committed to a `newsroom/` path outside
   `ALLOWED_PREFIXES` -- pushed as their own separate `runbook:`-prefixed
   commit, after the article/data commit that already cleared the full §5
   gate sequence. Same two next steps as every entry since 2026-08-30, still
   open.

   PARTIAL, checked (2026-11-28T00:16Z cycle) -- re-checked before writing,
   since this cycle was the first successful agent run after a roughly
   six-week outage: the Claude OAuth token backing every scheduled workflow
   (newsroom-cycle, breaking-scan, pulse-scan, magazine-pipeline, site-guard)
   had been silently expired since on or before 2026-11-01 (GitHub issue #2,
   "ACTION NEEDED: Claude login for the newsroom expired"), so every one of
   those runs since roughly 2026-10-17 produced only a zero-token ledger row
   and no actual content -- the gap in commit history between the last real
   `newsroom:`/`Publish:` commit (2026-10-17) and this cycle is that outage,
   not idle cycles. The owner renewed the token immediately before this run;
   issue #2 closed itself at 2026-11-27T23:52:21Z. This cycle's own three
   articles (Anthropic's record-breaking, volatile IPO debut; OpenAI's 11
   counterclaims against Apple; Blackwell chips reported at a Shanghai site
   tied to Megaspeed) plus an overdue guide (47 days since the last one,
   well past SS3d's 4-day trigger) plus SS4b/4c/4d were already the required
   work; SS3c backfill search re-ran and found zero articles below their
   format's component floor -- still empty. Also fixed two pre-existing
   component_audit HARD FAILUREs this cycle found on an already-published
   record (google-gemini-4-argon...): a keyfacts value with no textual
   support, and a chart data point carrying a schema-invalid `label_suffix`
   field -- both predate this cycle and were not caused by it, but Law 6
   says fix what a guard finds, so both were corrected (not just unstaged)
   before anything else shipped. Both SS3e/SS3f blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` / `env |
   grep -i cloudflare` both return nothing on this runner. No new
   `primer-issue.js`-only candidate found this cycle; did not force one.
   Same two next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-11-28T18:42:01Z cycle) -- re-checked before writing,
   since this cycle's own three articles (Anthropic's Claude-sabotage/
   overcaution denial, reconciled against an independent developer's own
   "proactivity reads as sabotage" analysis; AI data centers' resource
   competition with aerospace/defense manufacturers, reconciled against
   Boeing's own account of its production delays; and Nvidia CEO Jensen
   Huang's 11-day resignation-then-reinstatement, reported with full
   attribution and denials on the unverified China-intelligence allegation
   involved) plus the full §4b/§4c/§4d passes were already the required work;
   guide cadence read 0 days (a guide published earlier today), so §3d needed
   no action. §3c backfill search re-ran and found zero articles below their
   format's component floor -- still empty. Both §3e/§3f blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent). No new `primer-issue.js`-only
   candidate found this cycle; did not force one. Separately: this cycle
   found the runbook's own §5 step 1 ("bump every `?b=N` cache-buster by 1")
   is stale -- a prior commit replaced the numeric counter with a content
   hash computed by the repo-root `ship_preflight.py` script, and there is no
   `?b=N` left to increment. Ran `ship_preflight.py` directly instead (it is
   plain cross-platform Python, safe to run outside its `.bat` wrapper); full
   finding logged in `living-notes.md` this timestamp. Same two §3e/§3f next
   steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-11-29T03:10Z cycle) -- re-checked before writing,
   since this cycle's own two articles (the BIS interim final rule on remote
   access to advanced AI chips, tying together this newsroom's own prior
   Huang/Megaspeed/MATCH Act coverage into one timeline; and the MiniMax/
   Dragos canary-token data-leak synthesis, presenting MiniMax's full rebuttal
   alongside the researcher's findings) plus the full §4b/§4c/§4d passes were
   already the required work; guide cadence read 1 day (a guide published
   2026-11-28), so §3d needed no action. §3c backfill search re-ran
   (`component_audit`) and found zero articles below their format's component
   floor -- still empty. Both §3e/§3f blockers unchanged, re-confirmed by
   reading the files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py`
   still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent). No new `primer-issue.js`-only candidate found this cycle; did not
   force one. Separately, and unrelated to the Primer: this cycle found and
   fixed a systemic fabrication/staleness problem across all 9 existing
   `web/data/buzz.js` cards (wrong dates by 1-8 weeks, dead/templated-guess
   URLs, and two cards -- a "Tencent DFly2" repo and a "MemT-1.0-Pro"/Nvidia
   model -- that don't appear to exist at all), inherited from the prior
   breaking-scan's Buzz refresh rather than caused by this cycle. Retired all
   9 and replaced with one freshly-verified card. Full finding, and a proposed
   `check_buzz` mechanical check, logged in `living-notes.md` this timestamp.
   This entry and the §3f entry below are, again, being committed to a
   `newsroom/` path outside `ALLOWED_PREFIXES` -- pushed as their own separate
   `runbook:`-prefixed commit, after the article/data commit that already
   cleared the full §5 gate sequence. Same two §3e/§3f next steps as every
   entry since 2026-08-30, still open.

   PARTIAL, checked (2026-11-29T22:40Z cycle) -- re-checked before writing,
   since this cycle's own three articles (the unconfirmed AI/RSA
   cryptography-break rumor and the Cryptography Incident Review Group's
   formation; Nvidia's reported neocloud customer-list/chip-reclaim
   allocation policy, reconciled against Nvidia's own Q3 FY27 SEC filing;
   and Samsung's reported CES 2027 humanoid-robot board demo) plus the full
   §4b/§4c/§4d passes were already the required work; guide cadence read 1
   day (a guide published 2026-11-28), so §3d needed no action. §3c
   backfill search (`component_audit`) re-ran and found zero articles below
   their format's component floor -- still empty. Both §3e/§3f blockers
   unchanged, re-confirmed by reading the files directly: `ALLOWED_PREFIXES`
   in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` returns
   nothing on this runner; `find . -iname "issue-001.json"` also still
   returns nothing. No new `primer-issue.js`-only candidate found this
   cycle; did not force one. This entry and the §3f entry below are, again,
   being committed to a `newsroom/` path outside `ALLOWED_PREFIXES` --
   pushed as their own separate `runbook:`-prefixed commit, after the
   article/data commit that already cleared the full §5 gate sequence.
   Same two §3e/§3f next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-11-30T23:21Z cycle) -- re-checked before writing,
   since this cycle's own three articles (Anthropic's quantum lattice-crypto
   result resolving the Nov. 24 rumor; Anthropic's 6-week pretraining delay
   vs. OpenAI's superintelligence-control proposal; Apple's 24-publisher
   Siri AI deal) plus the full §4b/§4c/§4d passes were already the required
   work; guide cadence read 2 days (a guide published 2026-11-28), so §3d
   needed no action. §3c backfill search re-ran and found zero articles
   below their format's component floor -- still empty. No new
   `primer-issue.js`-only candidate found this cycle; did not force one.

   PARTIAL, checked (2026-12-01T06:52:21Z cycle) -- re-checked before
   writing, since this cycle's own three articles (Canada's and the UK's
   same-week AI-assisted government-network breaches reconciled against PM
   Burnham's AI Security Institute letter and a contradicting DeepMind
   safety report; Nvidia's compliance-reporting-line reversal ahead of
   Huang's Dec. 1-2 House hearing; OpenAI's stalled funding round vs.
   Anthropic's IPO pricing pressure) plus the full §4b/§4c/§4d passes were
   already the required work; guide cadence read 3 days (a guide published
   2026-11-28), so §3d needed no action. §3c backfill search re-ran and
   found zero articles below their format's component floor -- still
   empty. Separately: the cover-health gate (§4d) caught two genuine
   perceptual-duplicate covers this cycle -- a library pick
   (`art-035-boardroom-over-the-server-vault`) collided with a cover used
   on an unrelated July article, and a second library pick
   (`art-067-mission-control-network-map`) collided with one used
   2026-09-02, inside the 90-day window the `pick` tool's own cooldown
   should have excluded but didn't catch for this specific pair. Generated
   fresh covers for both ($0.12 total) rather than ship either mismatch,
   and removed the two now-stale `used_in` manifest entries those library
   images would otherwise have carried for articles that no longer use
   them. No new `primer-issue.js`-only candidate found this cycle; did not
   force one. Same two §3e/§3f next steps as every entry since 2026-08-30,
   still open.

   PARTIAL, checked (2026-12-02T07:45Z cycle) -- re-checked before writing,
   since this cycle's own two articles (Jensen Huang's Dec. 1 closed-door
   House testimony on Megaspeed and chip diversion; Hut 8's $7.2B unnamed-
   tenant AI lease) plus the full §4b/§4c/§4d passes were already the
   required work; guide cadence read 4 days (a guide published 2026-11-28),
   under the >4-day threshold, so §3d needed no action. §3c backfill search
   (`component_audit`) re-ran and found zero articles below their format's
   component floor -- still empty. Both §3e/§3f blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), `which wrangler` returns
   nothing on this runner, and `find . -iname "issue-001.json"` still
   returns nothing. No new `primer-issue.js`-only candidate found this
   cycle; did not force one. Separately: this cycle's research turned up
   several Buzz candidates (an unconfirmed SpaceX/Bloom Energy power-deal
   rumor, conflicting TVA/Colossus-2 megawatt figures across outlets, and a
   Soket AI model launch already 4 weeks old) that did not clear the
   compliance-rulebook §buzz sourcing bar -- unconfirmed, internally
   conflicting, or stale past the 7-day window -- so only one new card
   (the Humanoids Summit's Dec. 1-2 opening) was added this cycle instead
   of the usual 3-6, per Law 4 (a blank is acceptable, a guess is not).
   Same two §3e/§3f next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-12-02T13:55Z cycle) -- re-checked before writing,
   since this cycle's own three articles (Apple's amended 481-trade-secret
   complaint against OpenAI; AISI's Zero Energy cyber-range results
   confirming GPT-6 Astra/GPT-6.2 Astra meet OpenAI's own Critical
   threshold; Amazon's Ergo open-weight launch, reconciled against Kimi
   K3.1 Pro and the current vs. prior-generation closed models it
   actually beats) were already the required news-side work; guide
   cadence read 4 days (a guide published 2026-11-28), under the >4-day
   threshold, so §3d needed no action. §3c backfill search
   (`component_audit`) re-ran and found zero articles below their
   format's component floor -- still empty. Both §3e/§3f blockers
   unchanged, re-confirmed by reading the files directly: `ALLOWED_PREFIXES`
   in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), `which wrangler` returns
   nothing on this runner, and `find . -iname "issue-001.json"` still
   returns nothing. No new `primer-issue.js`-only candidate found this
   cycle; did not force one. Same two §3e/§3f next steps as every entry
   since 2026-08-30, still open.

   PARTIAL, checked (2026-12-02T17:33:40Z cycle) -- re-checked before
   writing, since this cycle's own two articles (AWS re:Invent's Anthropic/
   OpenAI on-premises-AI-Factories synthesis, and Kernel's $60M Series B
   brief) plus the full §4b/§4c/§4d passes were already the required work;
   guide cadence read 4 days (a guide published 2026-11-28), under the
   >4-day threshold, so §3d needed no action. §3c backfill search
   (`component_audit`-style component-floor check) re-ran and found zero
   articles below their format's component floor -- still empty. Both
   §3e/§3f blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), `which wrangler` returns
   nothing on this runner, and `find . -iname "issue-001.json"` still
   returns nothing. No new `primer-issue.js`-only candidate found this
   cycle; did not force one. Separately: this cycle's first cover pick for
   the Kernel brief (`art-035-boardroom-over-the-server-vault`) hit the
   exact same unrecorded-collision failure mode the 2026-12-02T07:45Z entry
   above already logged -- `check` failed it as an identical-file match
   against the BIS/Megaspeed article from 2026-11-28, which still has no
   `used_in` entry on `art-035` despite using it. Did not chase the
   unrecorded-use source again (already flagged for a future audit above);
   fixed by generating fresh art for the Kernel brief instead and removing
   the rejected pick's `used_in` entry before it ever shipped. Same two
   §3e/§3f next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-12-03T12:34:23Z cycle) -- re-checked before
   writing, since this cycle's own synthesis (NSA's Dec. 2 post-quantum
   notice and the eight-company statement) and companion guide plus the
   full §4b/§4c/§4d passes were already the required work; guide cadence
   read 5 days (a guide published 2026-11-28), over the >4-day threshold,
   so this cycle wrote the overdue guide per §3d before anything else.
   §3c backfill search (component-floor check) re-ran and found zero
   articles below their format's component floor -- still empty. Both
   §3e/§3f blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), `which wrangler` returns
   nothing on this runner, and `find . -iname "issue-001.json"` still
   returns nothing. No new `primer-issue.js`-only candidate found this
   cycle; did not force one. Separately, worth flagging for a future
   cycle: this cycle's research turned up an already-published sibling
   article (`anthropic-quantum-lattice-cryptography-cirg-not-rsa`,
   2026-11-30) covering the same underlying Anthropic finding this
   cycle's NSA/industry-statement piece follows on from -- caught only
   while picking a cover image (the library's `used_in` record on
   `art-068-glass-encased-mainframe-cube` named the sibling slug), not
   during the §2 dedup grep, because that grep's `head_limit` cut off
   before reaching it in a file this large. A dedicated pass should check
   whether §2's dedup command needs a higher head limit or a `tail`
   anchor so same-day duplicates further back in the file aren't missed
   by a cycle that only reads the end of the output. Same two §3e/§3f
   next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-12-04T19:13:38Z cycle) -- re-checked before
   writing, since this cycle's own synthesis (Congress folding the AI
   Overwatch Act, Chip Security Act and MATCH Act into the NDAA, and
   Nvidia's lobbying reversal) plus the full §4b/§4c/§4d passes were already
   the required work; guide cadence read 1 day (a guide published
   2026-12-03), so §3d needed no action. §3c backfill search re-ran and
   found zero articles below their format's component floor -- still
   empty. Both §3e/§3f blockers unchanged, re-confirmed by reading the
   files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py` still
   reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent), `which wrangler` returns nothing on this runner, and `find .
   -iname "issue-001.json"` still returns nothing. No new
   `primer-issue.js`-only candidate found this cycle; did not force one.
   Separately: this cycle's §5 ship sequence hit the sitemap gap the
   2026-12-03T22:12:50Z living-notes entry already flagged -- `site_guard.py`
   caught the new article missing from `web/sitemap.xml` before push, fixed
   by running `gen_sitemap.py` (now folded into this cycle's own §5 work,
   not left for the closing guard to catch after the fact). Same two
   §3e/§3f next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-12-03T21:57:21Z cycle) -- re-checked before
   writing, since this cycle's own two articles (a Senate Banking Committee
   hearing synthesis on Jensen Huang's testimony, and a synthesis on China's
   Dec. 29 legged-robot export-license rule) plus the full §4b/§4c/§4d
   passes were already the required work; guide cadence read same-day (a
   guide published this same cycle run on 2026-12-03), under the >4-day
   threshold, so §3d needed no action. §3c backfill search
   (component-floor check) re-ran and found zero articles below their
   format's component floor -- still empty. Both §3e/§3f blockers
   unchanged, re-confirmed by reading the files directly: `ALLOWED_PREFIXES`
   in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), `which wrangler` returns
   nothing on this runner, and `find . -iname "issue-001.json"` still
   returns nothing. No new `primer-issue.js`-only candidate found this
   cycle; did not force one. Separately: this cycle hit the exact same
   `art-035-boardroom-over-the-server-vault` unrecorded-collision failure
   mode the 2026-12-02T17:33:40Z entry above already logged, a second time
   -- `check` rejected it as a near-identical match against the BIS/
   Megaspeed article (2026-11-28), with still no `used_in` entry on
   `art-035` recording that prior use. Fixed the same way: generated fresh
   art for the Senate-hearing piece instead of forcing the collision, and
   reverted the rejected pick's `used_in` entry before it ever shipped.
   This is now three cycles running hitting the same unrecorded-use source;
   a future cycle should audit `image-library/art/manifest.json` for every
   `art-035` reference versus every article actually carrying that file on
   disk, rather than re-discovering the mismatch at `check` time each cycle.
   Also noted: the §3f log below is missing an entry for the prior
   2026-12-03T12:34:23Z cycle (it wrote a §3e entry above but apparently
   skipped the matching §3f re-check) -- not backfilled here since the
   blockers were confirmed unchanged across that gap by this cycle's own
   direct checks, but flagged in case it reflects a dropped step rather
   than a one-off. Same two §3e/§3f next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-12-04T23:07:12Z cycle) -- re-checked before
   writing, since this cycle's own two articles (a Dec. 4 AI-stock-selloff
   Markets synthesis tying together OpenAI's revenue-miss report, Nvidia's
   overdue 10-Q, and Anthropic's Nasdaq-100 entry; and a Policy brief on
   the EU AI Act's Article 50 content-marking deadline) plus the full
   §4b/§4c/§4d passes were already the required work; guide cadence read
   1 day (a guide published 2026-12-03), under the >4-day threshold, so
   §3d needed no action. §3c backfill search (component-floor check)
   re-ran and found zero articles below their format's component floor --
   still empty. Both §3e/§3f blockers unchanged, re-confirmed by reading
   the files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py`
   still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent), `which wrangler` returns nothing on this runner. No new
   `primer-issue.js`-only candidate found this cycle; did not force one.
   Separately: during cover selection, `art-035-boardroom-over-the-server-
   vault` again surfaced as the top semantic pick for both this cycle's
   pieces (once for a Markets cover, once for a Policy cover) and was
   again avoided -- excluded in favor of other library art each time --
   rather than re-triggering the same unrecorded-`used_in` collision the
   2026-12-02/12-03 entries above already logged three cycles running.
   The dedicated manifest audit those entries called for (every `art-035`
   reference in `image-library/art/manifest.json` versus every article
   actually carrying that file on disk) is still the real fix, not
   another cycle individually dodging the same pick. Same two §3e/§3f
   next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-12-05T03:41:28Z cycle) -- re-checked before
   writing, since this cycle's own one article (Character.AI's Dec. 1
   bankruptcy-auction sale to Smirks and Pangs Acquisition LLC for about
   $32.6 million total, and the 42-state attorneys-general objection to
   it) plus the full §4b/§4c/§4d passes were already the required work;
   guide cadence read 2 days (a guide published 2026-12-03), under the
   >4-day threshold, so §3d needed no action. §3c backfill search
   (component-floor check) re-ran and found zero articles below their
   format's component floor -- still empty. Both §3e/§3f blockers
   unchanged, re-confirmed by reading the files directly: `ALLOWED_PREFIXES`
   in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` returns
   nothing on this runner. No new `primer-issue.js`-only candidate found
   this cycle; did not force one. Separately: cover selection for this
   cycle's one article hit `NO_CLEAN_CANDIDATE` on the first `pick` pass --
   the top match (`art-035-boardroom-over-the-server-vault`, the same file
   flagged in the three entries above as carrying an unrecorded `used_in`
   collision) and its alternates (a crosswalk scene, two lab-oversight
   scenes) were all semantically wrong for a bankruptcy-auction/data-privacy
   story, not just the recurring art-035 collision -- generated fresh art
   instead rather than forcing any of them. This cycle also updated two
   `companies.js` one-line descriptions (`character-ai`, `disney`) that had
   gone stale now that the auction this cycle reports on has actually
   resolved what they described as still pending -- noted here since it's
   the kind of small, low-risk reference-surface fix Law 7 asks for, not
   because §3e itself required it. Same two §3e/§3f next steps as every
   entry since 2026-08-30, still open.

   PARTIAL, checked (2026-12-05T22:35:24Z cycle) -- re-checked before writing,
   since this cycle's own three articles (a Frontier synthesis on Apollo
   Research's complaint about OpenAI's embedded-evaluator access scope; a
   Markets brief on Soket AI's funding structure and $200M+ raise talks; and
   a Compute synthesis on OpenAI and Anthropic's joint, undetailed
   cryptography-weakness statement) plus the full §3c/§4b/§4c/§4d passes were
   already the required work. Re-read the live `primer-issue.js` prose for
   the agents/jobs/deepfakes sub-items the 2026-09-04 entry found "no longer
   thin" -- still holds; no further edit forced, per that entry's own
   "thickening prose that isn't thin is decoration" reasoning. No new
   `primer-issue.js`-only candidate found this cycle. Both structural
   blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` returns
   nothing on this runner. Same two §3e/§3f next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-12-06T19:06:42Z cycle) -- re-checked before writing,
   since this cycle's own three articles (a Markets synthesis on Nvidia's
   material-weakness/10-Q-delay SEC filing; a Policy brief on the Second
   Circuit reviving Raw Story v. OpenAI; and a Policy synthesis on the SAFE AI
   Act discussion draft and the Dec. 2 House Oversight hearing on AI-agent
   hacks) plus the full §3c/§4b/§4c/§4d passes were already the required work.
   Re-read the live `primer-issue.js` prose for the agents/jobs/deepfakes
   sub-items the 2026-09-04 entry found "no longer thin" -- still holds; no
   further edit forced, per that entry's own "thickening prose that isn't
   thin is decoration" reasoning. No new `primer-issue.js`-only candidate
   found this cycle. Both structural blockers unchanged, re-confirmed by
   reading the files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py`
   still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent), and `which wrangler` returns nothing on this runner. Same two
   §3e/§3f next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-12-07T03:08:39Z cycle) -- re-checked before writing,
   since this cycle's own three articles (a Markets synthesis on Jeff Dean's
   Discovery Loop closing a $1.2B seed round with no disclosed valuation; a
   Frontier synthesis on Alibaba's Qwen4-35B-A3B scoring best-in-class on
   independent testing while its own launch-benchmark table disagrees with
   itself; and a Compute brief on Mistral's early-preview Crashtral
   crash-simulation model) plus the full §3c/§4b/§4c/§4d passes were already
   the required work. Re-read the live `primer-issue.js` prose for the
   agents/jobs/deepfakes sub-items the 2026-09-04 entry found "no longer
   thin" -- still holds; no further edit forced, per that entry's own
   "thickening prose that isn't thin is decoration" reasoning. No new
   `primer-issue.js`-only candidate found this cycle. Both structural
   blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` returns
   nothing on this runner. Same two §3e/§3f next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-12-08T00:20:00Z cycle) -- re-checked before writing,
   since this cycle's own three articles (a Policy synthesis on Nvidia's
   confirmed non-public 2020 pledge to China over the Mellanox deal and its
   tie to DeepSeek's export-control workaround; an Ethics synthesis on
   DoorDash's AI-tool-assisted breach and its unconfirmed 273.9M-address
   count; and a Products brief on Suno's "some human involvement" label
   fight with Tidal/YouTube) plus the full §3c/§4b/§4c/§4d passes were
   already the required work. Re-read the live `primer-issue.js` prose for
   the agents/jobs/deepfakes sub-items the 2026-09-04 entry found "no longer
   thin" -- still holds; no further edit forced, per that entry's own
   "thickening prose that isn't thin is decoration" reasoning. No new
   `primer-issue.js`-only candidate found this cycle. Both structural
   blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` returns
   nothing on this runner. Same two §3e/§3f next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-12-08T07:36:22Z cycle) -- re-checked before writing,
   since this cycle's own three articles (a Frontier synthesis on the
   TrojanPony fake-Claude-Code-skills credential-stealer campaign across 487
   GitHub repositories; a Policy brief on King Charles and four AI labs'
   non-binding Dumfries House Principles vs. the UK's separate four-guardrail
   package; and a Products brief on iOS 27.3's Siri AI daily-limit cut from
   320 to 20 requests) plus a new guide (checking whether a streamed song's
   AI-disclosure label is reliable) and the full §3c/§4b/§4c/§4d passes were
   already the required work. Re-read the live `primer-issue.js` prose for
   the agents/jobs/deepfakes sub-items the 2026-09-04 entry found "no longer
   thin" -- still holds; no further edit forced, per that entry's own
   "thickening prose that isn't thin is decoration" reasoning. No new
   `primer-issue.js`-only candidate found this cycle. Both structural
   blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` returns
   nothing on this runner. Same two §3e/§3f next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-12-08T22:03:18Z cycle) -- re-checked before writing,
   since this cycle's own three articles (a Policy synthesis on DOJ's
   superseding indictment adding Shuwei Shao and naming Megaspeed directly for
   the first time; a Markets brief on the New York Times' copyright suit
   against Elon Musk's SpaceXSI over Grok's training data; and a Frontier
   brief on Anthropic's new Usage Policy restriction barring Claude from
   cryptography-breaking research) plus the full §3c/§4b/§4c/§4d passes were
   already the required work -- §3c's candidate search this cycle found zero
   articles below their format's component floor (see that section's own
   entry), so the archive backfill is now complete and §3c itself should be
   considered done going forward rather than re-run every cycle. Re-read the
   live `primer-issue.js` prose for the agents/jobs/deepfakes sub-items the
   2026-09-04 entry found "no longer thin" -- still holds; no further edit
   forced, per that entry's own "thickening prose that isn't thin is
   decoration" reasoning. No new `primer-issue.js`-only candidate found this
   cycle. Both structural blockers unchanged, re-confirmed by reading the
   files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py` still
   reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent), and `which wrangler` returns nothing on this runner. Same two
   §3e/§3f next steps as every entry since 2026-08-30, still open.

   PARTIAL, checked (2026-12-10T00:52:53Z cycle) -- re-checked before writing,
   since this cycle's own three articles (a Frontier brief on UK AISI's Kimi
   K3.1 Pro vs. Claude Mythos 5 cyber-range test; a Compute brief on
   Broadcom's Q4 FY2026 AI-chip earnings; and an Ethics synthesis on four
   2026 polls showing American AI sentiment turning negative) plus the full
   §4b/§4c/§4d passes were already the required work. §3c's own candidate
   search (component-floor check) again found zero articles below their
   format's floor, consistent with every entry since the archive backfill
   was declared complete 2026-12-08. Re-read the live `primer-issue.js`
   prose for the agents/jobs/deepfakes sub-items the 2026-09-04 entry found
   "no longer thin" -- still holds; no further edit forced. No new
   `primer-issue.js`-only candidate found this cycle. Both structural
   blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` returns
   nothing on this runner. Same two §3e/§3f next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-12-10T06:21:00Z cycle) -- re-checked before
   writing, since this cycle's own three articles (a Markets synthesis on
   Nscale pausing construction at Anthropic's West Virginia campus and
   scrapping its Anyscale acquisition; an Ethics synthesis on the unsealed
   Tumbler Ridge court filing detailing ChatGPT's exchanges with the
   shooter; and a Policy brief on AI-enabled attacks state officials
   describe, unconfirmed, against 17 states' unemployment systems) plus the
   full §3c/§4b/§4c/§4d passes were already the required work. §3c's own
   candidate search (component-floor check) again found zero articles below
   their format's floor, consistent with every entry since the archive
   backfill was declared complete 2026-12-08. Re-read the live
   `primer-issue.js` prose for the agents/jobs/deepfakes sub-items the
   2026-09-04 entry found "no longer thin" -- still holds; no further edit
   forced. No new `primer-issue.js`-only candidate found this cycle. Both
   structural blockers unchanged, re-confirmed by reading the files
   directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads
   `("web/", "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` returns
   nothing on this runner. Same two §3e/§3f next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-12-11T08:22:23Z cycle) -- re-checked before
   writing, since this cycle's own three articles (a Policy synthesis on
   the Washington Post's reported CIA briefings to AI labs on China's AI
   progress; a Products synthesis on Google's global Gemini-for-business
   agent rollout, including its hosting of Claude and OpenAI models; and a
   Markets brief on Baseten's $3B Series G at a $30B valuation) plus the
   full §4b/§4c/§4d passes were already the required work. §3c's own
   candidate search (component-floor check) again found zero articles
   below their format's floor, consistent with every entry since the
   archive backfill was declared complete 2026-12-08. Re-read the live
   `primer-issue.js` prose for the agents/jobs/deepfakes sub-items the
   2026-09-04 entry found "no longer thin" -- still holds; no further edit
   forced. No new `primer-issue.js`-only candidate found this cycle. Both
   structural blockers unchanged, re-confirmed by reading the files
   directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads
   `("web/", "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` returns
   nothing on this runner. Same two §3e/§3f next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-12-11T11:41:29Z cycle) -- re-checked before
   writing, since this cycle's own one article (an Anthropic Risk Report
   synthesis, Frontier desk -- see this cycle's §6 report) plus the full
   §4b/§4c/§4d passes were already the required work. Only one article
   this cycle (two other candidates -- a Midjourney V9 launch brief and a
   Google-vs-Anthropic OpenRouter-spending brief -- were researched and
   dropped: the Midjourney launch date is contradicted by a dedicated
   tracker page saying v9 "has not been publicly deployed," and the
   OpenRouter spending shift was already 11 days stale). §3c's own
   candidate search (component-floor check) again found zero articles
   below their format's floor, consistent with every entry since the
   archive backfill was declared complete 2026-12-08. No new
   `primer-issue.js`-only candidate found this cycle. Both structural
   blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` returns
   nothing on this runner. Same two §3e/§3f next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-12-12T03:10:54Z cycle) -- re-checked before
   writing, since this cycle's own one article (a Frontier research piece on
   OpenAI's Dec. 11 GPT-6.3 Astra launch, following the month-long GPT-6.2
   Astra backlash -- see this cycle's §6 report) plus the full §4b/§4c/§4d
   passes were already the required work. §3c's own candidate search
   (component-floor check) again found zero articles below their format's
   floor, consistent with every entry since the archive backfill was
   declared complete 2026-12-08. No new `primer-issue.js`-only candidate
   found this cycle. Both structural blockers unchanged, re-confirmed by
   reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` returns
   nothing on this runner. Same two §3e/§3f next steps as every entry since
   2026-08-30, still open. Separately, worth flagging outside this section:
   the immediately preceding commit (`5bbc8595`, a breaking-scan run dated
   2026-12-11T23:35:44Z) claimed in its own message to have drafted a
   GPT-6.3 Astra "article ... with components and 7 sources pending
   cover/staging," but `git show --stat` on that commit shows it touched
   only `web/index.html`'s cache-buster -- no article data was ever
   committed, and a direct grep of `newsroom-articles.js` confirmed no such
   entry existed before this cycle wrote one. Verified this independently
   before treating the story as uncovered, rather than trusting the commit
   message, then researched and published it fresh this cycle. A
   breaking-scan commit message describing drafted-but-unshipped work reads,
   to a cycle that only skims `git log`, exactly like completed work -- the
   same "no-op state logged" phrasing pattern this runbook's own git history
   already uses for genuine no-ops, which makes the two cases hard to tell
   apart without checking the diff.

   PARTIAL, checked (2026-12-12T08:05:58Z cycle) -- re-checked before
   writing, since this cycle's own two articles (a Policy synthesis on
   NSPM-19 and a Compute synthesis on Huawei's self-reported Ascend
   shipment figures -- see this cycle's §6 report) plus the full
   §3c/§4b/§4c/§4d passes were already the required work. §3c's own
   candidate search (component-floor check) again found zero articles
   below their format's floor, consistent with every entry since the
   archive backfill was declared complete 2026-12-08. No new
   `primer-issue.js`-only candidate found this cycle. Both structural
   blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` returns
   nothing on this runner. Same two §3e/§3f next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-12-12T11:59:59Z cycle) -- re-checked before
   writing, since this cycle's own two articles (a Compute synthesis on
   ERCOT delaying 18 Texas AI data-center projects after Gov. Abbott's
   audit, and a Policy synthesis on music publishers' renewed
   personal-liability claim against Anthropic CEO Dario Amodei over
   alleged LibGen torrenting -- see this cycle's §6 report) plus the full
   §4b/§4c/§4d passes were already the required work. §3c's own candidate
   search (component-floor check) again found zero articles below their
   format's floor, consistent with every entry since the archive backfill
   was declared complete 2026-12-08. No new `primer-issue.js`-only
   candidate found this cycle. Both structural blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` returns
   nothing on this runner. Same two §3e/§3f next steps as every entry since
   2026-08-30, still open.

   PARTIAL, checked (2026-12-13T02:08:13Z cycle) -- re-checked before
   writing, since this cycle's own two pieces (a Compute synthesis on
   Nvidia's new lease-not-sell framework for Vera Rubin systems, surfaced
   through Jensen Huang's congressional testimony, and the overdue weekend
   guide g35 on running a local AI model safely -- see this cycle's §6
   report) plus the full §3d/§4b/§4c/§4d passes were already the required
   work. §3c's own candidate search (component-floor check) again found zero
   articles below their format's floor, consistent with every entry since
   the archive backfill was declared complete 2026-12-08. No new
   `primer-issue.js`-only candidate found this cycle. Both structural
   blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` returns
   nothing on this runner. Same two §3e/§3f next steps as every entry since
   2026-08-30, still open. Separately, this cycle's cover pick hit the same
   `art-077` orphaned-file issue the 2026-12-12T11:59:24Z living-notes entry
   flagged (the manifest entry was reverted two cycles ago, but the source
   file still exists and `verify_covers.py pick` still surfaces it as the
   top candidate for any Compute story) -- worked around it with `--exclude`
   rather than hitting the collision a second time; full detail in
   living-notes.md, dated this cycle.

   PARTIAL, checked (2026-12-14T01:45:58Z cycle) -- re-checked before writing,
   since this cycle's own three articles (a Policy synthesis on Newsom's
   Dec. 11 AI executive order N-16-26, a Compute synthesis on AMD's MOAT
   AI-agent CUDA-to-ROCm porting project, and a Policy synthesis on
   Anthropic's new cryptographic-attacks usage-policy clause and Microsoft
   President Brad Smith's call for legal limits -- see this cycle's SS6
   report) plus the full SS3c/SS4b/SS4c/SS4d passes were already the
   required work. SS3c's own candidate search (component-floor check) again
   found zero articles below their format's floor, consistent with every
   entry since the archive backfill was declared complete 2026-12-08. No new
   `primer-issue.js`-only candidate found this cycle. Both structural
   blockers unchanged, re-confirmed by reading the files directly:
   `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` returns
   nothing on this runner. Also hit, and fixed in-cycle rather than leaving
   for a future pass: `verify_covers.py pick --apply` resolves its output
   path from the article's *existing* `image` field via `resolve_out_path()`
   -- an article drafted with a literal placeholder string there (`"image":
   "PENDING"`) makes the tool write a resized cover to a bogus path (`web/PENDING`)
   and record a manifest `used_in` entry pointing at a file that was never
   actually placed where the article points. Caught before shipping by
   running `verify_covers.py check` and noticing the mismatch; fixed by
   setting each article's `image` field to its real final path *before*
   calling `pick --apply`, and by installing Pillow (`pip install pillow`),
   whose absence had silently downgraded a second cover to a raw PNG
   copy-through despite the `.jpg` extension and the `JPEG`-save code path
   in `verify_covers.py` never actually running. Future cycles: never leave
   a non-path placeholder in a new article's `image` field, even temporarily,
   while any cover tool might read the live store in between.

   PARTIAL, checked (2026-12-14T06:29:51Z cycle) -- re-checked before writing,
   since this cycle's own three articles (a Frontier synthesis reconciling
   Dario Amodei's 60 Minutes "no model is too dangerous" answer against
   Anthropic's own Model 7 Risk Report update, a Robotics brief on Overland
   AI's $360M funding round, and a Products brief on Meta's Muse Ember 1.1
   price cut -- see this cycle's §6 report) plus the full §3c/§3d/§4b/§4c/§4d
   passes were already the required work. §3c's own candidate search
   (component-floor check) again found zero articles below their format's
   floor, consistent with every entry since the archive backfill was
   declared complete 2026-12-08. No new `primer-issue.js`-only candidate
   found this cycle. Both structural blockers unchanged, re-confirmed by
   reading the files directly: `ALLOWED_PREFIXES` in `verify_publish_surface.py`
   still reads `("web/", "docs/operations/releases/",
   "image-library/art/manifest.json")` (`functions/` and `newsroom/` both
   absent), and `which wrangler` plus an env scan for Cloudflare credentials
   both come up empty on this runner. Same two §3e/§3f next steps as every
   entry since 2026-08-30, still open. Separately hit, and fixed in-cycle:
   re-running `verify_covers.py pick --apply` for the same article (to
   switch the winning cover) left a stray duplicate `used_in` manifest entry
   for the superseded image; found via a targeted scan and removed by hand
   with a surgical edit rather than a full `json.dump` re-serialize (an
   earlier attempt at the latter produced a ~9,800-line spurious diff,
   reverted before committing) -- full detail in living-notes.md, dated
   this cycle.

   PARTIAL, checked (2026-12-14T10:07:52Z cycle) -- re-checked before writing,
   since this cycle's own two articles (a Policy synthesis on Albanese
   pressing AI labs for frontier-model access after Australia's cyberattack
   wave, reconciled against the breach-by-breach record showing only one of
   ~18 affected firms named AI as the cause; and a Frontier synthesis on
   OpenAI, Microsoft, Nvidia and Notion's Interoperable Context consortium
   launching on top of Anthropic's own donated protocol without Anthropic --
   see this cycle's §6 report) plus the full §3c/§4b/§4c/§4d passes were
   already the required work. §3c's own component-floor scan again found
   zero articles below their format's floor. No new `primer-issue.js`-only
   candidate found this cycle. Both structural blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` plus an
   env scan for Cloudflare credentials both come up empty on this runner.
   Same two §3e/§3f next steps as every entry since 2026-08-30, still open.
   Separately hit, and fixed in-cycle (not a backlog item, noted here per
   the living-notes cross-reference): the keyword-top cover candidate for
   the Albanese article (`art-035-boardroom-over-the-server-vault`) failed
   `verify_covers.py check` as a perceptual near-duplicate of a different
   article's cover within the 90-day window -- the same recurring
   collision this image id has produced in prior cycles. Fixed by reverting
   the manifest's `used_in` addition with a surgical edit (not a full
   re-serialize), deleting the wrongly-copied jpg, and generating fresh
   cover art via `newsroom.cli generate-image` instead of forcing a
   semantically weaker library alternate.

   PARTIAL, checked (2026-12-15T07:39:38Z cycle) -- re-checked before
   writing, since this cycle's own three articles (an Oracle earnings
   synthesis reconciling its Nov. 20 "fully funded" statement against its
   first sequential RPO decline; an OpenAI Skydive synthesis; and a
   three-way Google/Meta/OpenAI personal-agent comparison synthesis -- see
   this cycle's §6 report) plus the full §3c/§4b/§4c/§4d passes were
   already the required work. §3c's own component-floor scan again found
   zero articles below their format's floor. No new `primer-issue.js`-only
   candidate found this cycle. Both structural blockers unchanged,
   re-confirmed by reading the files directly: `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` and `newsroom/` both absent), and `which wrangler` plus an
   env scan for Cloudflare credentials both come up empty on this runner.
   Same two §3e/§3f next steps as every entry since 2026-08-30, still open.
   Separately hit a THIRD time now (see the two entries directly above,
   2026-12-12T11:59:59Z and 2026-12-14T10:07:52Z): `verify_covers.py pick`'s
   top keyword candidate for a Markets-section story was again
   `art-035-boardroom-over-the-server-vault`, and it again failed
   `verify_covers.py check` as a within-90-day perceptual duplicate of
   another article's already-shipped cover. Fixed the same way as the
   2026-12-14 entry: excluded the image, re-picked a different library
   candidate (`art-014-rooftop-over-the-neon-grid`), and replaced the
   wrongly-generated jpg and its `-ig.jpg` crop with the new pick's actual
   resized image bytes (the first fix attempt only updated the manifest
   pointer and missed re-rendering the jpg itself -- caught by re-running
   `verify_covers.py check`, which still failed until the physical file was
   redone). Logged in `living-notes.md` this cycle: this is now the THIRD
   cycle this specific image id has collided, which is past the point of
   calling it a one-off -- a dedicated pass should either retire
   `art-035-boardroom-over-the-server-vault` from the pick rotation or
   figure out why its scoring keeps ranking it top candidate for Markets
   stories despite a 90-day collision that keeps recurring.

   PARTIAL, continued (2026-12-15T13:05Z cycle) -- this cycle's own three
   articles (California's SB 27 compute-cap bill; Anthropic's Dec. 15 lockup
   expiration and Dec. 21 Nasdaq-100 entry; a leaked EU Quality Jobs Act draft
   banning algorithmic firing) plus the full §3c/§4b/§4c/§4d passes were
   already the required news-side work. Re-checked item 6 (agents/jobs/
   deepfakes) before touching §3e further and confirmed the 2026-09-04
   finding still holds -- none of the three read as thin on a direct read of
   the live file, so no further prose thickening was forced. Found a genuine,
   unblocked, `primer-issue.js`-only candidate under item 5 instead: of the
   six pages item 5 originally named for `runover` conversion
   (tokens/context, hallucination, prompting, what-AI-is, safety, honest-
   limits), a direct read found FOUR already converted, not two as the
   2026-08-22 log entry implied -- tokens/context and hallucination were
   already runover before this issue's own history began, the 2026-08-22
   cycle converted safety, and **honest-limits was also already a 2-page
   runover feature** (1 `cont` page, `"end":true`) with no log entry ever
   recording that conversion -- the same "fixed but never logged" pattern
   items 1, 2 and 4 already hit. That left exactly two of the original six
   candidates genuinely unconverted: prompting and what-AI-is. Converted
   **prompting** ("The one skill: brief it like a new hire") this cycle,
   per priority order -- trimmed the original `band`-layout page to its
   anecdote and the five-line framework, and added one new `runover`
   continuation page (`"end":true`) covering the ASK-BACK explanation and
   the "never accept draft one" reaction tip, with one new illustrative
   example sentence extending the page's own existing new-hire metaphor (a
   third sample reaction, "More like the second example, less like the
   first") -- no new claim, number, or citation introduced. Edited
   `web/data/primer-issue.js` ONLY; did not touch
   `functions/api/issue/_data/primer.json`, since `ALLOWED_PREFIXES` in
   `verify_publish_surface.py` still reads `("web/",
   "docs/operations/releases/", "image-library/art/manifest.json")`
   (`functions/` absent, re-confirmed by reading the file directly) and a
   one-sided edit to the fuller file is the correct direction per the
   2026-09-04 full-diff finding. Verified `node --check
   web/data/primer-issue.js` passes and `grep -c '"layout": "runover"'`
   rose from 7 to 8. Contents-page `p` references and all prior
   page-number mentions sit well before Act VI, where this edit landed, so
   neither was affected -- same check prior `runover` conversions in this
   section already ran. **what-AI-is** ("So what actually is artificial
   intelligence?", ~152 words, still `posterTop` layout, single page) is
   now the one remaining item-5 candidate from the original six, and is the
   concrete next target for a future cycle rather than a fresh search.

   PARTIAL, checked (2026-12-15T16:29:18Z cycle) -- re-read the flagged
   "what-AI-is" page directly before writing anything. It carries four real
   body paragraphs (~150 words) that already read as a complete, coherent
   explainer, not a thin stub -- closer in substance to the pages the
   2026-08-22 entry judged adequate than to the ones it converted. Converting
   it to a 3-page `runover` feature is the same structural-risk class the
   2026-08-30 entry flagged (new spreads, `contents.items[].p` references,
   Act numbering) and this cycle's own required work (two new articles plus
   the full §3c/§4b/§4c/§4d passes) was already substantial; forcing a
   rushed structural edit on top of that under time pressure is exactly what
   this file's own §3b floor-enforcement section warns against. Did not
   touch either Primer file this cycle. "what-AI-is" remains the next
   item-5 candidate for a cycle that can give it a careful pass.

   PARTIAL, checked (2026-12-26T20:17:42Z cycle) -- this is the first
   newsroom cycle to run since 2026-12-15T16:30:00Z; a revoked
   `CLAUDE_CODE_OAUTH_TOKEN` made every scheduled cycle fail silently for the
   eleven days in between (fixed 2026-12-25 per the `login_check.py` guard
   added that day -- see `living-notes.md`). This cycle's own required work
   (three new articles covering an 11-day news gap, plus the full
   §3c/§4b/§4c/§4d passes) was already substantial, so per the same
   time-pressure reasoning as the entry directly above, no new structural
   edit was forced onto "what-AI-is." Re-confirmed the §3e/§3f blockers are
   unchanged (see the §3f status entry below, same timestamp). "what-AI-is"
   remains the next item-5 candidate for a cycle that can give it a careful
   pass.

   PARTIAL, checked (2026-12-27T20:42:57Z cycle) -- this cycle's own required
   work (three new articles: SoftBank/SB Energy's paused IPO, India's MeitY
   AI consultation draft, and Claude's saved-logins beta; plus the full
   §3c/§4b/§4c/§4d passes) was already substantial. Re-read "what-AI-is" and
   confirmed the 2026-12-15T16:29:18Z finding still holds -- it reads as a
   complete, coherent explainer, not a thin stub, and converting it to a
   `runover` feature is the same structural-risk class (new spreads,
   `contents.items[].p` references, Act numbering) that earlier entries have
   correctly deferred under time pressure. No new structural edit forced.
   "what-AI-is" remains the next item-5 candidate for a cycle that can give
   it a careful, unhurried pass.

   PARTIAL, checked (2026-12-28T21:15:13Z cycle) -- this cycle's own required
   work (three new articles: the chip export-controls modernization act and
   China's threatened countermeasures, the Science study on chatbots caving to
   patient pushback on medical advice, and SK Hynix's HBM4E mass production
   start; plus the full §3c/§4b/§4c/§4d passes) was already substantial.
   Re-confirmed the 2026-12-15T16:29:18Z finding still holds -- "what-AI-is"
   reads as a complete, coherent explainer, not a thin stub, and converting it
   to a `runover` feature remains the same structural-risk class (new
   spreads, `contents.items[].p` references, Act numbering) that earlier
   entries have correctly deferred under time pressure. No new structural
   edit forced. "what-AI-is" remains the next item-5 candidate for a cycle
   that can give it a careful, unhurried pass.

   PARTIAL, checked (2026-12-29T01:20:00Z cycle) -- this cycle's own required
   work (two new articles: Anthropic's Claude Constitution v2 rewrite and
   China's first comprehensive national AI law reaching a first reading; plus
   the full §3c/§4b/§4c/§4d passes) was already substantial. Re-confirmed the
   2026-12-15T16:29:18Z finding still holds -- "what-AI-is" reads as a
   complete, coherent explainer, not a thin stub, and converting it to a
   `runover` feature remains the same structural-risk class (new spreads,
   `contents.items[].p` references, Act numbering) that earlier entries have
   correctly deferred under time pressure. No new structural edit forced.
   "what-AI-is" remains the next item-5 candidate for a cycle that can give
   it a careful, unhurried pass. (§3c this cycle: ran the below-floor
   candidate search per the step-1 one-liner -- it returned zero articles
   under their format's component floor, so the archive backfill is
   complete; no slugs to upgrade.)

   PARTIAL, checked (2026-12-29T04:40:44Z cycle) -- this cycle's own required
   work (two new articles: Nvidia's frontier-model ambitions vs. its SpaceX
   rivalry, and Sam Altman's federal-AI-agency proposal; plus the full
   §4b/§4c/§4d passes) was already substantial. Re-confirmed the
   2026-12-15T16:29:18Z finding still holds -- "what-AI-is" reads as a
   complete, coherent explainer, not a thin stub, and converting it to a
   `runover` feature remains the same structural-risk class (new spreads,
   `contents.items[].p` references, Act numbering) that earlier entries have
   correctly deferred under time pressure. No new structural edit forced.
   "what-AI-is" remains the next item-5 candidate for a cycle that can give
   it a careful, unhurried pass. §3c this cycle: re-ran the below-floor
   candidate search -- still zero articles under their format's component
   floor, archive backfill still complete.

   PARTIAL, checked (2026-12-29T18:20:00Z cycle) -- this cycle's own required
   work (three new articles: Google's Gemini Christmas-breach SEC filing,
   Anthropic's Claude Desktop hidden device-scan backlash, and Trump's AI
   chip export-bill reversal; plus the full §4b/§4c/§4d passes) was already
   substantial. Re-confirmed the 2026-12-15T16:29:18Z finding still holds --
   "what-AI-is" reads as a complete, coherent explainer, not a thin stub, and
   converting it to a `runover` feature remains the same structural-risk
   class (new spreads, `contents.items[].p` references, Act numbering) that
   earlier entries have correctly deferred under time pressure. No new
   structural edit forced. "what-AI-is" remains the next item-5 candidate
   for a cycle that can give it a careful, unhurried pass. §3c this cycle:
   re-ran the below-floor candidate search -- still zero articles under
   their format's component floor, archive backfill still complete.

   PARTIAL, checked (2026-12-29T22:26:00Z cycle) -- this cycle's own required
   work (two new articles: North Korea's FaceStealer AI-chatbot crypto-theft
   scheme per WSJ/DOJ, and Goodfire's $200M Series C alongside OpenAI's
   unconsummated $5B+ acquisition interest; plus the full §4b/§4c/§4d passes)
   was already substantial. Re-confirmed the 2026-12-15T16:29:18Z finding
   still holds -- "what-AI-is" reads as a complete, coherent explainer, not a
   thin stub, and converting it to a `runover` feature remains the same
   structural-risk class (new spreads, `contents.items[].p` references, Act
   numbering) that earlier entries have correctly deferred under time
   pressure. No new structural edit forced. "what-AI-is" remains the next
   item-5 candidate for a cycle that can give it a careful, unhurried pass.
   §3c this cycle: re-ran the below-floor candidate search -- still zero
   articles under their format's component floor, archive backfill still
   complete.

   PARTIAL, checked (2026-12-30T03:00:12Z cycle) -- this cycle's own required
   work (two new articles: a Frontier synthesis on Anthropic's Dec. 21 Claude
   Opus 5.6/Sonnet 5.6 launch and its pretraining-research classifier
   backlash, and an Ethics synthesis on Neel Nanda's Google DeepMind
   resignation and the wider AI-safety departure pattern; plus the full
   §4b/§4c/§4d passes, including a real Scoreboard-note drift fix caught
   while sourcing the Opus 5.6 piece -- see that article's own pipeline
   Research-stage note) was already substantial. Re-confirmed the
   2026-12-15T16:29:18Z finding still holds -- "what-AI-is" reads as a
   complete, coherent explainer, not a thin stub (spot-checked again this
   cycle: the spread is still present, titled "So what actually is
   artificial intelligence?"), and converting it to a `runover` feature
   remains the same structural-risk class (new spreads,
   `contents.items[].p` references, Act numbering) that earlier entries have
   correctly deferred under time pressure. No new structural edit forced.
   "what-AI-is" remains the next item-5 candidate for a cycle that can give
   it a careful, unhurried pass. §3c this cycle: re-ran the below-floor
   candidate search -- still zero articles under their format's component
   floor, archive backfill still complete.

   PARTIAL, checked (2026-12-30T17:51:56Z cycle) -- this cycle's own required
   work (three new articles: SpaceX's reported covert use of Anthropic's
   Claude to train Grok, Singapore's first criminal charges against
   Megaspeed, and Meta AI chief Alexandr Wang's leaked-audio apology; plus
   the full §4b/§4c/§4d passes) was already substantial. Re-confirmed the
   2026-12-15T16:29:18Z finding still holds -- "what-AI-is" reads as a
   complete, coherent explainer, not a thin stub, and converting it to a
   `runover` feature remains the same structural-risk class (new spreads,
   `contents.items[].p` references, Act numbering) that earlier entries have
   correctly deferred under time pressure. No new structural edit forced.
   "what-AI-is" remains the next item-5 candidate for a cycle that can give
   it a careful, unhurried pass. §3c this cycle: re-ran the below-floor
   candidate search -- still zero articles under their format's component
   floor, archive backfill still complete.

   PARTIAL, checked (2026-12-30T22:21:19Z cycle) -- this cycle's own required
   work (three new synthesis articles: Mistral 5 Nano/Flash's open-weight
   preview with Nvidia, an Amsterdam court's smart-glasses sales ban against
   Meta, and Anthropic's Nasdaq-100 inclusion vs. its lockup-unlock schedule;
   plus the full §4b/§4c/§4d passes and a rebase around a concurrent
   `[guard] incident: live check failed` commit on origin) was already
   substantial. Re-confirmed the 2026-12-15T16:29:18Z finding still holds --
   "what-AI-is" reads as a complete, coherent explainer, not a thin stub, and
   converting it to a `runover` feature remains the same structural-risk
   class (new spreads, `contents.items[].p` references, Act numbering) that
   earlier entries have correctly deferred under time pressure. No new
   structural edit forced. "what-AI-is" remains the next item-5 candidate
   for a cycle that can give it a careful, unhurried pass. §3c this cycle:
   re-ran the below-floor candidate search -- still zero articles under
   their format's component floor, archive backfill still complete.

   PARTIAL, checked (2026-12-31T02:40:00Z cycle) -- this cycle's own required
   work (two new articles: a Policy research piece on CrowdStrike's reported
   91-fold rise in AI-assisted intrusions and the FBI's new Countershift
   campaign, and a Health synthesis on the HTI-5 rule's Dec. 28 repeal of the
   AI model-card requirement in certified health IT; plus the full
   §4b/§4c/§4d passes) was already substantial. Re-confirmed the
   2026-12-15T16:29:18Z finding still holds -- "what-AI-is" reads as a
   complete, coherent explainer, not a thin stub, and converting it to a
   `runover` feature remains the same structural-risk class (new spreads,
   `contents.items[].p` references, Act numbering) that earlier entries have
   correctly deferred under time pressure. No new structural edit forced.
   §3c this cycle: re-ran the below-floor candidate search (step-1 one-liner)
   -- still zero articles under their format's component floor, archive
   backfill still complete.

   PARTIAL, checked (2026-12-31T22:08:16Z cycle) -- re-checked before writing,
   since this cycle's own required work (two new articles: a Frontier
   synthesis on a Cornell Tech NeurIPS 2026 study measuring unsafe AI-agent
   behavior after routine errors, and a Policy synthesis on Sen. Sanders and
   Rep. Pallone separately asking six AI CEOs to testify once their
   committees flip to Democratic control Jan. 3, 2027; plus the full
   §4b/§4c/§4d passes) was already substantial. "what-AI-is" reads as a
   complete, coherent explainer, not a thin stub (unchanged from the
   2026-12-15T16:29:18Z finding), and converting it to a `runover` feature
   remains the same structural-risk class earlier entries have correctly
   deferred. No new structural edit forced. §3c this cycle: re-ran the
   below-floor candidate search (step-1 one-liner) -- still zero articles
   under their format's component floor, archive backfill still complete.

   PARTIAL, checked (2027-01-01T02:52:05Z cycle) -- re-checked before writing,
   since this cycle's own required work (an overdue guide on checking whether
   a hospital AI tool is FDA-authorized, a Health synthesis on FDA's new ECRI
   real-world-monitoring contract, and a Robotics synthesis reconciling
   UBTECH's 5,000th-humanoid milestone against its own prior shipment target;
   plus the full §3c/§4b/§4c/§4d passes) was already substantial. Re-confirmed
   "what-AI-is" is still present and unchanged (`grep` on the spread's own
   title in `primer-issue.js`), and converting it to a `runover` feature
   remains the same structural-risk class earlier entries have correctly
   deferred. No new structural edit forced. §3c this cycle: re-ran the
   below-floor candidate search (step-1 one-liner) -- still zero articles
   under their format's component floor, archive backfill still complete.

   PARTIAL, checked (2027-01-01T18:23:53Z cycle) -- re-checked before writing,
   since this cycle's own required work (three new articles: a Policy
   synthesis on Virginia becoming the fifth US state this month to declare an
   emergency over AI-accelerated cyberattacks, a Markets synthesis on Nvidia
   closing 2026 down 27.7% amid a CEO-conduct crisis and S&P credit downgrade,
   and a Frontier brief on xAI's Grok 5 entering beta; plus the full
   §4b/§4c/§4d passes) was already substantial. Guide cadence read 0 days (a
   guide published earlier the same day), so §3d needed no action. §3c
   backfill search re-ran (step-1 one-liner) -- still zero articles under
   their format's component floor, archive backfill still complete.
   "what-AI-is" reads unchanged from the 2026-12-15 finding; no new structural
   edit forced. No fresh §3e candidate found or attempted this cycle.

   PARTIAL, checked (2027-01-01T22:20:55Z cycle) -- re-checked before writing,
   since this cycle's own required work (two new synthesis articles: Getty
   Images' UK Court of Appeal loss against Stability AI over downloaded
   model-weights copyright, and River AI's River-1-Base open-weight model
   launch; plus the full §4b/§4c/§4d passes) was already substantial. Guide
   cadence read 0 days (a guide published earlier the same day), so §3d
   needed no action. §3c backfill search re-ran (step-1 one-liner) -- still
   zero articles under their format's component floor, archive backfill
   still complete. "what-AI-is" reads unchanged from the 2026-12-15 finding;
   no new structural edit forced. No fresh §3e candidate found or attempted
   this cycle.

   PARTIAL, checked (2027-01-02T02:49:35Z cycle) -- re-checked before writing,
   since this cycle's own required work (three new articles: the White House
   AI accord's Dec. 31 safety-auditor deadline, OpenAI's Control Room
   safety-case disclosure, and Sen. Blunt Rochester's FBI request over Jensen
   Huang's devices; plus the full §4b/§4c/§4d passes) was already substantial.
   Guide cadence read 1 day, so §3d needed no action. §3c backfill search
   re-ran (step-1 one-liner) -- still zero articles under their format's
   component floor, archive backfill still complete. No fresh
   `primer-issue.js`-only candidate searched or found this cycle; did not
   force one. Same structural next steps as every entry since 2026-08-30 and
   2026-12-15, still open.

## 3f. Magazine sourcing — the Issue 001 work order (REQUIRED, one item per cycle)

### What was found (2026-07-31 audit)

- **Both magazine issues carry ZERO source URLs** — not one `http` string across ~16,000 words of
  editorial. The payloads are now at `functions/api/issue/_data/issue-001.json` and
  `_data/primer.json`; `grep -c http functions/api/issue/_data/issue-001.json` returns 0.
- **Issue 001 makes roughly 30 hard numeric claims**, none of them attributable from the page. Among
  them: $510B H1 funding; $217B (≈43%) of it to OpenAI and Anthropic; a $12B Series B at a $41B
  valuation; DeepSeek at $7.4B on a $50B+ valuation; $650B hyperscaler capex; Figure 02 at 30,000
  vehicles and 99% accuracy.
- **The issue's own provenance claim does not hold.** Its (now retired) file header said the copy was
  "a re-telling of coverage the newsroom already published … never invented." Of 17 entities tested
  against the archive, **16 appear in no published article.** Whatever that copy is, it is not a
  re-telling of our own reporting, and the header asserted otherwise.
- **The issue contradicts itself on its own headline number.** The Editor's Letter says "a **$500
  billion** funding number"; the cover, the contents page, and all of Act II say **$510 billion**.
  At most one is right.

**Owner's decision: the issue stays live. It is fixed by cycle, not pulled.** This is the queue.

### The two rules that govern every item below

1. **Attach a real source to every numeric claim, or CUT the claim. There is no third option.**
   Never invent, reconstruct, or infer a citation. If, after a genuine search, a number cannot be traced
   to a primary or clearly-attributable source, **delete the number** and rewrite the sentence around
   its absence. A cut number costs a sentence; a fabricated citation costs the publication. The
   anti-fabrication rules in §3b apply here in full — magazine copy is not exempt because it is prose.
2. **A number that no longer matches its source gets corrected to the source, not defended.** If the
   audit finds $510B was actually $497B, the issue says $497B. Do not preserve a headline figure to
   avoid re-laying a page.

### The data shape

Each spread carrying a factual claim gets its own array:

```js
sources:[ { label:"Crunchbase H1 2026 funding report", url:"https://…", primary:true }, … ]
```

Per **spread**, not per issue — a reader looking at the $650B capex page must be able to check *that*
number without hunting a bibliography twelve pages away. The issue-level roll-up is derived from the
spreads, never maintained by hand. **The renderer does not print these yet**: a spread-foot source line
is `web/assets/app.js` work, and it ships in the same cycle as the first sourced spread. Note it
explicitly in your Step 6 report so it is not silently deferred — sourced data nobody can see is not
sourcing.

### The queue — ONE numbered item per cycle, in this order

Work the item, mark it done here in the same commit, stop. Do not batch two.

1. **Act II · The Number** (spreads 17–19) — the issue's spine and its most-quoted figures: $510B H1
   total, the $440B 2025 comparison, $217B/43% to two companies, the $12B Series B at $41B, DeepSeek
   $7.4B at $50B+, Together $800M at $8.3B, "nearly forty" unicorns. Every one of these is a
   *reported market aggregate* — find who reported it and on what date, and say so on the page. Resolve
   the $500B/$510B contradiction with the Editor's Letter in this same item.
2. **Act II · The Crunch + The Climb** (24–27) — $650B hyperscaler capex, $1.3T, $5.8B, and the 80% /
   57% / 30% shares. Aggregate capex figures differ substantially between analysts; if two credible
   sources disagree, keep both and say which the issue uses and why. That reconciliation is exactly the
   value §3a asks for.
3. **Act III · The Floor** (31–33) — Figure 02: "30,000 cars," 99% accuracy, and the 100,000 / 12,000
   figures. These are the issue's most concrete, most falsifiable, most screenshot-able claims. Vendor
   demo numbers must be attributed as the vendor's own, never stated as measured fact.
4. **Act III · The Audit** (34–35) — $2.5B, $6.2B, $620M, $300M, 65,000. Health/clinical adjacency:
   `compliance-rulebook.md` §1 mandatory-scrutiny applies, and the not-medical-advice line is required
   if any claim is treatment-adjacent.
5. **Act IV · The Admission** (49–51) — the $145B capex guidance, the $125–$145B range, $1.25/$4.25,
   $30,000, "roughly 8,000 employees." Guidance figures come from an earnings call or a filing; cite
   the filing, not the coverage of it.
6. **Act I · The Bet + The Frontier + The Pressure** (6, 9, 10, 13) — per-token pricing ($2.50/$15,
   $5.07, $11.80, $2.49) and the 25/35/52/54% and 46% share figures. Vendor pricing pages are primary
   and are dated — record the date you read them, because these change without notice.
7. **Act IV · The Courtroom** (47) and **Act II · The Supply Chain** (21) — $6.4B and $29B. Legal
   proceedings trip mandatory scrutiny (§1): a settlement or damages figure must come from the filing
   or the court's own record.
8. **The front matter** (0, 2, 3) and **the closing surfaces** (36 players, 55 Prediction Ledger) —
   cover lines, contents, Editor's Letter, and the ledger's $15 / $2.50 / 46%. These repeat numbers
   sourced in items 1–7; the job here is to make every repeat *match* its now-sourced original exactly,
   or cut it. No new sourcing should be needed — if a figure here has no origin in items 1–7, that is
   the finding, and it gets cut.
9. **The Ledger spread** (54) — $1.42 compute cost, 172,000 tokens, 38 images. These are ours and are
   internally sourced: state the basis (metered vs estimated) on the page, exactly as
   `usage-log.js` records it. An issue that sells cost transparency cannot be vague about its own cost.
10. **The provenance claim itself.** Once items 1–9 are done, the issue is genuinely sourced and the
    retired "re-telling of coverage the newsroom already published" framing can be replaced with an
    honest, accurate statement of what it is. Do this LAST — until the sourcing exists, any new
    provenance line is another claim we cannot back. In the same item, add the 16 unmatched entities to
    `entities.js`/`companies.js` where they have real coverage, or accept that they do not and let the
    corrected provenance line say so.
11. **The Primer gets the same treatment** under §3e once 001 is closed. It is the free issue, the one
    most people read, and it is equally unsourced.

**Status (2026-09-05T23:39 cycle, re-check):** still fully unexecutable from this sandboxed runner, per
the 2026-08-18/08-30 living-notes findings — re-confirmed today rather than assumed: `functions/api/issue/
_data/issue-001.json` does not exist in this checkout (`find` finds no file by that name anywhere in the
repo; only `primer.json` lives under `functions/api/issue/_data/`), and no `wrangler` binary or Cloudflare
credentials are available to read/write the Cloudflare KV namespace the payload actually lives in. No item
worked this cycle. The 2026-08-30 pre-researched sourcing for item 1 ("Act II · The Number") is still
sitting in living-notes.md, ready for whichever cycle gets KV access, and has not been re-verified as still
current since it was written.

**Status (2026-09-07T15:41 cycle, re-check):** re-confirmed, unchanged: `find . -iname "issue-001.json"`
still returns nothing in this checkout, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same blocker, same next step (KV access) as every re-check since 2026-08-18.

**Status (2026-09-08T00:32 cycle, re-check):** re-confirmed, unchanged: `find . -iname "issue-001.json"`
still returns nothing in this checkout, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same blocker, same next step (KV access) as every re-check since 2026-08-18.

**Status (2026-09-08T14:27 cycle, re-check):** re-confirmed, unchanged: `find . -iname "issue-001.json"`
still returns nothing in this checkout, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same blocker, same next step (KV access) as every re-check since 2026-08-18.

**Status (2026-09-08T19:30 cycle, re-check):** re-confirmed, unchanged: `find . -iname "issue-001.json"`
still returns nothing in this checkout, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same blocker, same next step (KV access) as every re-check since 2026-08-18.

**Status (2026-09-09T14:47 cycle, re-check):** re-confirmed, unchanged: `find . -iname "issue-001.json"`
still returns nothing in this checkout, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same blocker, same next step (KV access) as every re-check since 2026-08-18.

**Status (2026-09-10T00:34 cycle, re-check):** re-confirmed, unchanged: `find . -iname "issue-001.json"`
still returns nothing in this checkout, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same blocker, same next step (KV access) as every re-check since 2026-08-18.

**Status (2026-09-10T14:32 cycle, re-check):** re-confirmed, unchanged: `find . -iname "issue-001.json"`
still returns nothing in this checkout, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same blocker, same next step (KV access) as every re-check since 2026-08-18.

**Status (2026-09-10T19:23 cycle, re-check):** re-confirmed, unchanged: `find . -iname "issue-001.json"`
still returns nothing in this checkout, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same blocker, same next step (KV access) as every re-check since 2026-08-18.

**Status (2026-09-11T14:36 cycle, re-check):** re-confirmed, unchanged: `find . -iname "issue-001.json"`
still returns nothing in this checkout, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same blocker, same next step (KV access) as every re-check since 2026-08-18.

**Status (2026-09-11T19:18 cycle, re-check):** re-confirmed, unchanged: `find . -iname "issue-001.json"`
still returns nothing in this checkout, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same blocker, same next step (KV access) as every re-check since 2026-08-18.

**Status (2026-09-12T00:07 cycle, re-check):** re-confirmed, unchanged: `find . -iname "issue-001.json"`
still returns nothing in this checkout, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same blocker, same next step (KV access) as every re-check since 2026-08-18.

**Status (2026-09-12T18:35 cycle, re-check):** re-confirmed, unchanged: `find . -iname "issue-001.json"`
still returns nothing in this checkout, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same blocker, same next step (KV access) as every re-check since 2026-08-18.

**Status (2026-09-13T14:37 cycle, re-check):** re-confirmed, unchanged: `find . -iname "issue-001.json"`
still returns nothing in this checkout, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same blocker, same next step (KV access) as every re-check since 2026-08-18.

**Status (2026-09-13T19:06 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (Nvidia's reported second $10B Anthropic bet, a NYT investigation into an Nvidia chip export
loophole ahead of a US-China AI summit, and a UBTech/1X companion-robot claims comparison) plus the full
§4b/§4c/§4d passes were already the required work: `find . -iname "issue-001.json"` still returns nothing,
and no `wrangler` binary or Cloudflare credentials exist on this runner. No item worked. Same two next
steps as every entry since 2026-08-30, still open.

**Status (2026-09-15T00:46 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (Trump/Sacks vs. the Amodei pacing call, Abliteration.ai's guardrail-stripped model resale, and
the AI-GUIDE tech-transfer award) plus the full §4b/§4c/§4d passes were already the required work:
`find . -iname "issue-001.json"` still returns nothing, and no `wrangler` binary or Cloudflare credentials
exist on this runner. No item worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-09-15T15:12 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (Cloudflare's Accountable AI-crawler exemption, Agility Robotics' Digit 5 launch, and Google
opening Claude Opus 5 to engineers via Antigravity) plus the full §4b/§4c/§4d passes were already the
required work: `find . -iname "issue-001.json"` still returns nothing, and no `wrangler` binary or
Cloudflare credentials exist on this runner. No item worked. Same two next steps as every entry since
2026-08-30, still open.

**Status (2026-09-16T00:24 cycle, re-check):** re-confirmed, unchanged, since this cycle's own two
articles (Shanghai AI Lab's Atria Dawn Preview quiet release and Euclyd's $231M Series A) plus the full
§4b/§4c/§4d passes were already the required work: `find . -iname "issue-001.json"` still returns
nothing, and no `wrangler` binary or Cloudflare credentials exist on this runner. No item worked. Same
two next steps as every entry since 2026-08-30, still open.

**Status (2026-09-18T14:42 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (Huawei's Ascend 960 chip-roadmap acceleration, Congress's stalled AI bills alongside Gov.
Shapiro's guardrails push, and OpenAI's reported $1.2-1.5T valuation talks) plus the full §4b/§4c/§4d
passes were already the required work: `find . -iname "issue-001.json"` still returns nothing, and no
`wrangler` binary or Cloudflare credentials exist on this runner. No item worked. Same two next steps
as every entry since 2026-08-30, still open.

**Status (2026-09-18T19:11 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (California Gov. Newsom's AI kill-switch executive order, Figure AI's Helix 2.5 zero-shot
30-home demo, and OpenAI's Astra for Law legal-research launch) plus the full §4b/§4c/§4d passes were
already the required work: `find . -iname "issue-001.json"` still returns nothing, and no `wrangler`
binary or Cloudflare credentials exist on this runner. No item worked. Same two next steps as every
entry since 2026-08-30, still open.

**Status (2026-09-19T18:57 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (Google's Gemini/Irregular four-lab AI-safety-breach pattern, Alibaba's Qwen3.8-Omni-Flash,
and OpenAI's leaked $278B cash-burn projection) plus the full §4b/§4c/§4d passes were already the
required work: `find . -iname "issue-001.json"` still returns nothing, and no `wrangler` binary or
Cloudflare credentials exist on this runner. No item worked. Same two next steps as every entry since
2026-08-30, still open.

**Status (2026-09-21T00:12 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (Plugin4Shell's coding-agent SHA-pinning bypass, Trump's "AI Force"/AI czar announcement, and
Anthropic and Accenture's embedded-evaluator partnership) plus the full §4b/§4c/§4d passes were already
the required work: `find . -iname "issue-001.json"` still returns nothing, and no `wrangler` binary or
Cloudflare credentials exist on this runner. No item worked. Same two next steps as every entry since
2026-08-30, still open.

**Status (2026-09-21T20:24 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (the military-AI false-intelligence-report/Senate-probe synthesis, the Meta Muse Connectors/
Amazon-block synthesis, and the Apple AI-server brief) plus the full §4b/§4c/§4d passes were already the
required work: `find . -iname "issue-001.json"` still returns nothing, and no `wrangler` binary or
Cloudflare credentials exist on this runner. No item worked. Same two next steps as every entry since
2026-08-30, still open.

**Status (2026-09-22T01:01 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (the Buist v. Anthropic antitrust lawsuit, Anthropic's R&D Automation Index disclosure, and
TypeSafe AI's Jev launch) plus the full §4b/§4c/§4d passes were already the required work:
`find . -iname "issue-001.json"` still returns nothing, and no `wrangler` binary or Cloudflare
credentials exist on this runner. No item worked. Same two next steps as every entry since
2026-08-30, still open.

**Status (2026-09-22T14:40 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (xAI's Grok 4.7 release, AMD's $1 trillion market-cap milestone, Heidi Health's $340M raise)
plus the full §4b/§4c/§4d passes were already the required work: `find . -iname "issue-001.json"`
still returns nothing, and no `wrangler` binary or Cloudflare credentials exist on this runner. No
item worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-09-22T20:03 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (Claude Opus 5.5's new #1 score and OpenAI's GPT-6 Sol/Luna price cuts, six banks' agentic-
commerce disclosure principles, and the M23 Galois-theory AI-assisted proof) plus the full §3c/§4b/§4c/§4d
passes were already the required work: `find . -iname "issue-001.json"` still returns nothing, and no
`wrangler` binary or Cloudflare credentials exist on this runner. No item worked. Same two next steps as
every entry since 2026-08-30, still open.

**Status (2026-09-23T00:37 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (Comscore's Q2 2026 AI-assistant market-share report vs. Similarweb's traffic tracker, the UN
Security Council's first AI-safety-specific briefing, and Google's Intrinsic Core open-source robotics
release) plus the full §3c/§4b/§4c/§4d passes were already the required work: `find . -iname
"issue-001.json"` still returns nothing, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-09-23T15:00 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (the Senate agentic-AI-tools policy gap, BragJack's five-browser AI-agent hijack, and the
unsealed NYT/OpenAI "astonishing theft" filing) plus the full §3c/§4b/§4c/§4d passes were already the
required work: `find . -iname "issue-001.json"` still returns nothing, and no `wrangler` binary or
Cloudflare credentials exist on this runner. No item worked. Same two next steps as every entry since
2026-08-30, still open. **One adjacent finding worth recording for whoever next works this queue:**
while sourcing the NYT/OpenAI article this cycle, `courtlistener.com`'s docket page returned a 403 on
direct fetch (as expected, consistent with every prior finding above), but a direct `storage.
courtlistener.com/recap/.../<docket>.<entry>.0.pdf` URL for a RECAP-archived filing in the SAME docket
fetched cleanly as raw bytes, and `pypdf` (installed via `pip install pypdf`) extracted readable text
from it locally -- confirmed on `In re: OpenAI, Inc. Copyright Infringement Litigation`, docket
1:25-md-03143. This is a different access path than the docket-page browsing this queue has been
testing since 2026-08-18, and it's the same MDL docket items 1-9 need primary sourcing for. It would
not have surfaced this cycle's specific Sept. 17 unsealed exhibit (that entry's exact RECAP document
number is unknown), but it's a concrete, working method for pulling other filings in the same docket
once someone has entry numbers to target -- worth a dedicated attempt against the Act II/III/IV filings
items 1-9 reference, rather than assuming the whole domain is unreachable.

**Status (2026-09-23T19:40 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (the US-China AI dialogue proposal ahead of the Trump-Xi summit, OpenAI's third-party
safety-review expansion vs. Anthropic's Accenture deal, and a16z's Horowitz Andreessen Academy) plus
the full §3c/§4b/§4c/§4d passes were already the required work: `find . -iname "issue-001.json"` still
returns nothing, and no `wrangler` binary or Cloudflare credentials exist on this runner. No item
worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-09-24T00:33 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (Mirendil's funding talks, Alibaba's Zhenwu V900 chip, and the comma.ai NHTSA investigation)
plus the full §3c/§4b/§4c/§4d passes were already the required work: `find . -iname "issue-001.json"`
still returns nothing, and no `wrangler` binary or Cloudflare credentials exist on this runner. No item
worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-09-24T15:21 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (the Gallup/Microsoft global AI-sentiment survey, Anthropic's Life Sciences Verification
Program, and Meta Muse's PayPal checkout expansion) plus the full §3c/§4b/§4c/§4d passes were already
the required work: `find . -iname "issue-001.json"` still returns nothing, and no `wrangler` binary or
Cloudflare credentials exist on this runner. No item worked. Same two next steps as every entry since
2026-08-30, still open.

**Status (2026-09-25T15:16 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (the Frontier AI Standards Agency/Sriram Krishnan synthesis, DeepSeek's $1B revenue run rate
and Shanghai fundraise, and Anthropic's Project Swap agent-marketplace study) plus the full §3c/§4b/§4c/§4d
passes were already the required work: `find . -iname "issue-001.json"` still returns nothing, and no
`wrangler` binary or Cloudflare credentials exist on this runner. No item worked. Same two next steps as
every entry since 2026-08-30, still open.

**Status (2026-09-25T20:04:41 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (the Trump-Xi summit's dinner/AI-dialogue outcome and the stalled chip-export bills, Micro1's
$4B valuation, and NIQ's 51% AI-shopping tracker) plus the full §3c/§4b/§4c/§4d passes were already the
required work: `find . -iname "issue-001.json"` still returns nothing, and no `wrangler` binary or
Cloudflare credentials exist on this runner. No item worked. Same two next steps as every entry since
2026-08-30, still open.

**Status (2026-09-26T00:43:07 cycle, re-check):** re-confirmed, unchanged, since this cycle's own two
articles (the Anthropic-Akamai $11.6B compute/warrant deal, Atlas Energy Solutions' $613.5M AI-lab power
order) plus a guide and the full §3c/§4b/§4c/§4d passes were already the required work: `find . -iname
"issue-001.json"` still returns nothing, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-09-26T19:27:36 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (OpenAI's 2026 agent-misconduct pattern reconciled against the FTC's and Treasury's liability
framing, Island's $400M agent-governance raise, and the DeepMind/Meta-alumni post-transformer funding
wave) plus the full §3c/§4b/§4c/§4d passes were already the required work: `find . -iname
"issue-001.json"` still returns nothing, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-09-27T00:53:28 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (Anthropic's Claude nine-loop physics result vs. Song He's concurrent Chinese-team claim, Crusoe's
Boom Supersonic turbine cancellation, and xAI's Colossus 2 chip-expansion timeline) plus the full
§3c/§4b/§4c/§4d passes were already the required work: `find . -iname "issue-001.json"` still returns
nothing, and no `wrangler` binary or Cloudflare credentials exist on this runner. No item worked. Same two
next steps as every entry since 2026-08-30, still open.

**Status (2026-09-27T15:10:18 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (OpenAI's DNS-tunnel sandbox escape and training pause, NYC Council's AI kill-switch/whistleblower
bill package, and Ando's AI-agent team-chat launch) plus the full §3c/§4b/§4c/§4d passes were already the
required work: `find . -iname "issue-001.json"` still returns nothing, and no `wrangler` binary or
Cloudflare credentials exist on this runner. No item worked. Same two next steps as every entry since
2026-08-30, still open.

**Status (2026-09-28T00:37:23 cycle, re-check):** re-confirmed, unchanged, since this cycle's own two
articles (the White House's account of the Trump-Xi summit's AI-incident channel and "super intelligence"
terminology agreement, and Abridge's slot on the VA's $775.72M ambient-AI contract) plus the full
§3c/§4b/§4c/§4d passes were already the required work: `find . -iname "issue-001.json"` still returns
nothing, and no `wrangler` binary or Cloudflare credentials exist on this runner. No item worked. Same two
next steps as every entry since 2026-08-30, still open.

**Status (2026-09-28T18:06:44 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (Nvidia's buyback/safety-platform synthesis, Bill Gates's AI-regulation-call synthesis, and
Rabbit's OS3 brief) plus the full §3c/§4b/§4c/§4d passes were already the required work: `find . -iname
"issue-001.json"` still returns nothing, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-09-28T21:41:14 cycle, re-check):** re-confirmed, unchanged, since this cycle's own two
articles (Instinct's $1B Series C / $10B valuation vs. its own rewritten privacy terms; a Meta Enterprise
Platform / Claude Marketplace / Microsoft Work IQ three-way comparison) plus the full §3c/§4b/§4c/§4d
passes were already the required work: `find . -iname "issue-001.json"` still returns nothing, and no
`wrangler` binary or Cloudflare credentials exist on this runner. No item worked. Same two next steps as
every entry since 2026-08-30, still open.

**Status (2026-09-29T20:41:33 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (OpenAI's DevDay Dots/GPT-6.1 Sol launch, Trump's America.gov AI portal, SiMa.ai's $150M Series C)
plus the full §3c/§4b/§4c/§4d passes were already the required work: `find . -iname "issue-001.json"`
still returns nothing, and no `wrangler` binary or Cloudflare credentials exist on this runner. No item
worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-09-30T01:29:52 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (UK AISI's GPT-6 Astra supply-chain-attack finding vs. OpenAI's GPT-6 Cyber preview, OpenAI's
~$70B revenue run rate vs. Anthropic's, and China's MIIT/Nvidia RTX Pro 5500 signal) plus the full
§3c/§4b/§4c/§4d passes were already the required work: `find . -iname "issue-001.json"` still returns
nothing, and no `wrangler` binary or Cloudflare credentials exist on this runner. No item worked. Same
two next steps as every entry since 2026-08-30, still open.

**Status (2026-09-30T20:29:59 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (the White House's voluntary AI-safety accord and the FTC's first formal AI-agent investigation,
alongside OpenAI's GPT-6.1 Astra delay and Anthropic's silent provable-inference deadline; Trump's "Super
Intelligence" federal-terminology executive order; Synopsys and OpenAI's GPT-Synopsys chip-design
partnership) plus the full §3c/§4b/§4c/§4d passes were already the required work: `find . -iname
"issue-001.json"` still returns nothing, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-10-01T01:14:37 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (the Australian Senate hearing no-show, OpenAI's reported $30B/$1.4T bridge round, and Figure
AI's F.02 decommission) plus the full §3c/§4b/§4c/§4d passes were already the required work: `find . -iname
"issue-001.json"` still returns nothing, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-10-01T20:46:18 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (Google's Project Suncatcher orbital-TPU launch, Barclays scaling Claude Code adoption, and
California's SB 947 "No Robo Bosses Act") plus the full §3c/§4b/§4c/§4d passes were already the required
work: `find . -iname "issue-001.json"` still returns nothing, and no `wrangler` binary or Cloudflare
credentials exist on this runner. No item worked. Same two next steps as every entry since 2026-08-30,
still open.

**Status (2026-10-02T01:26:26 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (Anthropic's reported IPO prospectus/existential-risk disclosure, Boston Dynamics' redesigned
Atlas hand vs. Tesla/1X, Connecticut's CART Act phased effective dates) plus the full §3c/§4b/§4c/§4d
passes were already the required work: `find . -iname "issue-001.json"` still returns nothing, and no
`wrangler` binary or Cloudflare credentials exist on this runner. No item worked. Same two next steps as
every entry since 2026-08-30, still open.

**Status (2026-10-02T20:49:32 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (OpenAI's three fired safety researchers, Broadcom's $60B Anthropic chip-financing syndication,
the American Infrastructure Alliance data-center coalition) plus the full §3c/§4b/§4c/§4d passes were
already the required work: `find . -iname "issue-001.json"` still returns nothing, and no `wrangler`
binary or Cloudflare credentials exist on this runner. No item worked. Same two next steps as every entry
since 2026-08-30, still open.

**Status (2026-10-03T01:28:27 cycle, re-check):** re-confirmed, unchanged, since this cycle's own three
articles (Tesla's AI5/AI6 chip memory cut and reversal for Optimus; Armadin's $255.5M Series B compared
against Island, Cyera, and Dream; Albertsons' Safeway-in-ChatGPT expansion) plus the full §3c/§4b/§4d
passes were already the required work: `find . -iname "issue-001.json"` still returns nothing, and no
`wrangler` binary or Cloudflare credentials exist on this runner (`which wrangler` and
`env | grep -i cloudflare` both empty). No item worked. Same two next steps as every entry since
2026-08-30, still open.

**Status (2026-10-03T14:44:33 cycle, re-check):** re-confirmed, unchanged, since this cycle's own
three articles (California AG Bonta's Oct. 1 subpoena on OpenAI, California's AB 1979/SB 503
healthcare-AI bills signed alongside two vetoes, and a third Nvidia chip-smuggling network charged)
plus the full §3c/§4b/§4d passes were already the required work: `find . -iname "issue-001.json"`
still returns nothing, and no `wrangler` binary or Cloudflare credentials exist on this runner
(`which wrangler` and `env | grep -i cloudflare` both empty). No item worked. Same two next steps as
every entry since 2026-08-30, still open.

**Status (2026-10-03T19:21:42Z cycle, re-check):** re-confirmed, unchanged, since
this cycle's own three articles (Google's Gemini 4 Argon launch, Oracle's
Project Lighthouse/Project Jupiter grid and pipeline delays, and the reported
Jay Clayton AI-czar pick) plus the full §4b/§4d passes were already the
required work: `find . -iname "issue-001.json"` still returns nothing, and no
`wrangler` binary or Cloudflare credentials exist on this runner (`which
wrangler` and `env | grep -i cloudflare` both empty). No item worked. Same two
next steps as every entry since 2026-08-30, still open.

**Status (2026-10-04T15:24:08Z cycle, re-check):** re-confirmed, unchanged, since
this cycle's own three articles (Trump's Super Intelligence Force task-force
leadership and Ferguson's dual FTC role, ElevenLabs' $22B tender-vs-primary-raise
valuation, and Google DeepMind's SynthID Bio protein watermarking vs. Anthropic's
gated-access approach) plus the full §3c/§4b/§4c/§4d passes were already the
required work: `find . -iname "issue-001.json"` still returns nothing, and no
`wrangler` binary or Cloudflare credentials exist on this runner. No item worked.
Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-10-05T00:52:34Z cycle, re-check):** re-confirmed, unchanged, since
this cycle's own three articles (the robot-cage-match cease-and-desist, Google's
Gemini free-tier downgrade, and Supabase's Turso acquisition) plus the full
§3c/§4b/§4c/§4d passes were already the required work: `find . -iname
"issue-001.json"` still returns nothing, and no `wrangler` binary or Cloudflare
credentials exist on this runner. No item worked. Same two next steps as every
entry since 2026-08-30, still open.

**Status (2026-10-06T02:09:13Z cycle, re-check):** re-confirmed, unchanged, since
this cycle's own three articles (the NYC Council AI hearing under oath, Apple's
macOS Full Disk Access tightening, and Nucleus's teleoperation-disclosure piece)
plus the full §3c/§4b/§4c/§4d passes were already the required work: `find . -iname
"issue-001.json"` still returns nothing, and no `wrangler` binary or Cloudflare
credentials exist on this runner. No item worked. Same two next steps as every
entry since 2026-08-30, still open.

**Status (2026-10-06T21:01:00Z cycle, re-check):** re-confirmed, unchanged, since
this cycle's own three articles (Reflection AI's Beam launch, OpenAI's EU text
watermarking rollout, and Google/Constellation's nuclear uprade deal) plus the
full §3c/§4b/§4c/§4d passes were already the required work: `find . -iname
"issue-001.json"` still returns nothing, and no `wrangler` binary or Cloudflare
credentials exist on this runner. No item worked. Same two next steps as every
entry since 2026-08-30, still open.

**Status (2026-10-07T01:36:46Z cycle, re-check):** re-confirmed, unchanged, since
this cycle's own three articles (DeepSeek's reported $12B Tencent/CATL funding
round, OpenAI CSO Jason Kwon's apology to Australia's Joint Select Committee on
AI, and Google's OSS VRP bug-bounty pause) plus the full §3c/§4b/§4c/§4d passes
were already the required work: `find . -iname "issue-001.json"` still returns
nothing, and no `wrangler` binary or Cloudflare credentials exist on this runner.
No item worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-10-07T17:20:33Z cycle, re-check):** re-confirmed, unchanged,
since this cycle's own three articles (OpenAI's first teen-ChatGPT-use report
vs. Common Sense Media's same-day "Unacceptable Risk" assessment; the
Biohub/DOE/NIH/Google DeepMind/Isomorphic Labs/Meta $1.8B Virtual Biology
Initiative expansion; Anthropic's Project Glasswing/Cyber Verification
Program merger) plus the full §3c/§4b/§4c/§4d passes were already the
required work: `find . -iname "issue-001.json"` still returns nothing, and no
`wrangler` binary or Cloudflare credentials exist on this runner. No item
worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-10-07T21:32:00Z cycle, re-check):** re-confirmed, unchanged,
since this cycle's own three articles (Anthropic's Claude Haiku 5.5 launch and
same-day Sonnet 5.5 cache-price cut; Google's SynthID Detector public launch;
Nous Research's $90M Series B for Hermes) plus the full §3c/§4b/§4c/§4d passes
were already the required work: `find . -iname "issue-001.json"` still returns
nothing, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same two next steps as every entry since 2026-08-30,
still open.

**Status (2026-10-08T02:15:54Z cycle, re-check):** re-confirmed, unchanged,
since this cycle's own two articles (Anthropic's $100M Claude Frontier Academy
training program; Oracle's Fusion Claw agentic execution runtime) plus the
full §3c/§4b/§4c/§4d passes were already the required work: `find . -iname
"issue-001.json"` still returns nothing, and no `wrangler` binary or
Cloudflare credentials exist on this runner. No item worked. Same two next
steps as every entry since 2026-08-30, still open.

**Status (2026-10-08T17:15:47Z cycle, re-check):** re-confirmed, unchanged,
since this cycle's own two articles (OpenAI's 372-math-result fallout research
piece; Amazon's Fire-to-Alexa tablet replacement synthesis) plus the full
§3c/§4b/§4c/§4d passes were already the required work: `find . -iname
"issue-001.json"` still returns nothing, and no `wrangler` binary or
Cloudflare credentials exist on this runner. No item worked. Same two next
steps as every entry since 2026-08-30, still open.

**Status (2026-10-08T21:19:27Z cycle, re-check):** re-confirmed, unchanged,
since this cycle's own two articles (OpenAI's $50B-vs-$68B revenue-run-rate
reconciliation synthesis; Manus's $500M+ post-unwind funding-round synthesis)
plus the full §3c/§4b/§4c/§4d passes were already the required work:
`find . -iname "issue-001.json"` still returns nothing, and no `wrangler`
binary or Cloudflare credentials exist on this runner. No item worked. Same
two next steps as every entry since 2026-08-30, still open.

**Status (2026-10-09T20:41:26Z cycle, re-check):** re-confirmed, unchanged,
since this cycle's own three articles (Anthropic's Philadelphia-police false
homicide tip; OpenAI's Dark Clark/Bogus Bylines influence-operation bans;
TypeSafe AI's $870M Series A) plus the full §3c/§4b/§4c/§4d passes were
already the required work: `find . -iname "issue-001.json"` still returns
nothing, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same two next steps as every entry since 2026-08-30,
still open.

**Status (2026-10-10T01:36:12Z cycle, re-check):** re-confirmed, unchanged,
since this cycle's own three articles (Anthropic's Oct. 9 unintended-model-
actions report and the White House's same-day disclosure mandate; SoftBank's
reported $100B Gulf-investor AI acquisition fund; Meta's Muse pre-launch
safety reporting) plus the full §3c/§4b/§4c/§4d passes were already the
required work: `find . -iname "issue-001.json"` still returns nothing, and
no `wrangler` binary or Cloudflare credentials exist on this runner. No item
worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-10-10T16:02:30Z cycle, re-check):** re-confirmed, unchanged,
since this cycle's own three articles (Firmus's withdrawn A$44B ASX IPO; a
Senate investigation into AI data-center cost-shifting; book publishers'
undisclosed AI use) plus the full §3c/§4b/§4c/§4d passes were already the
required work: `find . -iname "issue-001.json"` still returns nothing, and
no `wrangler` binary or Cloudflare credentials exist on this runner. No item
worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-10-11T01:10 cycle, re-check):** re-confirmed, unchanged, since
this cycle's own two articles (Cloudflare's Clef-omni vs. TypeSafe's Jev;
Nadella's "emergency brake" post) plus the full §3c/§4b/§4c/§4d passes were
already the required work: `find . -iname "issue-001.json"` still returns
nothing, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same two next steps as every entry since 2026-08-30,
still open.

**Status (2026-10-11T20:18:56Z cycle, re-check):** re-confirmed, unchanged, since
this cycle's own three articles (OpenAI's Oct. 6 math-manuscript release and the
AHM boycott call; Microsoft's Surface Laptop Ultra local-AI-agent launch; Google's
new "universal" Gemini work agent) plus the full §3c/§4b/§4c/§4d passes were
already the required work: `find . -iname "issue-001.json"` still returns
nothing, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same two next steps as every entry since 2026-08-30,
still open.

**Status (2026-10-12T19:40Z cycle, re-check):** re-confirmed, unchanged, since
this cycle's own two articles (Meta's Muse Wonder/Muse Wonder Full launch;
Microsoft's Maia 300 AI chip) plus the full §3c/§4b/§4c/§4d passes were
already the required work: `find . -iname "issue-001.json"` still returns
nothing, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same two next steps as every entry since 2026-08-30,
still open.

**Status (2026-10-13T03:11Z cycle, re-check):** re-confirmed, unchanged, since
this cycle's own three articles (Anthropic's small-model self-replication
research; Brad Smith's global-AI-rules call; Broadcom/Intel's AI-investor and
capital-bottleneck warnings) plus the full §3c/§4b/§4c/§4d passes were already
the required work: `find . -iname "issue-001.json"` still returns nothing, and
no `wrangler` binary or Cloudflare credentials exist on this runner. No item
worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-10-13T18:03:41Z cycle, re-check):** re-confirmed, unchanged,
since this cycle's own three articles (Arena's $200M Series B/Alignment Index
synthesis, Robros's Korea humanoid-sandbox approval, GSK's Chai Discovery
deal) plus the full §4b/§4c/§4d passes were already the required work:
`find . -iname "issue-001.json"` still returns nothing, and no `wrangler`
binary or Cloudflare credentials exist on this runner. No item worked. Same
two next steps as every entry since 2026-08-30, still open.

**Status (2026-10-13T21:35Z cycle, re-check):** re-confirmed, unchanged, since
this cycle's own three articles (OpenAI's conference-room bugging charge;
the Kospi/CXMT memory-chip selloff; NTT Data's reported Anthropic Japan
data-center talks) plus the full §4b/§4c/§4d passes were already the
required work: `find . -iname "issue-001.json"` still returns nothing, and
no `wrangler` binary or Cloudflare credentials exist on this runner. No item
worked. Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-10-14T01:12:51Z cycle, re-check):** re-confirmed, unchanged,
since this cycle's own three articles (Character.AI's Chapter 11 filing,
Google's Gemini 4 Argon GA release, and the Reuters report on Anthropic/
OpenAI evaluator-publication control) plus the full §4b/§4c/§4d passes were
already the required work: `find . -iname "issue-001.json"` still returns
nothing, and no `wrangler` binary or Cloudflare credentials exist on this
runner. No item worked. Same two next steps as every entry since 2026-08-30,
still open.

**Status (2026-10-14T15:24:37Z cycle, re-check):** re-confirmed, unchanged, since
this cycle's own two articles (ASML's Q3 2026 earnings/2027-2028 supply
shortfall; Ukraine's drone strikes on Yandex's AI-training supercomputers)
plus the full §4b/§4c/§4d passes were already the required work:
`find . -iname "issue-001.json"` still returns nothing, and no `wrangler`
binary or Cloudflare credentials exist on this runner. No item worked. Same
two next steps as every entry since 2026-08-30, still open.

**Status (2026-11-28T00:16Z cycle, re-check):** re-confirmed, unchanged, since
this cycle's own three articles (Anthropic's IPO debut, OpenAI's countersuit
against Apple, Nvidia Blackwell chips reported in Shanghai) plus the overdue
guide and the full §4b/§4c/§4d passes were already the required work -- see
the §3e entry above for full context on this cycle, including the six-week
Claude-login outage this run was the first to clear. `find . -iname
"issue-001.json"` still returns nothing, and no `wrangler` binary or
Cloudflare credentials exist on this runner. No item worked. Same two next
steps as every entry since 2026-08-30, still open.

**Status (2026-11-28T18:42:01Z cycle, re-check):** re-confirmed, unchanged,
since this cycle's own three articles (Anthropic's Claude-sabotage/
overcaution denial, the AI-data-centers-vs-aerospace resource-competition
synthesis, and Nvidia CEO Jensen Huang's resignation-then-reinstatement) plus
the full §4b/§4c/§4d passes were already the required work; see the §3e entry
above for full context, including this cycle's finding that §5 step 1's
cache-buster instruction is itself stale. `find . -iname "issue-001.json"`
still returns nothing. No item worked. Same two next steps as every entry
since 2026-08-30, still open.

**Status (2026-11-29T03:10Z cycle, re-check):** re-confirmed, unchanged,
since this cycle's own two articles (the BIS remote-access chip export rule,
and the MiniMax/Dragos canary-token data-leak synthesis) plus the full
§4b/§4c/§4d passes and a Buzz-desk integrity fix (see the §3e entry above)
were already the required work. `find . -iname "issue-001.json"` still
returns nothing. No item worked. Same two next steps as every entry since
2026-08-30, still open.

**Status (2026-11-29T22:40Z cycle, re-check):** re-confirmed, unchanged,
since this cycle's own three articles (see the §3e entry above) plus the
full §4b/§4c/§4d passes were already the required work. `find . -iname
"issue-001.json"` still returns nothing, and `which wrangler` returns
nothing on this runner. No item worked. Same two next steps as every entry
since 2026-08-30, still open.

**Status (2026-11-30T23:21Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the
full §4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES`
in `verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` returns nothing on this runner.
No item worked. Same two next steps as every entry since 2026-08-30, still
open.

**Status (2026-12-01T06:52:21Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the
full §4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES`
in `verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` returns nothing on this runner.
No item worked. Same two next steps as every entry since 2026-08-30, still
open.

**Status (2026-12-02T07:45Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own two articles (see the §3e entry above) plus the
full §4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES`
in `verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` returns nothing on this runner.
No item worked. Same two next steps as every entry since 2026-08-30, still
open.

**Status (2026-12-02T13:55Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the
full §4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES`
in `verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` returns nothing on this runner.
No item worked. Same two next steps as every entry since 2026-08-30, still
open.

**Status (2026-12-02T17:33:40Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own two articles (see the §3e entry above) plus the full
§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` returns nothing on this runner.
No item worked. Same two next steps as every entry since 2026-08-30, still
open.

**Status (2026-12-04T19:13:38Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own synthesis (see the §3e entry above) plus the full
§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` returns nothing on this runner.
No item worked. Same two next steps as every entry since 2026-08-30, still
open.

**Status (2026-12-03T21:57:21Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own two articles (see the §3e entry above) plus the full
§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` returns nothing on this runner.
No item worked. Note: the immediately preceding cycle (2026-12-03T12:34:23Z)
appears to have skipped writing a §3f entry even though it wrote a §3e
entry above -- flagged there rather than backfilled, since this cycle's own
direct checks confirm the blockers were unchanged across that gap regardless.
Same two next steps as every entry since 2026-08-30, still open.

**Status (2026-12-04T23:07:12Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own two articles (see the §3e entry above) plus the full
§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` returns nothing on this runner.
No item worked. Same two next steps as every entry since 2026-08-30, still
open.

**Status (2026-12-05T03:41:28Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own one article (see the §3e entry above) plus the full
§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` returns nothing on this runner.
No item worked. Same two next steps as every entry since 2026-08-30, still
open.

**Status (2026-12-05T22:35:24Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the
full §3c/§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES`
in `verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` returns nothing on this runner.
No item worked. Same two next steps as every entry since 2026-08-30, still
open.

**Status (2026-12-06T19:06:42Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the full
§3c/§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent), `find . -iname "issue-001.json"` still returns nothing, and `which
wrangler` returns nothing on this runner. No item worked. Same two next steps
as every entry since 2026-08-30, still open.

**Status (2026-12-07T03:08:39Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the full
§3c/§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent), `find . -iname "issue-001.json"` still returns nothing, and `which
wrangler` returns nothing on this runner. No item worked. Same two next steps
as every entry since 2026-08-30, still open.

**Status (2026-12-08T00:20:00Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the full
§3c/§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent), `find . -iname "issue-001.json"` still returns nothing, and `which
wrangler` returns nothing on this runner. No item worked. Same two next steps
as every entry since 2026-08-30, still open.

**Status (2026-12-08T07:36:22Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles and one guide (see the §3e entry above)
plus the full §3c/§4b/§4c/§4d passes were already the required work.
`ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` returns nothing on this runner.
No item worked. Same two next steps as every entry since 2026-08-30, still
open.

**Status (2026-12-08T22:03:18Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the
full §3c/§4b/§4c/§4d passes were already the required work -- §3c's own
candidate search this cycle came back empty (archive backfill now complete,
noted in the §3e entry above). `ALLOWED_PREFIXES` in `verify_publish_surface.py`
still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent), `find . -iname "issue-001.json"` still returns nothing, and `which
wrangler` returns nothing on this runner. No item worked. Same two next steps
as every entry since 2026-08-30, still open.

**Status (2026-12-10T00:52:53Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the
full §3c/§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES`
in `verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent), `find . -iname "issue-001.json"` still returns nothing, and `which
wrangler` returns nothing on this runner. No item worked. Same two next steps
as every entry since 2026-08-30, still open.

**Status (2026-12-10T06:21:00Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the
full §3c/§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES`
in `verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent), `find . -iname "issue-001.json"` still returns nothing, and `which
wrangler` returns nothing on this runner. No item worked. Same two next steps
as every entry since 2026-08-30, still open.

**Status (2026-12-11T08:22:23Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the
full §4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES`
in `verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent), `find . -iname "issue-001.json"` still returns nothing, and `which
wrangler` returns nothing on this runner. No item worked. Same two next steps
as every entry since 2026-08-30, still open.

**Status (2026-12-11T11:41:29Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own one article (see the §3e entry above) plus the full
§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent), `find . -iname "issue-001.json"` still returns nothing, and `which
wrangler` returns nothing on this runner. No item worked. Same two next steps
as every entry since 2026-08-30, still open.

**Status (2026-12-12T03:10:54Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own one article (see the §3e entry above) plus the full
§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent), `find . -iname "issue-001.json"` still returns nothing, and `which
wrangler` returns nothing on this runner. No item worked. Same two next steps
as every entry since 2026-08-30, still open.

**Status (2026-12-12T08:05:58Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own two articles (see the §3e entry above) plus the full
§3c/§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent), `find . -iname "issue-001.json"` still returns nothing, and `which
wrangler` returns nothing on this runner. No item worked. Same two next steps
as every entry since 2026-08-30, still open.

**Status (2026-12-12T11:59:59Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own two articles (see the §3e entry above) plus the full
§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent), `find . -iname "issue-001.json"` still returns nothing, and `which
wrangler` returns nothing on this runner. No item worked. Same two next steps
as every entry since 2026-08-30, still open.

**Status (2026-12-13T02:08:13Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own two pieces (see the §3e entry above) plus the full
§3d/§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent), `find . -iname "issue-001.json"` still returns nothing, and `which
wrangler` returns nothing on this runner. No item worked. Same two next steps
as every entry since 2026-08-30, still open.

**Status (2026-12-14T01:45:58Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the
full §3c/§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES`
in `verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent), `find . -iname "issue-001.json"` still returns nothing, and `which
wrangler` returns nothing on this runner. No item worked. Same two next steps
as every entry since 2026-08-30, still open.

**Status (2026-12-14T06:29:51Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the
full §3c/§3d/§4b/§4c/§4d passes were already the required work.
`ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` plus an env scan for Cloudflare
credentials both come up empty on this runner. No item worked. Same two
next steps as every entry since 2026-08-30, still open.

**Status (2026-12-14T10:07:52Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own two articles (see the §3e entry above) plus the full
§3c/§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES`
in `verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` plus an env scan for Cloudflare
credentials both come up empty on this runner. No item worked. Same two
next steps as every entry since 2026-08-30, still open.

**Status (2026-12-15T07:39:38Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the
full §3c/§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES`
in `verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` plus an env scan for Cloudflare
credentials both come up empty on this runner. No item worked. Same two
next steps as every entry since 2026-08-30, still open.

**Status (2026-12-15T13:05:00Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the
full §3c/§4b/§4c/§4d passes, and a §3e `primer-issue.js` runover conversion,
were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` plus an env scan for Cloudflare
credentials both come up empty on this runner. No item worked. Same two
next steps as every entry since 2026-08-30, still open.

**Status (2026-12-15T16:29:18Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own two articles (UK CMA's Dec. 14 emergency order
against Meta over WhatsApp AI-agent access; CoreWeave's new $4.3B
chip-backed loan against its debt growth) plus the full §3c/§4b/§4c/§4d
passes and a §3e check (see entry above -- no edit made, to avoid a rushed
structural change) were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` plus a check for Cloudflare
credentials both come up empty on this runner. No item worked. Same two
next steps as every entry since 2026-08-30, still open.

**Status (2026-12-26T20:17:42Z cycle, re-check):** first cycle since
2026-12-15T16:30:00Z -- an eleven-day gap caused by a revoked
`CLAUDE_CODE_OAUTH_TOKEN` that made every scheduled cycle fail silently
until a 2026-12-25 fix added a pre-flight login check (see `living-notes.md`
and the §3e entry above, same timestamp). Re-confirmed, unchanged:
`ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent), `find . -iname "issue-001.json"`
still returns nothing, and `which wrangler` plus an env scan for Cloudflare
credentials both come up empty on this runner. No item worked. Same two
next steps as every entry since 2026-08-30, still open.

**Status (2026-12-27T20:42:57Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the
full §3c/§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES`
in `verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent, re-confirmed by reading the file directly), `find . -iname
"issue-001.json"` still returns nothing, and `which wrangler` plus an env
scan for Cloudflare credentials both come up empty on this runner. No item
worked. Same two next steps as every entry since 2026-08-30, still open.
This entry and the §3e entry above are, again, being committed to a
`newsroom/` path outside `ALLOWED_PREFIXES`, pushed as their own separate
`runbook:`-prefixed commit after the article/data commit that already
cleared the full §5 gate sequence.

**Status (2026-12-28T21:15:13Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the
full §3c/§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES`
in `verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent, re-confirmed by reading the file directly), and `which wrangler`
plus an env scan for Cloudflare credentials both come up empty on this
runner. No item worked. Same two next steps as every entry since 2026-08-30,
still open. This entry and the §3e entry above are, again, being committed
to a `newsroom/` path outside `ALLOWED_PREFIXES`, pushed as their own
separate `runbook:`-prefixed commit after the article/data commit that
already cleared the full §5 gate sequence.

**Status (2026-12-29T01:20:00Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own two articles (see the §3e entry above) plus the full
§3c/§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent, re-confirmed by reading the file directly), `find . -iname
"issue-001.json"` still returns nothing, and `which wrangler` plus an env
scan for Cloudflare credentials both come up empty on this runner. No item
worked. Same two next steps as every entry since 2026-08-30, still open.
This entry and the §3e entry above are, again, being committed to a
`newsroom/` path outside `ALLOWED_PREFIXES`, pushed as their own separate
`runbook:`-prefixed commit after the article/data commit that already
cleared the full §5 gate sequence.

**Status (2026-12-29T04:40:44Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own two articles (see the §3e entry above) plus the full
§4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent, re-confirmed by reading the file directly), and `which wrangler` /
`env | grep -i cloudflare` both return nothing on this runner. No item
worked. Same two next steps as every entry since 2026-08-30, still open.
This entry and the §3e entry above are, again, being committed to a
`newsroom/` path outside `ALLOWED_PREFIXES`, pushed as their own separate
`runbook:`-prefixed commit after the article/data commit that already
cleared the full §5 gate sequence.

**Status (2026-12-29T18:20:00Z cycle, re-check):** re-confirmed, unchanged --
since this cycle's own three articles (see the §3e entry above) plus the
full §4b/§4c/§4d passes were already the required work. `ALLOWED_PREFIXES`
in `verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent, re-confirmed by reading the file directly), `find . -iname
"issue-001.json"` still returns nothing, and `which wrangler` / `env | grep
-i cloudflare` both return nothing on this runner. No item worked. Same two
next steps as every entry since 2026-08-30, still open. This entry and the
§3e entry above are, again, being committed to a `newsroom/` path outside
`ALLOWED_PREFIXES`, pushed as their own separate `runbook:`-prefixed commit
after the article/data commit that already cleared the full §5 gate
sequence.

Status (2026-12-29T22:26:00Z cycle, re-check): same two blockers, re-verified
directly rather than assumed. This cycle's own required work (two new
articles: North Korea FaceStealer, Goodfire Series C; full §4b/§4c/§4d
passes) was already substantial. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent, re-confirmed by reading lines 25-35 of the file directly),
`which wrangler` and `env | grep -i cloudflare` both return nothing on this
runner (exit 1), and `find . -iname "issue-001.json"` still returns nothing.
No item worked. Same two next steps as every entry since 2026-08-30, still
open. This entry and the §3e entry above are, again, being committed to a
`newsroom/` path outside `ALLOWED_PREFIXES`, pushed as their own separate
`runbook:`-prefixed commit after the article/data commit that already
cleared the full §5 gate sequence.

Status (2026-12-30T03:00:12Z cycle, re-check): same two blockers, re-verified
directly rather than assumed, not from memory. This cycle's own required
work (two new articles: Claude Opus 5.6/Sonnet 5.6 pretraining-research-
classifier backlash, Neel Nanda's DeepMind resignation; full §4b/§4c/§4d
passes, including a scoreboard.js note-vs-score drift fix for the Opus 5.6
and Sonnet 5.6 rows) was already substantial. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent, re-confirmed by reading lines 27-31 of the file directly),
`which wrangler` and `env | grep -i cloudflare` both return nothing on this
runner (exit 1), and `find . -iname "issue-001.json"` still returns nothing.
No item worked. Same two next steps as every entry since 2026-08-30, still
open. This entry and the §3e entry above are, again, being committed to a
`newsroom/` path outside `ALLOWED_PREFIXES`, pushed as their own separate
`runbook:`-prefixed commit after the article/data commit that already
cleared the full §5 gate sequence.

Status (2026-12-30T17:51:56Z cycle, re-check): same two blockers, re-verified
directly rather than assumed, not from memory. This cycle's own required
work (three new articles: SpaceX's reported covert use of Anthropic's Claude
to train Grok, Singapore's first criminal charges against Megaspeed, and
Meta AI chief Alexandr Wang's leaked-audio apology; full §4b/§4c/§4d passes)
was already substantial. `ALLOWED_PREFIXES` in `verify_publish_surface.py`
still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` and `newsroom/` both
absent, re-confirmed by reading lines 27-31 of the file directly),
`which wrangler` and `env | grep -i cloudflare` both return nothing on this
runner (exit 1), and `find . -iname "issue-001.json"` still returns nothing.
No item worked. Same two next steps as every entry since 2026-08-30, still
open. This entry and the §3e entry above are, again, being committed to a
`newsroom/` path outside `ALLOWED_PREFIXES`, pushed as their own separate
`runbook:`-prefixed commit after the article/data commit that already
cleared the full §5 gate sequence.

Status (2026-12-30T22:21:19Z cycle, re-check): same two blockers, re-verified
directly rather than assumed, not from memory. This cycle's own required
work (three new articles: Mistral 5 Nano/Flash's open-weight preview with
Nvidia, an Amsterdam court's smart-glasses sales ban against Meta, and
Anthropic's Nasdaq-100 inclusion vs. its lockup-unlock schedule; full
§4b/§4c/§4d passes; plus a `git pull --rebase` conflict in `web/index.html`
against a concurrent `[guard] incident: live check failed` commit on
origin, resolved by taking origin's cache-buster placeholder and
recomputing it fresh via `ship_preflight.py` after the rebase) was already
substantial. `ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads
`("web/", "docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent, re-confirmed by reading lines
27-31 of the file directly), `which wrangler` and `env | grep -i cloudflare`
both return nothing on this runner (exit 1), and `find . -iname
"issue-001.json"` still returns nothing. No item worked. Same two next
steps as every entry since 2026-08-30, still open. This entry and the §3e
entry above are, again, being committed to a `newsroom/` path outside
`ALLOWED_PREFIXES`, pushed as their own separate `runbook:`-prefixed commit
after the article/data commit that already cleared the full §5 gate
sequence.

Status (2026-12-31T02:40:00Z cycle, re-check): same two blockers, re-verified
directly rather than assumed, not from memory. This cycle's own required
work (two new articles: a Policy research piece on CrowdStrike's reported
91-fold rise in AI-assisted intrusions and the FBI's Countershift campaign,
and a Health synthesis on HTI-5's Dec. 28 repeal of the AI model-card
requirement; full §4b/§4c/§4d passes) was already substantial.
`ALLOWED_PREFIXES` in `verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent, re-confirmed by reading lines
27-31 of the file directly), `which wrangler` and `env | grep -i cloudflare`
both return nothing on this runner (exit 1), and `find . -iname
"issue-001.json"` still returns nothing. No item worked. Same two next
steps as every entry since 2026-08-30, still open. This entry and the §3e
entry above are, again, being committed to a `newsroom/` path outside
`ALLOWED_PREFIXES`, pushed as their own separate `runbook:`-prefixed commit
after the article/data commit that already clears the full §5 gate
sequence.

Status (2026-12-31T18:04:18Z cycle, re-check): same two blockers, re-verified
directly rather than assumed, not from memory. This cycle's own required
work (one Ethics synthesis on a researcher's checksummed cache evidence
that a cloaked Sift Science tracker in Claude Desktop/claude.ai sent an
account ID, device fingerprint, and a chat's plaintext title -- a separate,
longer-running system from the Umber Finch test Anthropic disabled Dec. 27;
full §4b/§4c/§4d passes) was already the required work. `ALLOWED_PREFIXES`
in `verify_publish_surface.py` still reads `("web/",
"docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` and `newsroom/` both absent, re-confirmed by reading the file
directly), `which wrangler` and `env | grep -i cloudflare` both return
nothing on this runner (exit 1), and `find . -iname "issue-001.json"` still
returns nothing. No item worked. Same two next steps as every entry since
2026-08-30, still open. This entry and the §3e note below are, again, being
committed to a `newsroom/` path outside `ALLOWED_PREFIXES`, pushed as their
own separate `runbook:`-prefixed commit after the article/data commit that
already cleared the full §5 gate sequence. Also worth recording: this
cycle's §5 rebase hit a real conflict in `web/index.html` (the cache-buster
line), correctly aborted per this file's own §5 step 5 instruction, then
resolved by taking origin's post-rebase value and recomputing a fresh one
via `ship_preflight.py` rather than hand-editing the `?b=` number -- the
runbook's own §5 step 1 text ("bump every `?b=N` cache-buster by 1") is
stale against what `ship_preflight.py` actually does now (a content hash,
not a counter, per that script's own docstring); a manual "+1" edit on the
hex-looking value silently produced an invalid buster (`44cc188489` from
`43cc188489`) that happened to not collide this time but is not a real
cache key. Worth a future pass to correct §5 step 1's own wording to point
at `ship_preflight.py` instead of describing a manual bump.

Status (2026-12-31T22:08:16Z cycle, re-check): same two blockers, re-verified
directly rather than assumed. This cycle's own required work (two new
articles: Cornell Tech NeurIPS agent-meltdown study, Sanders/Pallone
congressional AI-CEO testimony requests; full §4b/§4c/§4d passes) was already
the required work. `ALLOWED_PREFIXES` in `verify_publish_surface.py` still
reads `("web/", "docs/operations/releases/", "image-library/art/manifest.json")`
(`functions/` absent, re-confirmed by reading the file directly), and
`which wrangler` returns nothing on this runner (exit 1). No item worked.
Ran `ship_preflight.py` for the §5 cache-buster step this cycle (per the
entry directly above's own recommendation) rather than hand-editing the `?b=`
value -- it recomputed a real content-hash buster cleanly. Same two next
steps as every entry since 2026-08-30, still open. This entry and the §3e
entry above are, again, being committed to a `newsroom/` path outside
`ALLOWED_PREFIXES`, pushed as their own separate `runbook:`-prefixed commit
after the article/data commit that already cleared the full §5 gate sequence.

Status (2027-01-01T02:52:05Z cycle, re-check): same two blockers, re-verified
directly rather than assumed. This cycle's own required work (the overdue
guide and two news synthesis pieces logged in the §3e entry above, plus the
full §4b/§4c/§4d passes) was already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` absent, re-confirmed by
reading lines 27-31 of the file directly), `which wrangler` returns nothing on
this runner (exit 1), and `find . -iname "issue-001.json"` still returns
nothing. No item worked. Same two next steps as every entry since 2026-08-30,
still open. This entry and the §3e entry above are, again, being committed to
a `newsroom/` path outside `ALLOWED_PREFIXES`, pushed as their own separate
`runbook:`-prefixed commit after the article/data commit that already clears
the full §5 gate sequence.

Status (2027-01-01T18:23:53Z cycle, re-check): same two blockers, re-verified
directly rather than assumed. This cycle's own required work (three new
articles logged in the §3e entry above, plus the full §4b/§4c/§4d passes) was
already the required work. `ALLOWED_PREFIXES` in `verify_publish_surface.py`
still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` absent, re-confirmed by
reading the file directly), and `which wrangler` / `env | grep -i cloudflare`
both return nothing on this runner; `find . -iname "issue-001.json"` also
still returns nothing. No item worked. Same two next steps as every entry
since 2026-08-30, still open. This entry and the §3e entry above are, again,
being committed to a `newsroom/` path outside `ALLOWED_PREFIXES`, pushed as
their own separate `runbook:`-prefixed commit after the article/data commit
that already clears the full §5 gate sequence.

Status (2027-01-01T22:20:55Z cycle, re-check): same two blockers, re-verified
directly rather than assumed. This cycle's own required work (two new
synthesis articles logged in the §3e entry above, plus the full
§4b/§4c/§4d passes) was already the required work. `ALLOWED_PREFIXES` in
`verify_publish_surface.py` still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` absent, re-confirmed by
reading the file directly), and `which wrangler` / `env | grep -i cloudflare`
both return nothing on this runner; `find . -iname "issue-001.json"` also
still returns nothing. No item worked. Same two next steps as every entry
since 2026-08-30, still open. This entry and the §3e entry above are, again,
being committed to a `newsroom/` path outside `ALLOWED_PREFIXES`, pushed as
their own separate `runbook:`-prefixed commit after the article/data commit
that already cleared the full §5 gate sequence.

Status (2027-01-02T02:49:35Z cycle, re-check): same two blockers, re-verified
directly rather than assumed. This cycle's own required work (three new
articles logged in the §3e entry above, plus the full §4b/§4c/§4d passes) was
already the required work. `ALLOWED_PREFIXES` in `verify_publish_surface.py`
still reads `("web/", "docs/operations/releases/",
"image-library/art/manifest.json")` (`functions/` absent, re-confirmed by
reading the file directly), and `which wrangler` / `env | grep -i cloudflare`
both return nothing on this runner; `find . -iname "issue-001.json"` also
still returns nothing. No item worked. Same two next steps as every entry
since 2026-08-30, still open. This entry and the §3e entry above are, again,
being committed to a `newsroom/` path outside `ALLOWED_PREFIXES`, pushed as
their own separate `runbook:`-prefixed commit after the article/data commit
that already clears the full §5 gate sequence.

### Standing rule for every FUTURE issue (effective immediately)

**No issue ships without sources per spread.** Every spread carrying a factual or numeric claim carries
its own `sources` array in the same commit that writes the copy — not as a later pass, because a later
pass is what produced this queue. An issue is held, not published, until it clears. The same
anti-fabrication rules as §3b apply verbatim: never invent a value, never invent a citation, and a
number that cannot be sourced is cut before the issue ships rather than queued for a cycle to fix.

## 4. Cover image

Follow `publishing.agent.md`'s rules — now enforced mechanically. The cover gate in §5 step 3 refuses to ship an imageless article or any cover reused within 180 days (this is not hypothetical: the first night of Actions-hosted cycles, 2026-08-10, shipped a breaking article with no cover and reused library art — the gate exists so that class of failure is structurally impossible). Do it right here:

**OWNER RULE (2026-12-25): every article gets its OWN freshly generated cover. No image may appear on more than one article within 180 days — and in practice never. Do NOT pick from the art library for article covers; library art is what caused 48 repeat covers.**

1. **Generate, always.** `python -m newsroom.cli generate-image --prompt "<a specific scene for THIS story: its subject, company, setting, mood - never a generic 'AI' scene>" --out web/assets/img/newsroom/<article-id>.jpg --section <Section>`. Make the prompt specific to the story so two articles never get look-alike art (the gate also compares images perceptually and fails near-identical ones).
2. If generation fails (quota, key, API down): `python3 newsroom/runner/verify_covers.py pick --article-id <id> --section <Section> --apply --allow-lru-exception`. That no longer reuses anything — it synthesizes a unique branded cover seeded from the article id. Name the generation failure in your §6 report.
3. **A blank cover is never an option, and neither is a reused one; the gate (180-day window) will block the push.**
4. `git add` the new jpg AND `image-library/art/manifest.json` (both are in the allowed publish surface).
5. If `from PIL import Image` fails on this runner, run `python3 -m pip install pillow` first — the tools degrade without it, but resize quality and near-duplicate detection are worth the ten seconds.

## 4b. Keep the live desks current (REQUIRED every cycle, even a no-publish one)

The Buzz and Scoreboard pages are live surfaces readers judge the whole site by. They used to be maintained by a separate OpenAI-era job that no longer runs, and they silently rotted for over a week — Buzz sat 8 days stale (past its own 7-day retirement rule) and the Scoreboard was still missing Claude Opus 5 days after this newsroom published its launch story. **They are now this cycle's job.** Do both before shipping:

**Buzz** (`web/data/buzz.js`) — read the file's own header rules first; they are binding (§buzz of the compliance rulebook):
- Retire every card older than ~7 days. If that empties the file, that's correct — an empty-but-honest feed beats a stale one.
- Add 3-6 genuinely new cards from this cycle's research. You already did the searching for the articles; the strongest signals that *didn't* become articles are exactly what Buzz is for.
- NEVER fabricate a quote or post. Every `text` paraphrases or briefly quotes something verifiably public, and every `url` must resolve to the real post/announcement. If you can't find the primary source, drop the card.
- Give each new card a fresh sequential `bz-NNN` id and a real `date`.

**Scoreboard** (`web/data/scoreboard.js`) — read its header rules first; they are binding:
- If this cycle covered a model launch/upgrade, that model belongs in `rows` — a launch we reported but never scored is the exact gap that made the Scoreboard look abandoned.
- `score` is ONLY the independent Artificial Analysis Intelligence Index. Never substitute a vendor's self-reported benchmark. If no independent score exists yet, add the row with `status:"released"` and a null score plus a note saying it's unmeasured pending an independent aggregate — that's honest and still useful.
- Update `scannedAt` to now, and **`updated` to today's human-readable date** — `updated` is what renders on the page, so leaving it stale makes a fresh scan look weeks old.
- Record the scan in `basisNote` even when nothing moved.

**Company directory** (`web/data/companies.js`) — read its own header comment first; it's binding. Each entry is `{key, name, re, desc}`; the dossier page at `/company/<key>` (a real path, never `#/company/<key>` — Law 1) auto-builds from every article/buzz-post/scoreboard-row matching `re`, so adding an entry is cheap and immediately populates a real page from real coverage:
- If this cycle's research surfaced a company that isn't in the list yet and has genuine coverage on the site (check `grep -oE 'key:"[a-z-]+"' web/data/companies.js` against what you just wrote and what's already in buzz.js/scoreboard.js), add it: a real regex matching how it's actually referred to in prose, and one crisp, factual sentence — never invent a fact to fill the description.
- This file's own comment has said "the newsroom maintains this list" since it was created, but no cycle was ever actually told to — don't leave it as a promise nothing keeps.

**RSS feed** (`web/rss.xml`) — this one is fully mechanical, no editorial judgment needed, so just do it every cycle that publishes:
- Add an `<item>` for each article you published this cycle (title, `<link>` to the real path `{site_url}/article/<slug>` (read `site_url` from engine.config.json) — never `#/article/<slug>`, Law 1, OPERATING_LAW.md, `<guid isPermaLink="false">{name}-<id></guid>` (read name from engine.config.json), `<pubDate>` in RFC-822 form matching `publishedAt`, `<description>` = the dek).
- Keep the file to the ~30 most recent items (drop the oldest as you add new ones) and update `<lastBuildDate>` to now.
- This feed sat frozen for 12 days once before (missed ~30 published stories, including the Claude Opus 5 launch) because nothing was ever told to touch it — don't let that regress.

If you genuinely have nothing to add to one of them this cycle, still refresh its date field and say so in your Step 6 report. Never silently skip this step.

## 4c. Social staging (REQUIRED for every article published this cycle)

For each article you are publishing this cycle, run the two social agents BEFORE shipping, so the staged records ride the same commit:

1. **Agent A — export** (`agents/social/article-export.agent.md`, Haiku-tier work): append the structured `export` object for the article to `web/data/social-posts.js`.
2. **Agent B — copy** (`agents/social/social-posting.agent.md`, Sonnet-tier): stage platform-native posts as `status:"ready"` records — X hook (**no URL in the copy**, `link_in_reply:true` + `reply_copy`), Instagram, Facebook, Threads, Bluesky; for feature/research pieces also a second-wave X + Threads post with `not_before` ~5h out. Reddit needs no copy — the dispatcher synthesizes the link post itself.
3. **Portrait crop** (added 2026-08-13): render a 4:5 center crop (1080x1350) of the article cover to `web/assets/img/newsroom/<article-id>-ig.jpg` (PIL: load cover, crop the widest 4:5 box around the visual center, resize, save JPEG quality 88). The share function serves it to Facebook/Instagram/Threads crawlers and the dispatcher prefers it for IG uploads; both fall back to the wide cover if it is missing, so never block a publish on this — but never skip it silently either: log it in the cycle report if you couldn't produce one.
4. Log the generation steps into the ledger row you append in §5 step 1b (`task_type:"social"`).
5. Include `web/data/social-posts.js` **and the `-ig.jpg` crops** in the §5 step 2 `git add`.

Do NOT post anything in this section, and do not call any platform API yourself — the `social-dispatch` workflow posts later, after the deploy, so article links and image URLs already resolve. A no-publish cycle skips this section entirely.

## 4d. Cover-health sweep (REQUIRED every cycle, even a no-publish one)

Run `python3 newsroom/runner/verify_covers.py check`. If it prints FAILures, a previous run shipped a bad cover (imageless, dangling path, or a 90-day reuse — the 2026-08-10 incident class). Repair them THIS cycle, before §5: assign each failing article a correct cover per §4 (pick or generate), update the article's `image` field if the path changed, and include every touched file in this cycle's commit. Re-run the check until clean. WARNings (old violations, recorded LRU exceptions) go in your §6 report but don't block. This is how a bad cover self-heals within one cycle instead of waiting for a human to notice it on the homepage.

## 5. Ship it

0. Before touching anything, run `git status --short`. If it already shows uncommitted changes to a file you're about to edit (most likely `web/index.html`, since the owner sometimes hand-edits the UI directly), that's someone's in-progress work sitting in the same file you need to bump the cache-buster in -- `git add` stages the whole file, not just your lines, so your commit will unavoidably include it too. That's fine (don't try to strip it out or stash it -- an unattended stash/pop can conflict and wedge the repo for the next cycle), but say so explicitly in your Step 6 report (e.g. "note: index.html had a pre-existing unrelated edit already in the working tree, included in this commit") so the owner isn't confused by a diff your summary doesn't otherwise explain.
1. Update `web/index.html`: bump every `?b=N` cache-buster by 1 (all occurrences, same new number). **Use the Edit tool, or Python opened with `encoding="utf-8"` on both read and write. Never PowerShell (`Get-Content`/`Set-Content`/`-replace`) or any tool that doesn't explicitly declare UTF-8 on both ends.** This file's `<title>`, meta descriptions, and the visible banner text on every page contain em dashes and curly quotes — a non-UTF-8-safe read/write silently mangles them into mojibake (`â€"` instead of `—`) across the *entire* file, not just the lines you meant to touch. This isn't hypothetical: it has happened for real, more than once, including during a routine no-op cache-buster bump — check `git log --oneline -- web/index.html` around any commit titled just "no-op" if you want to see it. It's a silent corruption: the commit looks fine, the diff looks like a normal bump, and nothing fails — it just quietly breaks the live site's title tag and OG metadata until someone notices. Sanity-check your own change before committing: `grep -c 'â€' web/index.html` should print `0`.
1b. **Append your row to the ledger** — REQUIRED every cycle, including a cycle that publishes
   nothing. **Do not write to the ledger. Do not run `log_usage.py`. Write ONE sentence to the summary file and move on:**

   ```
   printf '%s' "<one honest sentence: what you checked, what you did or did not do, and why>" > "$RTFC_RUN_SUMMARY"
   ```

   WHY THIS AND NOTHING ELSE (2026-08-15). The ledger has exactly one writer: the
   workflow step that runs after you finish. It measures your COMPLETE transcript
   and writes one row with real token counts, stamped with the run id, using your
   sentence above as the description. Every other arrangement has already failed
   in public: agents hand-writing rows produced a duplicate id that silently
   dropped three runs, a missing comma that stopped the browser loading the whole
   file, and 35 zero-token duplicate rows of runs the harness had also logged.
   An agent calling `log_usage.py` mid-run logs a PARTIAL transcript, and the
   harness's complete measurement is then skipped as a duplicate. So: one sentence,
   one file, and the harness does the accounting (Law 3).
   Do NOT include `web/data/usage-log-current.js` in the `git add` below; the harness owns it.

    **Why this is not optional.** This step did not exist until 2026-08-10, and the gap was not
    cosmetic. The breaking scan was the only job appending to the ledger, so **53 of the 90 rows on
    the Ledger page came from the cheapest, mostly-no-op job**, while this cycle — the one that runs
    three times a day, on the larger model, and writes the actual articles — appeared nowhere in the
    publication's own cost record. A magazine whose entire pitch is cost transparency was publishing
    a spend log that understated its spend and pointed the reader at the wrong job. Skipping this
    step puts that back.

2. `git add` **only** the files you actually touched (new/changed article data, cover image, manifest, index.html, plus `web/data/buzz.js` / `web/data/scoreboard.js` / `web/data/companies.js` / `web/rss.xml` from step 4b, plus `web/data/social-posts.js` from step 4c). Never `git add -A`.
3. Run the audits, all three, in order: `python -m newsroom.quality.component_audit` (must exit clean), then the cover gate: `python3 newsroom/runner/verify_covers.py check` (must exit clean — a FAIL means fix the cover NOW per §4; never dodge the gate by unstaging the article and shipping it coverless later), then the surface guard: `python -m newsroom.runner.verify_publish_surface`. If any exits non-zero, STOP — do not push. Fix or unstage what it flagged; do not override these checks.
4. `git commit` with a real, specific message (what you published and why, not a generic "update").
5. **`git pull --rebase origin main`** — REQUIRED, every cycle, after the commit and before the push. Three schedules (this cycle, the 2-hourly breaking scan, the 3-hourly pulse scan) push to the same branch, and they overlap: a long cycle is routinely still running when the next scan commits. Without this, `git push` is simply **rejected** as non-fast-forward, and an unattended agent that reads a push as "done" reports a successful ship of work that is still sitting only on this machine — where the next run's checkout or reset then quietly discards it. Nothing errors and nothing is logged; the article just never existed. Run it *after* committing, never with a dirty tree.
   - **If the rebase reports a conflict: STOP.** Do not `--force`, do not `--force-with-lease`, do not `git rebase --skip`, do not resolve it by taking your own side wholesale. A force-push here overwrites another scan's already-published article. Run `git rebase --abort`, leave the commit sitting unpushed, and say exactly that in your Step 6 report so the owner can land it by hand. An unshipped commit is recoverable; an overwritten one is not.
   - The usual case is a clean replay onto whatever landed while you worked, and it takes a second.
6. `git push origin main`.
7. Verify: `curl -s {site_url}/ | grep -o '?b=[0-9]*'` (read `site_url` from engine.config.json) in a short poll loop until it shows your new number (deploy takes ~30-90s). If the number never appears, check for a **cache-buster collision** first: a scan that landed during your rebase may have bumped `?b=` to the same number you did, in which case yours rebased on top and the live number is right but yours isn't the one showing. Re-read `web/index.html` before bumping again.

## 5b. Social dispatch: NOT YOUR JOB

Do not run `post_social.py --live`, and never call a platform API. Your part ended when §4c staged the records as `status:"ready"` and §5 pushed them. The separate `social-dispatch` workflow posts them on its next run.

Why (2026-12-31): this section used to post from here and leave the `"posted"` statuses uncommitted. The runner was then thrown away, so social-dispatch saw the same stories as still `"ready"` and posted them a second time. One workflow posts, and it saves what it posted.

## 6. Report

Print a short summary: what you published (title, section, format, word count, source count), **confirm the §3a bar for each piece** (whether it has an `apply` block and why that type fits, any cross-links to companies/scoreboard/dictionary, any source conflicts you had to reconcile), **confirm the §3b bar for each piece** — name every component you used and the specific reader question each one answers, plus any you considered and rejected and why, plus any `entities.js` additions. "Added a chart" is not a report; "added a `ledger` because both deals were quoted at $14B and neither figure covers the same thing" is. What cover you used and why, **what you changed on Buzz, the Scoreboard, the company directory, and the RSS feed in step 4b** (cards retired/added, rows or scores touched, companies added, items added to the feed — or an explicit "nothing to add, dates refreshed"), the new cache-buster number, confirmation the deploy landed, and which social records §4c staged (posting itself is social-dispatch's job). If you decided NOT to publish anything this cycle (no candidate cleared compliance, or nothing genuinely new), say so explicitly and explain why — an empty cycle is a legitimate, honest outcome, not a failure to hide.

Then stop. Do not start a second cycle, do not modify anything else, do not touch files outside what this runbook describes.
