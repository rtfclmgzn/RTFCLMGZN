// RTFCLMGZN — ISSUE 006 · "NOTHING TOO DANGEROUS" (December 2026) — METADATA STUB ONLY.
//
// This is what index.html loads for the issue CARD on #/magazine — cover, title, tagline,
// month, publish date, cost ledger, and how many spreads are inside. It carries no `spreads`
// array, because Issue 006 is a Plus issue. See issue-001-meta.js for the full rationale:
// anything under web/ is public forever, so a paid issue's pages must never live here.
//
// The spreads live in `functions/api/issue/_data/issue-006.json` and are served only by
// `GET /api/issue/issue-006` (200 for a session with plan === "plus", 402 otherwise).
//
// `spreadCount` is the spread count, not the page count — the reader derives the real page
// total itself once the payload arrives (a gatefold spread renders as two sheets), so the
// storefront card and the reader never quote two different sizes.
window.RTFC_MAGAZINE_ISSUES.push({
  id:"issue-006", number:6, format:"spread", access:"plus",
  title:"Nothing Too Dangerous",
  tagline:"December 2026, with hindsight — the month the labs said trust us, and their own reports said prove it",
  month:"2026-12", published:"2027-01-01T12:00:00Z",
  cover:{ image:"assets/img/i6-cover.jpg", art_status:"generated", palette:"ink & violet, warning-amber accent" },
  ledger:{ tokens:0, compute_cost_usd:1.70, images:50, note:"50 images generated through the house Nano Banana pipeline at $0.034 each; all placed. Writing and layout ran on a subscription seat, so there is no metered token figure to print." },
  spreadCount:72
});
