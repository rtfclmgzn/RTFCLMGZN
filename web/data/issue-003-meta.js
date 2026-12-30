// RTFCLMGZN — ISSUE 003 · "THE PLEDGE" (September 2026) — METADATA STUB ONLY.
//
// This is what index.html loads for the issue CARD on #/magazine — cover, title, tagline,
// month, publish date, cost ledger, and how many spreads are inside. It carries no `spreads`
// array, because Issue 003 is a Plus issue. See issue-001-meta.js for the full rationale:
// anything under web/ is public forever, so a paid issue's pages must never live here.
//
// The spreads live in `functions/api/issue/_data/issue-003.json` and are served only by
// `GET /api/issue/issue-003` (200 for a session with plan === "plus", 402 otherwise).
//
// `spreadCount` is the spread count, not the page count — the reader derives the real page
// total itself once the payload arrives (a gatefold spread renders as two sheets), so the
// storefront card and the reader never quote two different sizes.
window.RTFC_MAGAZINE_ISSUES.push({
  id:"issue-003", number:3, format:"spread", access:"plus",
  title:"The Pledge",
  tagline:"September, with hindsight — what the industry promised, and what it did instead",
  month:"2026-09", published:"2026-09-29T12:00:00Z",
  cover:{ image:"assets/img/i3-cover.jpg", art_status:"generated", palette:"ink & indigo, brake-lever amber accent" },
  ledger:{ tokens:0, compute_cost_usd:1.60, images:47, note:"47 images generated through the house Nano Banana pipeline at $0.034 each ($1.60); all 47 placed, both gatefolds chopped to the -1/-2 halves the reader loads. Writing and layout ran on a subscription seat, so there is no metered token figure to print." },
  spreadCount:71
});
