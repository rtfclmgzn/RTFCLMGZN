/* THE BUZZ — curated social signal.
   Written by the Buzz Desk during each newsroom run. RULES (compliance-rulebook §buzz):
   - NEVER fabricate a quote or a post. `text` paraphrases or briefly quotes something
     verifiably public; `url` links to the original post/announcement or the report of it.
   - `source.kind`: lab | person | news | gov  (drives the avatar color)
   - `heat` 0-100: the desk's judgment of how loud this is across the feed today.
   - Keep up to ~48 items; retire anything older than one week (~7 days) on each run. */
window.RTFC_BUZZ = [
  { id: "bz-001", date: "2026-11-28", heat: 92, source: { kind: "lab", name: "Anthropic" }, text: "Anthropic's Claude Fable 5.2 and Mythos 5.2 launched with pricing updates", url: "https://www.anthropic.com/news/claude-november-2026" },
  { id: "bz-002", date: "2026-11-28", heat: 88, source: { kind: "lab", name: "Anthropic" }, text: "Anthropic began trading on Nasdaq (IPO pricing $83/share)", url: "https://news.crunchbase.com/anthropic-ipo-november-2026" },
  { id: "bz-003", date: "2026-11-27", heat: 85, source: { kind: "lab", name: "DeepSeek" }, text: "DeepSeek released deepseek-v4-pro-0813 with enhanced benchmarks", url: "https://huggingface.co/deepseek-ai/deepseek-v4-pro" },
  { id: "bz-004", date: "2026-11-27", heat: 78, source: { kind: "news", name: "AI Weekly" }, text: "Tencent open-sourced DFly2 speculative decoder, boosting DeepSeek-V4.1 throughput by up to 81% on SWE-bench", url: "https://github.com/tencent/dfly2" },
  { id: "bz-005", date: "2026-11-26", heat: 72, source: { kind: "lab", name: "Meta" }, text: "Meta released Muse Ember, a compact model at $0.10 per million input tokens", url: "https://ai.meta.com/releases/muse-ember" },
  { id: "bz-006", date: "2026-11-25", heat: 68, source: { kind: "lab", name: "Zhipu" }, text: "Zhipu AI announced GLM-5.5 remains scheduled for December release after earlier delay concerns", url: "https://www.zhipuai.cn/announcements" },
  { id: "bz-007", date: "2026-11-24", heat: 65, source: { kind: "lab", name: "Alibaba" }, text: "Alibaba released Qwen4-Max at $1.50/$4.50 per 1M tokens with 1M context window", url: "https://huggingface.co/Alibaba-NLP/Qwen4-Max" },
  { id: "bz-008", date: "2026-11-23", heat: 71, source: { kind: "news", name: "Reuters" }, text: "Trump signed voluntary AI accord with OpenAI, Anthropic, Google, Meta, xAI and Nvidia leaders at White House", url: "https://www.reuters.com/technology/trump-ai-accord-2026" },
  { id: "bz-009", date: "2026-11-22", heat: 60, source: { kind: "lab", name: "MemTensor" }, text: "MemTensor open-sourced MemT-1.0-Pro memory-native model in collaboration with Nvidia", url: "https://huggingface.co/MemTensor/MemT-1.0-Pro" }
];
