// RTFCLMGZN — Resources directory (window.RTFC_RESOURCES).
// Curated links: official AI companies split by platform, plus podcasts.
// Handles/URLs verified 2026-12-06.
window.RTFC_RESOURCES = [
  {
    title:"Follow the primary sources",
    desc:"Official accounts of the companies shaping the field — go straight to the labs, not just the commentary.",
    items:[
      { name:"Anthropic / Claude", key:"anthropic", desc:"Maker of the Claude family (Fable, Opus, Sonnet, Haiku).",
        links:[{label:"Site",url:"https://www.anthropic.com"},{label:"X",url:"https://x.com/AnthropicAI"},{label:"Claude on X",url:"https://x.com/claudeai"},{label:"YouTube",url:"https://www.youtube.com/@anthropic-ai"},{label:"LinkedIn",url:"https://www.linkedin.com/company/anthropicresearch"}] },
      { name:"OpenAI / ChatGPT", key:"openai", desc:"Maker of ChatGPT and the GPT family — GPT-6 Astra is the new flagship above the GPT-5.6 tier (Sol, Terra, Luna).",
        links:[{label:"Site",url:"https://openai.com"},{label:"X",url:"https://x.com/OpenAI"},{label:"ChatGPT on X",url:"https://x.com/ChatGPT"},{label:"Instagram",url:"https://www.instagram.com/openai"},{label:"YouTube",url:"https://www.youtube.com/@OpenAI"}] },
      { name:"SpaceXSI / Grok", key:"xai", desc:"Maker of the Grok models; merged into SpaceX in Feb 2026 as SpaceXAI, renamed SpaceXSI (\"Super Intelligence\") that October.",
        links:[{label:"Site",url:"https://x.ai"},{label:"X",url:"https://x.com/spacexsi"},{label:"Grok on X",url:"https://x.com/grok"}] },
      { name:"Google DeepMind / Gemini", key:"google", desc:"Google's frontier lab and the Gemini model family (plus Nano Banana image models).",
        links:[{label:"Site",url:"https://deepmind.google"},{label:"X",url:"https://x.com/GoogleDeepMind"},{label:"Gemini on X",url:"https://x.com/GeminiApp"},{label:"Instagram",url:"https://www.instagram.com/googledeepmind"},{label:"YouTube",url:"https://www.youtube.com/@googledeepmind"}] },
      { name:"Meta AI", key:"meta", desc:"Meta's AI research and the Llama / Muse model lines.",
        links:[{label:"Site",url:"https://ai.meta.com"},{label:"X",url:"https://x.com/AIatMeta"},{label:"Instagram",url:"https://www.instagram.com/meta"},{label:"YouTube",url:"https://www.youtube.com/@MetaAI"}] },
      { name:"Mistral AI", key:"mistral", desc:"Europe's leading frontier lab; open-weight heritage.",
        links:[{label:"Site",url:"https://mistral.ai"},{label:"X",url:"https://x.com/MistralAI"},{label:"LinkedIn",url:"https://www.linkedin.com/company/mistralai"}] },
      { name:"DeepSeek", key:"deepseek", desc:"Chinese lab known for strong open models at aggressive cost.",
        links:[{label:"Site",url:"https://www.deepseek.com"},{label:"X",url:"https://x.com/deepseek_ai"}] },
      { name:"Perplexity", key:"perplexity", desc:"AI-native answer engine / search.",
        links:[{label:"Site",url:"https://www.perplexity.ai"},{label:"X",url:"https://x.com/perplexity_ai"},{label:"Instagram",url:"https://www.instagram.com/perplexity"},{label:"YouTube",url:"https://www.youtube.com/@PerplexityAI"}] },
      { name:"NVIDIA", key:"nvidia", desc:"The silicon under nearly everything above.",
        links:[{label:"Site",url:"https://www.nvidia.com"},{label:"X",url:"https://x.com/nvidia"},{label:"Newsroom",url:"https://nvidianews.nvidia.com"},{label:"YouTube",url:"https://www.youtube.com/@NVIDIA"}] },
      { name:"Hugging Face", key:"huggingface", desc:"The home of open models, datasets, and the ML community.",
        links:[{label:"Site",url:"https://huggingface.co"},{label:"X",url:"https://x.com/huggingface"},{label:"LinkedIn",url:"https://www.linkedin.com/company/huggingface"}] }
    ]
  },
  {
    title:"Podcasts Worth Your Commute",
    desc:"Shows that consistently deliver signal — from daily news to deep technical conversations.",
    items:[
      { name:"Everyday AI", icon:"◉", desc:"Daily, practical, business-minded AI news and how to actually use it — a strong on-ramp for non-researchers.",
        links:[{label:"Site",url:"https://www.youreverydayai.com"},{label:"Spotify",url:"https://open.spotify.com/show/6bSPqenYtlBc7AU6H5sjca"},{label:"YouTube",url:"https://www.youtube.com/@EverydayAI"}] },
      { name:"The AI Daily Brief", icon:"◉", desc:"Fast daily rundown of the biggest AI stories with sharp analysis.",
        links:[{label:"YouTube",url:"https://www.youtube.com/@AIDailyBrief"},{label:"Spotify",url:"https://open.spotify.com/show/7gKwwMLFLc6RmjmRpbMtEO"}] },
      { name:"Machine Gods", icon:"◉", desc:"Kevin Roose and Casey Newton's new show after exiting Hard Fork in Sept. 2026 (which continues at the Times with new hosts) — a twice-weekly, video-first AI show on NPR.",
        links:[{label:"Site",url:"https://www.npr.org/podcasts/g-s1-143588/machine-gods"},{label:"YouTube",url:"https://www.youtube.com/@MachineGodsPod"}] },
      { name:"Latent Space", icon:"◉", desc:"The AI engineer's podcast — technical, practitioner-focused, ahead of the curve.",
        links:[{label:"Site",url:"https://www.latent.space"},{label:"X",url:"https://x.com/latentspacepod"}] },
      { name:"No Priors", icon:"◉", desc:"Sarah Guo and Elad Gil interview the founders and researchers building the frontier.",
        links:[{label:"Site",url:"https://linktr.ee/nopriors"},{label:"YouTube",url:"https://www.youtube.com/@NoPriorsPodcast"}] },
      { name:"Lex Fridman Podcast", icon:"◉", desc:"Long-form conversations — the AI episodes are canonical listening.",
        links:[{label:"Site",url:"https://lexfridman.com/podcast"},{label:"YouTube",url:"https://www.youtube.com/@lexfridman"}] },
      { name:"Practical AI", icon:"◉", desc:"Grounded, weekly — AI for people who ship things.",
        links:[{label:"Site",url:"https://practicalai.show"},{label:"Spotify",url:"https://open.spotify.com/show/1LaCr5TFAgYPK5qHjP3XDp"}] }
    ]
  },
  {
    title:"From This Newsroom",
    desc:"Our own machinery, in the open.",
    items:[
      { name:"The Primer", icon:"◈", desc:"Our field guide to the AI world — start here if you're new. Free.",
        links:[{label:"Read",url:"/read/primer"}] },
      { name:"Operating transparency", icon:"▥", desc:"Every token and dollar this newsroom burns, live.",
        links:[{label:"View",url:"/usage"}] },
      { name:"RSS feed", icon:"⟳", desc:"Every article, machine-readable.",
        links:[{label:"Subscribe",url:"rss.xml"}] }
    ]
  }
];
