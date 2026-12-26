/* THE BUZZ — curated social signal.
   Written by the Buzz Desk during each newsroom run. RULES (compliance-rulebook §buzz):
   - NEVER fabricate a quote or a post. `text` paraphrases or briefly quotes something
     verifiably public; `url` links to the original post/announcement or the report of it.
   - `source.kind`: lab | person | news | gov  (drives the avatar color)
   - `heat` 0-100: the desk's judgment of how loud this is across the feed today.
   - Keep up to ~48 items; retire anything older than one week (~7 days) on each run. */
window.RTFC_BUZZ = [
  { id: "bz-001", date: "2026-12-26", heat: 72, source: { kind: "news", label: "OpenTrends" }, text: "NYC bans AI-generated content in rental listings to combat fraud; tenants support the move while landlords raise concerns about pricing impact", url: "https://opentrends.io/trends/ai/2026-12-26" },
  { id: "bz-002", date: "2026-12-26", heat: 68, source: { kind: "person", label: "Sam Altman / OpenAI" }, text: "Sam Altman reiterates calls for broader federal AI oversight, saying AI can now outperform humans in some key areas", url: "https://www.ai-news-brief.info/ai-news-brief-roundup-2026-12-26-altman-urges-ai-oversight-doctors-alarmed-by-chatbot-failures/" },
  { id: "bz-003", date: "2026-12-26", heat: 65, source: { kind: "news", label: "AI Affairs" }, text: "Researchers leaving AI projects due to concerns development is outpacing safety measures; calls for 2027 regulation growing", url: "https://www.aiaffairs.com/audio/2026-12-26/" },
  { id: "bz-004", date: "2026-12-26", heat: 62, source: { kind: "news", label: "PaperCut" }, text: "PaperCut warns that internet-accessible servers targeted in AI-generated multistep attacks; patches scheduled for December 29 AEDT", url: "https://www.aitoolly.com/ai-news/2026-12-26" },
  { id: "bz-005", date: "2026-12-26", heat: 58, source: { kind: "gov", label: "India" }, text: "India opens consultation on whether it needs AI-specific legislation, including liability frameworks for autonomous agents", url: "https://ai.info/daily/2026-12-26" },
  { id: "bz-006", date: "2026-12-26", heat: 55, source: { kind: "lab", label: "NVIDIA" }, text: "NVIDIA releases NOCA, an open-source agent tool for isolating and automating desktop, browser, and terminal workflows", url: "https://www.aitoolly.com/ai-news/2026-12-26" },
  { id: "bz-007", date: "2026-12-25", heat: 71, source: { kind: "news", label: "Bloomberg" }, text: "SoftBank pauses SB Energy IPO, complicating $500 billion Ohio AI data center funding; first phase still targeted for 2028", url: "https://www.sotkn.com/p/sb-energy-ipo-pause-ohio-campus" },
  { id: "bz-008", date: "2026-12-24", heat: 69, source: { kind: "lab", label: "Zhipu AI" }, text: "Zhipu releases GLM-5.4 (754B parameters) open weights on Hugging Face and ModelScope; first flagship model using Loop Transformer architecture", url: "https://pandaily.com/zhipu-ai-glm-5-4-open-weights-754b-loop-transformer" },
  { id: "bz-009", date: "2026-12-23", heat: 70, source: { kind: "news", label: "Dealroom" }, text: "Cohere completes acquisition of Germany's Aleph Alpha after regulatory approvals; combined company will operate as Cohere with 1,000+ employees", url: "https://dealroom.co/news/184583-cohere-closes-aleph-alpha-merger-forms-35-7b-sovereign-ai-group/" }
];
