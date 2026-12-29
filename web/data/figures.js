// ============================================================================
// THE FIGURES REGISTER — every comparable number this newsroom has published,
// normalized to one unit per kind so any story can be ranked against the whole
// archive automatically.
//
// WHY THIS FILE EXISTS
// A human desk cannot hold 200 normalized figures in working memory, so it
// compares a new deal against whatever it happens to remember. This holds all
// of them permanently. The `rank` body component reads this file, sorts live,
// and renders "this is the Nth largest on record" — a claim that can never go
// stale, because nothing about the ordering is written down.
//
// MAINTENANCE (newsroom, every cycle)
//   - Publishing a story with a figure of an existing `kind`? Add it here in the
//     same cycle, then use a {"type":"rank"} block in the article.
//   - `value` MUST already be normalized to that kind's `unit`. Do the
//     conversion here, once, not in the article.
//   - `note` states the scope of the number, because same-unit does not mean
//     same-meaning: a 15-year lease-revenue total and a construction budget are
//     both "USD billions" and are not the same thing. Where two figures in one
//     kind measure different things, say so in `note` — that honesty is the
//     whole point of the component.
//   - NEVER add a figure this publication has not actually reported and sourced.
//     `slug` must be a real published article.
// ============================================================================
window.RTFC_FIGURES = {
  updated: "2026-10-03",

  // Per-kind display metadata. `unit` is the normalized unit every value in
  // that kind must already be expressed in.
  kinds: {
    "datacenter-capacity": {
      title: "Announced AI data-center capacity, ranked",
      sub: "Every capacity figure on record, normalized to megawatts. Contracted and optioned capacity are both listed and labelled — an option is not a commitment.",
      unit: " MW", dec: 0, noun: "capacity commitments",
      source: "Each figure as reported in the linked article, from that story's primary sources."
    },
    "infra-commitment-usd": {
      title: "AI infrastructure commitments, ranked",
      sub: "Headline dollar figures on record, in USD billions. Read the scope note on each: these numbers measure genuinely different things.",
      unit: "B", prefix: "$", dec: 1, noun: "commitments",
      source: "Each figure as reported in the linked article. Scope differs by deal — see the note on each entry."
    },
    "funding-raise-usd": {
      title: "AI funding raises, ranked",
      sub: "Capital actually raised in a closed round or listing, in USD billions. Asks and in-progress talks are excluded by definition.",
      unit: "B", prefix: "$", dec: 1, noun: "closed raises",
      source: "Each figure as reported in the linked article."
    },
    "valuation-usd": {
      title: "Valuations on record, ranked",
      sub: "In USD billions, at the moment reported. Closed prices only — an ask in active talks is not a valuation.",
      unit: "B", prefix: "$", dec: 0, noun: "valuations",
      source: "Each figure as reported in the linked article."
    }
  },

  items: [
    // ---- data-center capacity (MW) ----
    { id:"cap-openai-ohio", kind:"datacenter-capacity", value:10000,
      label:"OpenAI / SoftBank, Piketon OH (reported)", slug:"nvidia-openai-250-billion-ohio-data-center-financing",
      note:"10 GW campus; first phase ~800 MW targeted 2028. Terms unconfirmed by either company." },
    { id:"cap-amd-option", kind:"datacenter-capacity", value:2455,
      label:"AMD / Core Scientific, incl. reservation option", slug:"amd-meta-14-billion-data-center-financing-wave",
      note:"530 MW contracted plus a 1,925 MW reservation right expiring Dec 28 2028. Optioned, not committed." },
    { id:"cap-sk-telecom", kind:"datacenter-capacity", value:2000,
      label:"SK Telecom / Nvidia, Korea", slug:"nvidia-sk-group-korea-500-billion-ai-partnership",
      note:"2 GW on Nvidia's Vera Rubin platform; first facility scheduled 2027." },
    { id:"cap-meta-elpaso", kind:"datacenter-capacity", value:1000,
      label:"Meta / BlackRock, El Paso TX", slug:"amd-meta-14-billion-data-center-financing-wave",
      note:"1 GW campus in an 80/20 joint venture; capacity online 2028." },
    { id:"cap-amd-contracted", kind:"datacenter-capacity", value:530,
      label:"AMD / Core Scientific, contracted", slug:"amd-meta-14-billion-data-center-financing-wave",
      note:"Contracted across five sites under 15-year leases; fully live by end of 2028." },
    { id:"cap-naver", kind:"datacenter-capacity", value:200,
      label:"Naver, after Nvidia-funded expansion", slug:"nvidia-sk-group-korea-500-billion-ai-partnership",
      note:"Expanding roughly fourfold from 55 MW; Nvidia put in $1B, Brookfield up to $9B more (nonbinding)." },

    // ---- infrastructure commitments (USD B) ----
    { id:"inf-sk-group", kind:"infra-commitment-usd", value:500,
      label:"Nvidia / SK Group, Korea", slug:"nvidia-sk-group-korea-500-billion-ai-partnership",
      note:"A combination of infrastructure spend, vendor financing and forward supply contracts — not a single payment." },
    { id:"inf-nvidia-wallstreet", kind:"infra-commitment-usd", value:500,
      label:"Nvidia / six Wall Street firms, financing alliance", slug:"nvidia-wall-street-500-billion-financing-alliance",
      note:"A non-binding MOU target for third-party debt-financing capacity, not infrastructure spend or a signed loan — a different instrument from the SK Group figure above despite the identical headline number." },
    { id:"inf-ohio-chips", kind:"infra-commitment-usd", value:350,
      label:"Nvidia chip financing for the Ohio campus (reported)", slug:"nvidia-openai-250-billion-ohio-data-center-financing",
      note:"A separate, additional commitment up to this figure to finance the accelerators. Reported, not confirmed." },
    { id:"inf-ohio-guarantee", kind:"infra-commitment-usd", value:250,
      label:"Nvidia lease/construction guarantee, Ohio (reported)", slug:"nvidia-openai-250-billion-ohio-data-center-financing",
      note:"A guarantee so OpenAI can lease the campus, not money spent. Terms unsettled; the deal could still collapse." },
    { id:"inf-amd-lease", kind:"infra-commitment-usd", value:14,
      label:"AMD / Core Scientific", slug:"amd-meta-14-billion-data-center-financing-wave",
      note:"Base contracted LEASE REVENUE to the landlord over 15 years — a topline forecast, not a construction cost." },
    { id:"inf-meta-elpaso", kind:"infra-commitment-usd", value:14,
      label:"Meta / BlackRock, El Paso", slug:"amd-meta-14-billion-data-center-financing-wave",
      note:"Total projected DEVELOPMENT COST of the campus — same headline number as the AMD deal, measuring a different thing." },
    { id:"inf-anthropic-spacex", kind:"infra-commitment-usd", value:45,
      label:"Anthropic / SpaceX, Colossus I & II", slug:"anthropic-q2-2026-profit-spacex-discount-timing",
      note:"A 3-year dedicated-compute lease at $1.25B/month, disclosed via SpaceX's own IPO filing — not a single payment." },
    { id:"inf-anthropic-nscale", kind:"infra-commitment-usd", value:45,
      label:"Anthropic / Nscale, West Virginia", slug:"anthropic-nscale-45-billion-compute-deal",
      note:"A 6-year compute lease at one campus, due online late 2027 — the identical headline number as the SpaceX figure above, over twice the term and roughly half the annual rate." },
    { id:"inf-anthropic-fluidstack", kind:"infra-commitment-usd", value:50,
      label:"Anthropic / Fluidstack, Texas + New York data centers", slug:"fluidstack-1-5-billion-raise-18-billion-valuation-unconfirmed",
      note:"Anthropic's own confirmed investment figure for two custom-built sites, announced Nov. 12, 2025. How much of the $50B flows to Fluidstack itself versus land, power and construction elsewhere is not broken out." },
    { id:"inf-bytedance-loan", kind:"infra-commitment-usd", value:29.6,
      label:"ByteDance, unsecured syndicated loan", slug:"bytedance-29-6-billion-syndicated-loan-ai-capex",
      note:"A signed, priced credit facility from ~30 banks -- not a spend target or a nonbinding MOU like most other figures in this register. ByteDance has not confirmed the terms; reported by Bloomberg, Sept. 14, 2026." },
    { id:"inf-broadcom-anthropic-loan-oct", kind:"infra-commitment-usd", value:42,
      label:"Broadcom, direct loan to Anthropic for TPU leases", slug:"broadcom-60-billion-debt-anthropic-chip-financing-syndication",
      note:"Disclosed in Anthropic's own confidential IPO prospectus, as reviewed by Reuters -- covers roughly a third of Anthropic's separate $125.2B, 5-year TPU lease commitment. Matches, dollar for dollar, the $42B senior tranche of the $60B bank syndication Broadcom's lenders began raising the same week; a distinct, larger, and unconfirmed up-to-$100B figure reported in late August for the same financing talks is deliberately excluded here as never having been priced or closed." },

    // ---- closed raises (USD B) ----
    { id:"raise-anthropic-ipo", kind:"funding-raise-usd", value:107.3,
      label:"Anthropic, Nasdaq IPO + concurrent private placement", slug:"anthropic-ipo-83-nasdaq-debut-volatility",
      note:"$81.3B public offering (980M Class A shares at $83) plus a $26B private placement to seven strategic investors (AMD, Broadcom, Google, Micron, Microsoft, Nvidia, TSMC) at the same price. Anthropic itself receives proceeds only from the 956.35M shares it sold directly, not this full combined figure." },
    { id:"raise-cxmt-ipo", kind:"funding-raise-usd", value:8.6,
      label:"CXMT, Shanghai STAR Market IPO", slug:"cxmt-shanghai-ipo-489-billion-debut-no-hbm",
      note:"57.92 billion yuan. Largest semiconductor listing in the exchange's history." },
    { id:"raise-moonshot-f", kind:"funding-raise-usd", value:3.5,
      label:"Moonshot AI, Series F", slug:"moonshot-ai-series-f-35-billion-close",
      note:"Oversubscribed, above an original $1-2B target. Led by China's National AI Industry Investment Fund." },
    { id:"raise-ssi-nvidia", kind:"funding-raise-usd", value:5.0,
      label:"Safe Superintelligence, Nvidia strategic investment", slug:"nvidia-safe-superintelligence-5-billion-investment",
      note:"Cash plus, per Bloomberg's reporting, an equivalent value in Vera Rubin compute-capacity commitments. Not a repriced equity round — SSI's post-money valuation is reported unchanged at $32B." },
    { id:"raise-firmus-blackstone", kind:"funding-raise-usd", value:2.0,
      label:"Firmus, strategic equity round", slug:"firmus-2-billion-nvidia-blackstone-ai-factory-raise",
      note:"Fully subscribed equity only. A separate $10B Blackstone-led debt facility from February 2026 is excluded — different instrument, not additive to this figure." },
    { id:"raise-wonderful-c", kind:"funding-raise-usd", value:0.55,
      label:"Wonderful, Series C (primary)", slug:"wonderful-ai-550-million-series-c-5-billion-valuation",
      note:"The $550M raised by the company. A separate $170M secondary sale to early employees and angels brought the full transaction to $720M, but that tranche paid departing shareholders, not the company — excluded here as a different kind of money." },
    { id:"raise-euclyd-series-a", kind:"funding-raise-usd", value:0.231,
      label:"Euclyd, Series A", slug:"euclyd-series-a-231-million-samsung-wennink-ai-inference-chips",
      note:"Over €200M, converted at report-date rates. The largest European AI-inference-chip round of 2026 — a different, narrower comparison than the global figures above it. No longer the smallest raise in this register as of the SiMa.ai entry below." },
    { id:"raise-island-f", kind:"funding-raise-usd", value:0.4,
      label:"Island, Series F", slug:"island-400-million-series-f-ai-agent-browser-governance",
      note:"Led by Evolution Equity Partners. Total raised to date now exceeds $900M across all rounds." },
    { id:"raise-sima-c", kind:"funding-raise-usd", value:0.15,
      label:"SiMa.ai, Series C", slug:"sima-ai-150-million-series-c-nvidia-jetson-humanoid-drone-chips",
      note:"Oversubscribed, co-led by Fidelity Management & Research and Amplify. The smallest closed raise in this register — funds a next-gen edge-AI chip targeted for first half of 2028, not yet built." },
    { id:"raise-armadin-b", kind:"funding-raise-usd", value:0.2555,
      label:"Armadin, Series B", slug:"armadin-255-million-series-b-ai-security-funding-wave",
      note:"Co-led by Andreessen Horowitz and Accel. Brings Armadin's total raised to $445M in seven months out of stealth." },
    { id:"raise-cyera-growth", kind:"funding-raise-usd", value:0.6,
      label:"Cyera, growth round", slug:"armadin-255-million-series-b-ai-security-funding-wave",
      note:"Closed June 10, 2026, led by Evolution Equity Partners — a different company's round, cited here as comparison context for the Armadin raise." },
    { id:"raise-dream-c", kind:"funding-raise-usd", value:0.26,
      label:"Dream, Series C", slug:"armadin-255-million-series-b-ai-security-funding-wave",
      note:"Led by Bicycle Capital and Group 11 — cited as comparison context for the Armadin raise, not this publication's primary story on Dream." },

    // ---- valuations (USD B) ----
    { id:"val-cxmt", kind:"valuation-usd", value:489,
      label:"CXMT, at Shanghai open", slug:"cxmt-shanghai-ipo-489-billion-debut-no-hbm",
      note:"Roughly 3.31 trillion yuan at the open, briefly mainland China's most valuable listed company." },
    { id:"val-moonshot", kind:"valuation-usd", value:35,
      label:"Moonshot AI, post-money (Series F)", slug:"moonshot-ai-series-f-35-billion-close",
      note:"A closed price. A separate $50B pre-money figure is an ask in active talks and is deliberately not listed here." },
    { id:"val-firmus", kind:"valuation-usd", value:10.5,
      label:"Firmus, post-money (Aug 2026 round)", slug:"firmus-2-billion-nvidia-blackstone-ai-factory-raise",
      note:"Up from $5.5B in April 2026 and roughly $1.4B a year earlier. A private round price, not a public market valuation." },
    { id:"val-island", kind:"valuation-usd", value:6.4,
      label:"Island, post-money (Series F)", slug:"island-400-million-series-f-ai-agent-browser-governance",
      note:"Up from $4.8B in March 2025 and $3B after its 2024 Series D. ARR is reported to have doubled yearly since 2022 but no dollar figure has been disclosed." },
    { id:"val-armadin", kind:"valuation-usd", value:2.5,
      label:"Armadin, post-money (Series B)", slug:"armadin-255-million-series-b-ai-security-funding-wave",
      note:"Reported as 'over $2.5B'; listed at the stated floor, not a precise close price." },
    { id:"val-cyera", kind:"valuation-usd", value:12,
      label:"Cyera, post-money (June 2026 round)", slug:"armadin-255-million-series-b-ai-security-funding-wave",
      note:"Up from $9B in January 2026. A different company's valuation, cited as comparison context for the Armadin raise." },
    { id:"val-dream", kind:"valuation-usd", value:3,
      label:"Dream, post-money (Series C)", slug:"armadin-255-million-series-b-ai-security-funding-wave",
      note:"Cited as comparison context for the Armadin raise, not this publication's primary story on Dream." },
    { id:"val-elevenlabs", kind:"valuation-usd", value:22,
      label:"ElevenLabs, employee tender offer (Sept. 30, 2026)", slug:"elevenlabs-22-billion-tender-offer-secondary-valuation",
      note:"A secondary-market price set by a sale of existing shares, not a primary round -- the company raised no new capital at this price. Its last primary round (Series D, Feb. 2026) priced it at $11B." },
    { id:"val-suno", kind:"valuation-usd", value:5.4,
      label:"Suno, post-money (Series D)", slug:"elevenlabs-22-billion-tender-offer-secondary-valuation",
      note:"A genuine primary round, closed June 2026. Cited as comparison context for the ElevenLabs tender, not this publication's primary story on Suno." },
    { id:"val-typesafe", kind:"valuation-usd", value:7.5,
      label:"TypeSafe AI, post-money (Series A)", slug:"typesafe-ai-870-million-series-a-7-5-billion-valuation",
      note:"Up from a reported $200M seed valuation three weeks earlier. Below the $10B+ figure The Information reported in talks two weeks before this round closed." },
    { id:"raise-typesafe-a", kind:"funding-raise-usd", value:0.87,
      label:"TypeSafe AI, Series A", slug:"typesafe-ai-870-million-series-a-7-5-billion-valuation",
      note:"Led by Andreessen Horowitz, with Sequoia Capital and DCVC also participating." },
    { id:"raise-discovery-loop-seed", kind:"funding-raise-usd", value:1.2,
      label:"Discovery Loop, seed round", slug:"discovery-loop-1-2-billion-seed-jeff-dean",
      note:"Closed Dec. 2, 2026, led by Radical Ventures and Khosla Ventures. No valuation disclosed." },
    { id:"raise-ami-labs-seed", kind:"funding-raise-usd", value:1.03,
      label:"AMI Labs (Yann LeCun), seed round", slug:"discovery-loop-1-2-billion-seed-jeff-dean",
      note:"Closed March 10, 2026 -- cited here as comparison context for the Discovery Loop raise, not this publication's primary story on AMI Labs." },
    { id:"raise-ineffable-seed", kind:"funding-raise-usd", value:1.1,
      label:"Ineffable Intelligence (David Silver), seed round", slug:"discovery-loop-1-2-billion-seed-jeff-dean",
      note:"Closed April 27, 2026, at a $5.1B post-money valuation -- cited here as comparison context for the Discovery Loop raise, not this publication's primary story on Ineffable Intelligence." },
    { id:"raise-thinking-machines-seed", kind:"funding-raise-usd", value:2.0,
      label:"Thinking Machines Lab (Mira Murati), seed round", slug:"discovery-loop-1-2-billion-seed-jeff-dean",
      note:"Closed July 2025 at a $12B valuation, led by Andreessen Horowitz -- cited here as comparison context for the Discovery Loop raise, not this publication's primary story on Thinking Machines Lab." },
    { id:"raise-goodfire-c", kind:"funding-raise-usd", value:0.2,
      label:"Goodfire, Series C", slug:"goodfire-200-million-series-c-openai-acquisition-interest",
      note:"Closed Dec. 15, 2026. A separate, reported $5B+ acquisition-interest figure from OpenAI the same summer never became a signed offer and is deliberately excluded here as an ask, not a closed price." },
    { id:"val-goodfire", kind:"valuation-usd", value:2.1,
      label:"Goodfire, post-money (Series C)", slug:"goodfire-200-million-series-c-openai-acquisition-interest",
      note:"Up from $1.25B at its Series B six weeks earlier. The reported $5B+ figure tied to OpenAI's summer acquisition interest was an unconsummated ask, not a priced round, and is excluded here." }
  ]
};
