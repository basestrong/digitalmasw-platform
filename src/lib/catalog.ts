export type CurrencyCode = "INR" | "USD";

export const EXCHANGE_RATE = 95; // ₹95/$ matching benchmark

export function formatMoney(inr: number, currency: CurrencyCode = "INR"): string {
  if (currency === "USD") {
    const usd = Math.max(1, Math.round(inr / EXCHANGE_RATE));
    return `$${usd.toLocaleString("en-US")}`;
  }
  return `₹${inr.toLocaleString("en-IN")}`;
}

export interface CompetitorTool {
  id: string;
  name: string;
  usdMonthly: number;
  inrMonthly: number;
  category: string;
}

export const COMPETITOR_TOOLS: CompetitorTool[] = [
  { id: "chatgpt", name: "ChatGPT Plus", usdMonthly: 20, inrMonthly: 1900, category: "Copy & Research" },
  { id: "claude", name: "Claude Pro", usdMonthly: 20, inrMonthly: 1900, category: "Strategy & Long-form" },
  { id: "lovable", name: "Lovable Pro", usdMonthly: 25, inrMonthly: 2375, category: "Web Pages" },
  { id: "heygen", name: "HeyGen Creator", usdMonthly: 29, inrMonthly: 2755, category: "Avatar Video" },
  { id: "higgsfield", name: "Higgsfield Plus", usdMonthly: 59, inrMonthly: 5605, category: "AI Video & Visuals" },
];

export interface PricingPlan {
  id: "free" | "discovery" | "agency";
  name: string;
  tagline: string;
  inrMonthly: number;
  usdMonthly: number;
  creditsMonthly: number;
  badge?: string;
  features: string[];
  cta: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Free Trial",
    tagline: "Test every AI studio and set up your first client.",
    inrMonthly: 0,
    usdMonthly: 0,
    creditsMonthly: 100,
    features: [
      "100 free credits on signup (no card needed)",
      "All 6 public browser tools + 96 design templates",
      "1 client workspace + live landing page preview",
      "Unused credits roll over forever",
    ],
    cta: "Start free →",
  },
  {
    id: "discovery",
    name: "Discovery",
    tagline: "Every AI studio for solo freelancers landing first clients.",
    inrMonthly: 799,
    usdMonthly: 9,
    creditsMonthly: 300,
    features: [
      "300 AI credits / month (GST included)",
      "Research, Ad Copy, Images, Reels, Pages, Voice Test",
      "Proposals, GST Invoices & DigitalMasW Academy",
      "Auto-refund on failed runs + forever rollover",
    ],
    cta: "Start Discovery →",
  },
  {
    id: "agency",
    name: "Agency",
    tagline: "Full operating system for multi-client growth agencies.",
    inrMonthly: 4999,
    usdMonthly: 59,
    creditsMonthly: 2000,
    badge: "Most popular",
    features: [
      "2,000 shared team credits / month (GST included)",
      "Team invitations & role permissions",
      "Multi-client CRM, AI Follow-up & Automation Webhooks",
      "Hosted Client Portals + Monthly Performance Reports",
    ],
    cta: "Start Agency →",
  },
];

export const CLIENT_ADDON = {
  name: "+ Each client workspace",
  inrLaunch: 2499,
  inrRegular: 4999,
  usdLaunch: 29,
  usdRegular: 59,
  statusLabel: "Launch price · Not charged during beta",
  features: [
    "Isolated brand brain & starting KPI baseline",
    "Hosted landing page (/p/client) + lead form + AI chat",
    "Dedicated Kanban CRM board & client portal link",
    "Automated WhatsApp/Email/Webhook reply workflows",
  ],
};

export interface StudioModule {
  id:
    | "research"
    | "ads"
    | "image"
    | "avatar"
    | "video"
    | "website"
    | "voice"
    | "presentation"
    | "proposal"
    | "report"
    | "ask";
  name: string;
  shortDesc: string;
  creditCost: number;
  badge?: string;
  placeholder: string;
}

export const STUDIO_MODULES: StudioModule[] = [
  {
    id: "research",
    name: "Research",
    shortDesc: "Reads competitor offers, defines ICP & suggests winning angles.",
    creditCost: 5,
    placeholder: "e.g., Smile Dental in Indiranagar wants 40 implant consultations/month. Competitors: Clove Dental.",
  },
  {
    id: "ads",
    name: "Ad Copy & Hooks",
    shortDesc: "Meta, Google & WhatsApp campaign copy + 5 scroll-stopping hooks.",
    creditCost: 4,
    placeholder: "e.g., Create 3 Meta ad variations and 2 WhatsApp follow-up angles for teeth whitening at ₹4,999.",
  },
  {
    id: "image",
    name: "AI Images",
    shortDesc: "High-converting ad creatives & posters (+ free Photopea editor link).",
    creditCost: 15,
    placeholder: "e.g., Clean editorial studio visual of a glowing modern dental clinic with warm lighting and confident smile.",
  },
  {
    id: "avatar",
    name: "AI Avatars",
    shortDesc: "Spokesperson video script & HeyGen/Fal presenter blueprint.",
    creditCost: 6,
    badge: "Script + Hook",
    placeholder: "e.g., 25-second founder talking-head avatar ad introducing our ₹999 consultation offer.",
  },
  {
    id: "video",
    name: "AI Videos & Reels",
    shortDesc: "Shot-by-shot Remotion & AI reel scripts, prompts & voiceover.",
    creditCost: 10,
    badge: "Reel Kit",
    placeholder: "e.g., 30-second vertical Instagram Reel hook for an Invisalign smile makeover offer.",
  },
  {
    id: "website",
    name: "Websites",
    shortDesc: "Builds and hosts a live client landing page with lead form & AI chat.",
    creditCost: 12,
    placeholder: "e.g., High-converting landing page for Smile Dental's ₹999 smile assessment camp with FAQ & form.",
  },
  {
    id: "voice",
    name: "Voice Agent Tests",
    shortDesc: "Configure & talk to an AI receptionist directly in your browser.",
    creditCost: 3,
    placeholder: "e.g., Warm clinic receptionist that qualifies dental implant leads and books consultation slots.",
  },
  {
    id: "presentation",
    name: "Presentations",
    shortDesc: "Client pitch decks & campaign strategy slides in plain English.",
    creditCost: 8,
    placeholder: "e.g., 7-slide monthly growth strategy pitch for a luxury fitness studio at ₹35,000/mo retainer.",
  },
  {
    id: "proposal",
    name: "Proposals",
    shortDesc: "Scope, deliverables, timelines & ₹ retainer pricing proposals.",
    creditCost: 6,
    placeholder: "e.g., 90-day local lead gen + WhatsApp automation retainer proposal at ₹30,000/mo.",
  },
  {
    id: "report",
    name: "Monthly Reports",
    shortDesc: "Enquiries, bookings & ROI compared to client starting baseline.",
    creditCost: 5,
    placeholder: "e.g., Summarize this month's leads, conversion lift, and next month's recommendations.",
  },
  {
    id: "ask",
    name: "Ask DigitalMasW",
    shortDesc: "Your workspace AI strategist grounded in the active client's brand.",
    creditCost: 2,
    placeholder: "e.g., What offer should we test next week to lower cost per lead below ₹180?",
  },
];

export const DEMO_STEPS = [
  {
    step: "01",
    title: "Type one sentence. It does the research.",
    desc: "Reads competitor websites you name, maps your client's audience, and suggests an irresistible local offer.",
    sampleTitle: "Competitor & Offer Brief · Smile Dental",
    sampleBullets: [
      "Audience: Working professionals 26–45 within 6 km seeking painless cosmetic dentistry",
      "Gap found: Competitors push generic discounts; none highlight 3D scan transparency",
      "Suggested Offer: Free 3D Smile Scan + ₹999 Full Consultation (credited toward treatment)",
    ],
  },
  {
    step: "02",
    title: "It creates your ads.",
    desc: "Generates thumb-stopping Meta/Instagram hooks, creative prompts, and AI reel storyboards ready to launch.",
    sampleTitle: "3 Ad Angles Ready · CPL Target ₹180",
    sampleBullets: [
      "Hook A: 'Why 7 out of 10 dental patients put off implants—until they see this 5-min 3D scan'",
      "Creative: Square 1080×1350 visual generated + Reel script with Hindi/English cues",
      "CTA: Book your scan slot → routes directly to client landing page",
    ],
  },
  {
    step: "03",
    title: "It builds and hosts your web page.",
    desc: "Publishes a clean mobile-first client page on its own URL with lead capture and an embedded AI assistant.",
    sampleTitle: "Live Page · /p/smile-dental",
    sampleBullets: [
      "Hero + Offer + Doctor Proof + 4 FAQs + Instant Callback Form",
      "Built-in AI Visitor Chat trained on Smile Dental's treatments & timings",
      "Every enquiry lands straight in the client's CRM pipeline",
    ],
  },
  {
    step: "04",
    title: "Test an AI voice receptionist in-browser.",
    desc: "Build a custom receptionist script and speak with it live in your browser before connecting telephony.",
    sampleTitle: "Browser Voice Agent · Priya (Receptionist)",
    sampleBullets: [
      "Qualifies treatment interest, preferred time slot, and distance",
      "Zero external voice minute charges during testing (Browser Web Speech + OpenAI)",
      "Live call routing adapter ready for Twilio / Vapi / Sarvam integration",
    ],
  },
  {
    step: "05",
    title: "It drafts and automates every lead reply.",
    desc: "Instant AI follow-up drafts for WhatsApp, Email, and custom webhooks (Make/n8n/Zapier) so zero leads go cold.",
    sampleTitle: "Follow-up Queue · 30s Response SLA",
    sampleBullets: [
      "Auto-personalized WhatsApp message ready in 1 click (wa.me or Cloud API webhook)",
      "Optional Resend email notification & calendar reminder created",
      "Moves lead card across New → Contacted → Booked → Won",
    ],
  },
  {
    step: "06",
    title: "It reports the results.",
    desc: "Monthly executive report comparing live enquiries and bookings directly against the client's starting baseline.",
    sampleTitle: "Month-End Report · +218% Enquiry Lift",
    sampleBullets: [
      "Baseline: 14 enquiries/mo → Current: 46 enquiries & 19 booked visits",
      "Client shares read-only live portal link anytime—no messy spreadsheets",
      "Retainer renewal made effortless with clear ROI attribution",
    ],
  },
];

export interface TradeItem {
  slug: string;
  name: string;
  sampleOffer: string;
  audience: string;
  accent: string;
}

export const TRADES: TradeItem[] = [
  { slug: "dentist", name: "Dental clinic", sampleOffer: "Free 3D Smile Scan + ₹999 Checkup", audience: "Families & professionals within 5 km", accent: "from-violet-600 to-fuchsia-600" },
  { slug: "gym", name: "Gym and fitness", sampleOffer: "7-Day Transformation Pass at ₹499", audience: "Beginners & busy professionals 22–40", accent: "from-purple-600 to-indigo-600" },
  { slug: "salon", name: "Salon and beauty", sampleOffer: "Bridal & Keratin Glow Package 25% Off", audience: "Women 20–45 looking for weekend self-care", accent: "from-sky-600 to-purple-600" },
  { slug: "real-estate", name: "Real estate", sampleOffer: "Private Site Visit + Floorplan Brochure", audience: "Homebuyers & NRI investors", accent: "from-indigo-600 to-violet-700" },
  { slug: "cafe", name: "Café and restaurant", sampleOffer: "Buy 1 Get 1 Craft Coffee Weekdays", audience: "College students & remote workers nearby", accent: "from-amber-600 to-rose-600" },
  { slug: "coaching", name: "Coaching class", sampleOffer: "Free Demo Class + Career Assessment", audience: "Parents & students preparing for exams", accent: "from-blue-600 to-violet-600" },
  { slug: "boutique", name: "Fashion boutique", sampleOffer: "Festive Custom Tailoring Lookbook", audience: "Wedding shoppers & boutique buyers", accent: "from-rose-600 to-fuchsia-600" },
  { slug: "jewellery", name: "Jewellery shop", sampleOffer: "Zero Making Charges Preview Week", audience: "Bridal families & festive buyers", accent: "from-yellow-600 to-amber-700" },
  { slug: "travel", name: "Travel agency", sampleOffer: "All-Inclusive Couple Itinerary Quote in 10 Min", audience: "Honeymooners & family vacationers", accent: "from-cyan-600 to-indigo-600" },
  { slug: "bakery", name: "Bakery and sweets", sampleOffer: "Custom Theme Cakes & Corporate Hampers", audience: "Birthday hosts & corporate gifting teams", accent: "from-orange-500 to-cyan-600" },
  { slug: "yoga", name: "Yoga studio", sampleOffer: "Morning Mindfulness Trial Week ₹299", audience: "Working adults seeking stress relief", accent: "from-emerald-600 to-teal-700" },
  { slug: "home-repair", name: "Home repair and service", sampleOffer: "60-Min AC & Appliance Inspection ₹199", audience: "Apartment owners & housing societies", accent: "from-slate-700 to-violet-700" },
];

export interface DesignFormat {
  slug: string;
  name: string;
  dimensions: string;
  channel: string;
  copyFormula: string;
}

export const DESIGN_FORMATS: DesignFormat[] = [
  { slug: "ad", name: "Performance Ad", dimensions: "1080 × 1350 px", channel: "Meta & Instagram Feed", copyFormula: "Problem hook → Specific ₹ offer → Local proof → Urgency CTA" },
  { slug: "instagram-post", name: "Instagram Post", dimensions: "1080 × 1080 px", channel: "Instagram Carousel / Grid", copyFormula: "Bold myth-buster headline → 3 takeaways → Save & DM keyword" },
  { slug: "story-reel", name: "Story / Reel Cover", dimensions: "1080 × 1920 px", channel: "IG Stories & Reels", copyFormula: "3-word curiosity hook in safe top-center zone + Tap link sticker" },
  { slug: "poster", name: "Print & Standee Poster", dimensions: "A4 / 2480 × 3508 px", channel: "In-store & Flyers", copyFormula: "Large offer headline + High-contrast UPI/WhatsApp QR + Address" },
  { slug: "whatsapp-status", name: "WhatsApp Status", dimensions: "1080 × 1920 px", channel: "WhatsApp Broadcast & Status", copyFormula: "Personal greeting → Today-only slot scarcity → Reply 'YES' prompt" },
  { slug: "google-business", name: "Google Business Post", dimensions: "1200 × 900 px", channel: "Google Maps Updates", copyFormula: "Neighborhood keyword + Service highlight + Call/Book button" },
  { slug: "presentation-slide", name: "Presentation Slide", dimensions: "1920 × 1080 px", channel: "Client Pitch Deck", copyFormula: "Metric callout + Before/After contrast + 1 clear decision bullet" },
  { slug: "festival-post", name: "Festival / Diwali Post", dimensions: "1080 × 1080 px", channel: "Festive Brand Campaign", copyFormula: "Warm festive wish + Limited celebratory gift/voucher + Brand mark" },
];

export interface MadeFilm {
  slug: string;
  title: string;
  duration: string;
  theme: string;
  stack: string[];
  summary: string;
  prompts: { step: string; kind: "Image" | "Video" | "Audio/Code"; prompt: string }[];
}

export const MADE_FILMS: MadeFilm[] = [
  {
    slug: "last-light-on",
    title: "The Last Light On",
    duration: "0:44",
    theme: "Late-night solo freelancer juggling 5 tools until switching to one AI workspace.",
    stack: ["GPT Image", "OpenAI Script", "Remotion", "ElevenLabs / OpenAI TTS"],
    summary: "Atmospheric office contrast showing 5 browser tabs collapsing into one client command center.",
    prompts: [
      { step: "Shot 01 · Establishing Desk", kind: "Image", prompt: "Cinematic warm desk lamp at 2 AM in a cozy Mumbai studio apartment, glowing monitor showing chaotic pricing tabs, shallow depth of field, 35mm film grain." },
      { step: "Shot 02 · Tab Overload", kind: "Video", prompt: "Slow dolly push-in on exhausted creative designer rubbing eyes as five floating SaaS subscription bills fade into a single clean purple dashboard glow." },
      { step: "Shot 03 · One-Prompt Dawn", kind: "Image", prompt: "Early morning sunlight streaming across clean minimalist desk, single sleek laptop displaying live client landing page and booked leads." },
    ],
  },
  {
    slug: "chor",
    title: "Chor",
    duration: "0:51",
    theme: "Satirical skit about USD SaaS renewals quietly draining a freelancer's profit every month.",
    stack: ["OpenAI Copy", "AI Image Studio", "Remotion Timing"],
    summary: "High-energy Indian comedy heist skit comparing ₹14,535/mo tool sprawl vs one ₹4,999 workspace.",
    prompts: [
      { step: "Shot 01 · Midnight Alert", kind: "Image", prompt: "Dramatic close-up of smartphone screen on bedside table flashing multiple international card auto-debit SMS notifications in moody teal-and-purple lighting." },
      { step: "Shot 02 · Receipt Rain", kind: "Video", prompt: "Comedic slow-motion shot of dollar bills flying out of an open wallet toward glowing SaaS logos while freelancer watches in disbelief." },
      { step: "Shot 03 · The Lock", kind: "Audio/Code", prompt: "Voiceover punchline: 'Stop paying rent for five tools when one workspace runs the whole client pipeline.'" },
    ],
  },
  {
    slug: "made-of-jelly",
    title: "Made of Jelly",
    duration: "0:47",
    theme: "Interactive Remotion code breakdown with glossy procedural gradients & kinetic type.",
    stack: ["Remotion TypeScript", "CSS / GLSL Glow", "Kokoro / Web Audio"],
    summary: "100% programmatic motion-graphics spot rendered with zero expensive video API seats.",
    prompts: [
      { step: "Scene 01 · Brand Spring", kind: "Audio/Code", prompt: "Remotion spring({ fps: 30, damping: 12 }) scaling glossy violet emblem from 0.8 to 1.0 over radial dark plum gradient." },
      { step: "Scene 02 · Kinetic Copy", kind: "Audio/Code", prompt: "Staggered word reveal: 'Type one prompt' -> 'Research' -> 'Ads' -> 'Landing Page' -> 'Booked Leads'." },
    ],
  },
  {
    slug: "the-rishta",
    title: "The Rishta",
    duration: "0:36",
    theme: "Family asks what a solo marketer actually does—shows a 5-client ₹1.5L/mo agency.",
    stack: ["OpenAI Dialogue", "AI Images", "Remotion Captions"],
    summary: "Relatable Indian living-room humor bridging freelance hustle with agency-level systems.",
    prompts: [
      { step: "Shot 01 · Living Room", kind: "Image", prompt: "Warm sunlit Indian living room sofa conversation, proud young founder holding tablet showing five live local business dashboards." },
      { step: "Shot 02 · Retainer Reveal", kind: "Video", prompt: "Smooth UI overlay popping 5 client cards at ₹30,000/month stacking up to ₹1,50,000 monthly recurring revenue." },
    ],
  },
  {
    slug: "chhap-gaya",
    title: "Chhap Gaya",
    duration: "0:42",
    theme: "Turning plain WhatsApp voice notes from a dentist into live ads and posters in minutes.",
    stack: ["OpenAI Whisper/GPT", "QR Maker", "AI Image Studio"],
    summary: "Demonstrates speed-to-deliverable for local SMB retainers.",
    prompts: [
      { step: "Shot 01 · Clinic Walk-in", kind: "Image", prompt: "Bright modern Indian dental reception counter, owner recording a quick 15-second voice note on WhatsApp." },
    ],
  },
  {
    slug: "worlds-smallest-agency",
    title: "The World's Smallest Agency",
    duration: "0:49",
    theme: "One person + one laptop delivering the output of a 6-person creative team.",
    stack: ["OpenAI", "Remotion", "Client Portal"],
    summary: "Product walkthrough framed as a mini-documentary.",
    prompts: [
      { step: "Shot 01 · Desk Tour", kind: "Image", prompt: "Overhead flatlay of laptop, iced coffee, and a crisp client monthly report showing +218% lead growth." },
    ],
  },
  {
    slug: "20-subscriptions",
    title: "20 Subscriptions",
    duration: "0:38",
    theme: "Every card decline and overlapping renewal reminder replaced by one rupee plan.",
    stack: ["Savings Calculator", "OpenAI", "Remotion"],
    summary: "Visualizes the exact ₹1,14,432/year savings math.",
    prompts: [
      { step: "Shot 01 · Spreadsheet Chaos", kind: "Video", prompt: "Fast-cut montage of credit card alerts dissolving into one clean ₹4,999 GST invoice." },
    ],
  },
  {
    slug: "statement-from-ceo",
    title: "A Statement From Our CEO",
    duration: "0:45",
    theme: "Deadpan parody apology for making agency delivery unfairly simple.",
    stack: ["OpenAI Script", "Browser Voice Agent", "Remotion"],
    summary: "Playful brand manifesto introducing DigitalMasW's transparency-first ethos.",
    prompts: [
      { step: "Shot 01 · Podium", kind: "Image", prompt: "Minimalist studio podium with soft violet rim light and confident founder speaking directly to lens." },
    ],
  },
  {
    slug: "1-crore-agency",
    title: "The ₹1 Crore Agency",
    duration: "0:53",
    theme: "Math breakdown of scaling predictable local retainers with AI automation.",
    stack: ["OpenAI Strategy", "CRM Pipeline", "Remotion"],
    summary: "Shows how CRM + automated follow-up turns one-off website buyers into retainers.",
    prompts: [
      { step: "Shot 01 · Whiteboard Math", kind: "Image", prompt: "Clean glass whiteboard showing 28 retainers × ₹30,000/mo = ₹1 Cr+ annual run rate." },
    ],
  },
  {
    slug: "paying-for-all-seven",
    title: "Paying for All Seven?",
    duration: "0:34",
    theme: "Side-by-side speed comparison: 7 disjointed tabs vs 1 unified client workspace.",
    stack: ["OpenAI", "Remotion Split-Screen"],
    summary: "Direct conversion ad highlighting zero tab-switching.",
    prompts: [
      { step: "Shot 01 · Split Screen", kind: "Video", prompt: "Left frame: copy-pasting prompts across 7 browser tabs; right frame: single click inside client workspace generating ads + page + follow-up." },
    ],
  },
];

export interface AcademyLesson {
  id: string;
  track: string;
  title: string;
  duration: string;
  summary: string;
  actionChecklist: string[];
}

export const ACADEMY_LESSONS: AcademyLesson[] = [
  {
    id: "launch-01",
    track: "Agency Launchpad",
    title: "Pick a Profitable Local Niche & ₹30k Retainer Offer",
    duration: "6 min",
    summary: "How to position AI automation + lead gen for clinics, gyms, salons, and real estate instead of selling cheap logos.",
    actionChecklist: [
      "Create your first client workspace in /app/clients",
      "Run Research Studio with 2 local competitor names",
      "Package 1 clear front-end offer (e.g., ₹999 consultation / 7-day pass)",
    ],
  },
  {
    id: "launch-02",
    track: "Agency Launchpad",
    title: "Send Proposals & Collect GST-Ready Retainers",
    duration: "5 min",
    summary: "Turn research outputs into a 1-page scope proposal and clean UPI-scannable GST invoice.",
    actionChecklist: [
      "Generate a 90-day retainer proposal in Proposal Studio",
      "Generate your branded invoice with UPI QR in /tools/gst-invoice",
    ],
  },
  {
    id: "agents-01",
    track: "AI Agents & Voice",
    title: "Build a Client Visitor AI Chat & Voice Receptionist",
    duration: "8 min",
    summary: "Train your hosted /p/[slug] landing page assistant and test a browser voice receptionist before going live.",
    actionChecklist: [
      "Fill in brand tone, city, and FAQs in Client Brand Brain",
      "Publish landing page and test the live chat widget",
      "Run a 3-turn qualification simulation in Voice Agent Test",
    ],
  },
  {
    id: "auto-01",
    track: "Automation Workflows",
    title: "30-Second Lead Follow-Up via WhatsApp, Email & Webhooks",
    duration: "7 min",
    summary: "Connect lead capture forms directly to AI-drafted WhatsApp replies, email alerts, and Make/n8n/Zapier webhooks.",
    actionChecklist: [
      "Enable the Instant Lead Reply workflow in /app/workflows",
      "Test submitting a sample enquiry on /p/[slug]",
      "Send a 1-click AI-drafted follow-up from /app/crm",
    ],
  },
  {
    id: "web-01",
    track: "Website Design & Funnels",
    title: "High-Converting Local Landing Pages Without Coding",
    duration: "6 min",
    summary: "Structure hero proof, offer framing, social trust, and frictionless mobile lead forms.",
    actionChecklist: [
      "Generate a live page in Website Studio",
      "Create UTM tracking links in /tools/campaign-link",
    ],
  },
  {
    id: "sec-01",
    track: "Cybersecurity & Client Trust",
    title: "Protect Client Lead Data & API Keys Safely",
    duration: "5 min",
    summary: "Essential DPDP compliance, workspace isolation, webhook verification, and secret hygiene for DigitalMasW agencies.",
    actionChecklist: [
      "Never expose OpenAI or webhook secrets in frontend code",
      "Use per-client read-only portal tokens instead of sharing master logins",
    ],
  },
];
