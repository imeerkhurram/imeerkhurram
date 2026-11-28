// Everything the profile visuals say, in one place. Edit here, then run
// `node scripts/build-assets.mjs` to redraw the SVGs in assets/.

export const person = {
  name: "Meer Khurram",
  role: "Forward-deployed AI engineer",
  tagline: "I build and deploy voice AI agents hands-on.",
  focus: ["Voice AI agents", "RAG", "Production deploys"],
  location: "Hyderabad, India",
};

export const buttons = [
  { id: "avivro", label: "Try Avivro Voice", primary: true },
  { id: "linkedin", label: "LinkedIn" },
  { id: "email", label: "Email me" },
];

export const flagship = {
  name: "Avivro Voice",
  status: "Live at app.avivro.com",
  summary:
    "A multi-tenant platform where a business builds an AI voice agent, connects an Indian phone number and takes real inbound and outbound calls.",
  path: [
    ["Phone call", "Indian number"],
    ["SIP trunk", "carrier link"],
    ["LiveKit", "realtime media"],
    ["Voice agent", "prompt + knowledge"],
    ["Call record", "for every call"],
  ],
  engines: ["Gemini Live", "OpenAI Realtime", "Amazon Nova Sonic", "Cascade: Deepgram + Sarvam"],
  outputs: ["Transcript", "Recording", "AI summary", "Outcome", "Diagnostics"],
  facts: [
    ["11", "languages: Hindi, English and nine more"],
    ["4", "speech paths: three live engines or a cascade"],
    ["4", "team roles, with an audit log"],
    ["3", "paid plans on a prepaid rupee wallet"],
  ],
};

export const projects = [
  {
    id: "extensionos",
    kind: "Public repo",
    name: "ExtensionOS",
    summary: "Ten privacy-first Chrome extensions in one monorepo, each tested in a real browser.",
    stack: ["TypeScript", "Manifest V3", "Turborepo", "Playwright"],
  },
  {
    id: "animation-studio",
    kind: "Public repo",
    name: "Animation Studio",
    summary: "Script and voiceover in, lip-synced 2D animated MP4 out, the same on every run.",
    stack: ["Python", "FastAPI", "Next.js", "FFmpeg"],
  },
  {
    id: "taskido",
    kind: "Public repo",
    name: "Taskido",
    summary: "Tasks and reminders you can type or say, with an AI agent, voice and push alerts.",
    stack: ["Next.js", "Supabase", "TypeScript", "PWA"],
  },
  {
    id: "vaanichat",
    kind: "Public repo",
    name: "VaaniChat",
    summary: "AI chat agent builder with a streaming playground.",
    stack: ["Next.js", "TypeScript", "Supabase", "OpenRouter"],
  },
];

// How each upstream project is named on the open-source card. Anything missing
// falls back to its repository name.
export const ossNames = {
  "nicolargo/glances": "Glances",
  "FreshRSS/FreshRSS": "FreshRSS",
  "obsidianmd/obsidian-translations": "Obsidian",
  "remotion-dev/remotion": "Remotion",
  "mdn/content": "MDN Web Docs",
  "VSCodeVim/Vim": "VSCodeVim",
  "ant-design/pro-components": "Ant Design Pro",
  "mifi/lossless-cut": "LosslessCut",
  "electric-sql/pglite": "PGlite",
  "Mintplex-Labs/anything-llm": "AnythingLLM",
  "henrygd/beszel": "Beszel",
  "marktext/marktext": "MarkText",
  "dograh-hq/dograh": "Dograh",
  "OpenWhispr/openwhispr": "OpenWhispr",
  "jeffvli/feishin": "Feishin",
  "rapidfuzz/RapidFuzz": "RapidFuzz",
  "amir20/dozzle": "Dozzle",
  "ellite/Wallos": "Wallos",
  "AssemblyAI/assemblyai-python-sdk": "AssemblyAI SDK",
  "pmndrs/react-spring": "react-spring",
  "nolimits4web/swiper": "Swiper",
  "neuml/txtai": "txtai",
  "wallabag/wallabag": "wallabag",
  "kislyuk/argcomplete": "argcomplete",
  "bpython/bpython": "bpython",
  "binwiederhier/ntfy": "ntfy",
  "pymodbus-dev/pymodbus": "pymodbus",
  "fsspec/s3fs": "s3fs",
  "hgrecco/pint": "Pint",
  "gogf/gf": "GoFrame",
  "oapi-codegen/oapi-codegen": "oapi-codegen",
  "ogen-go/ogen": "ogen",
  "mitsuhiko/minijinja": "MiniJinja",
  "pocoproject/poco": "POCO C++",
  "CrowCpp/Crow": "Crow",
  "stephenberry/glaze": "Glaze",
  "jbangdev/jbang": "JBang",
};

export const toolbox = [
  ["Voice AI", ["LiveKit", "SIP trunking", "Gemini Live", "OpenAI Realtime", "Amazon Nova Sonic", "Deepgram", "Sarvam", "Knowledge-base retrieval"]],
  ["Prompts", ["System prompts", "Conversation flows", "Evaluation on real calls", "Hindi", "Hinglish", "English"]],
  ["Build", ["TypeScript", "Next.js", "React", "Python", "Supabase", "Postgres", "Vercel"]],
  ["Product", ["Use-case discovery", "PRDs", "Roadmaps", "Prioritisation", "Go-to-market"]],
  ["Analytics", ["SQL", "GA4", "Mixpanel", "CleverTap", "A/B testing", "Funnel analysis"]],
];
