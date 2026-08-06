import dotenv from "dotenv";
import path from "path";

// Load .env from project root (one level up from server/)
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type AgentRole = "economy" | "environment" | "citizen" | "cost" | "moderator";
type DebateStatus =
  | "pending"
  | "running"
  | "cross_examination"
  | "moderating"
  | "completed"
  | "failed";

interface AgentOpinion {
  agent: AgentRole;
  stance: "for" | "against" | "neutral";
  summary: string;
  arguments: string[];
  confidence: number;
  influenced_by: AgentRole[];
}

// ---------------------------------------------------------------------------
// MongoDB (Mongoose)
// ---------------------------------------------------------------------------

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/ai-parliament";

const AgentOpinionSchema = new mongoose.Schema(
  {
    agent: { type: String, required: true },
    stance: { type: String, enum: ["for", "against", "neutral"], required: true },
    summary: { type: String, default: "" },
    arguments: { type: [String], default: [] },
    confidence: { type: Number, default: 70 },
    influenced_by: { type: [String], default: [] },
  },
  { _id: false }
);

const DebateSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "running", "cross_examination", "moderating", "completed", "failed"],
      default: "pending",
    },
    agent_opinions: { type: [AgentOpinionSchema], default: [] },
    cross_exam_rounds: { type: [AgentOpinionSchema], default: [] },
    final_verdict: { type: String, default: null },
    confidence_scores: { type: Map, of: Number, default: {} },
    created_at: { type: Date, default: Date.now },
    completed_at: { type: Date, default: null },
  },
  { timestamps: false }
);

// Virtual id field to match frontend expectations
DebateSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    // Convert created_at/completed_at to ISO strings
    if (ret.created_at) ret.created_at = new Date(ret.created_at).toISOString();
    if (ret.completed_at) ret.completed_at = new Date(ret.completed_at).toISOString();
    // Convert confidence_scores Map to plain object
    if (ret.confidence_scores && ret.confidence_scores instanceof Map) {
      ret.confidence_scores = Object.fromEntries(ret.confidence_scores);
    }
    return ret;
  },
});

const Debate = mongoose.model("Debate", DebateSchema);

// ---------------------------------------------------------------------------
// Pre-scripted agent responses
// ---------------------------------------------------------------------------

interface AgentResponseBundle {
  economy: AgentOpinion;
  environment: AgentOpinion;
  citizen: AgentOpinion;
  cost: AgentOpinion;
  crossExam: string;
  verdict: string;
}

const RESPONSE_BUNDLES: Record<string, AgentResponseBundle> = {
  // ----- Example Question 1 -----
  "Should a city build a metro or improve its bus network?": {
    economy: {
      agent: "economy",
      stance: "for",
      summary:
        "A metro system delivers significantly higher long-term economic returns. Cities with metro infrastructure see 15-25% increases in property values along corridors, attract more foreign investment, and create permanent high-skill jobs in operations and maintenance.",
      arguments: [
        "Metro systems generate 3-5x more economic activity per dollar invested compared to bus improvements",
        "Property values within 500m of metro stations increase by 15-25%, expanding the tax base",
        "Construction phase alone creates 10,000-30,000 direct jobs depending on city size",
        "Reduced congestion saves businesses millions in productivity losses annually",
      ],
      confidence: 78,
      influenced_by: ["cost"],
    },
    environment: {
      agent: "environment",
      stance: "for",
      summary:
        "Metro systems are far superior for reducing carbon emissions per passenger-kilometer. An electric metro produces roughly 80% fewer emissions than diesel buses and can move 40x more passengers per hour than a dedicated bus lane.",
      arguments: [
        "Electric metro produces ~5g CO2 per passenger-km vs ~80g for diesel buses",
        "Higher capacity means fewer vehicles on roads, reducing urban heat island effect",
        "Metro encourages transit-oriented development, reducing urban sprawl",
        "Noise pollution is significantly lower than equivalent bus traffic volumes",
      ],
      confidence: 72,
      influenced_by: ["economy"],
    },
    citizen: {
      agent: "citizen",
      stance: "neutral",
      summary:
        "Citizens care most about reliability, frequency, and coverage. A metro excels on the first two but fails on the third — it only serves fixed corridors. Bus improvements can reach more neighborhoods faster and be operational within months, not decades.",
      arguments: [
        "Metro is more reliable and weatherproof, but takes 5-10 years to build",
        "Bus network improvements can serve 3x more neighborhoods immediately",
        "Accessibility matters — buses can be wheelchair-friendly within months",
        "Citizens in underserved areas need solutions now, not in a decade",
      ],
      confidence: 65,
      influenced_by: ["economy", "environment"],
    },
    cost: {
      agent: "cost",
      stance: "against",
      summary:
        "The upfront capital cost of a metro is staggering — typically $100-500 million per kilometer. Bus improvements deliver 70-80% of the mobility benefit at 5-10% of the cost. The ROI timeline for metro stretches 30-50 years.",
      arguments: [
        "Metro costs $100-500M/km vs $1-5M/km for bus rapid transit improvements",
        "Operating costs for metro require sustained government subsidies for decades",
        "Bus improvements can be implemented incrementally, spreading financial risk",
        "Cost overruns on metro projects average 40-60% above initial estimates",
      ],
      confidence: 82,
      influenced_by: ["economy", "citizen"],
    },
    crossExam:
      "The cross-examination revealed important tensions. The Economy Agent's growth projections depend on sustained ridership, which the Citizen Agent noted won't materialize for corridors not yet built. The Cost Agent challenged the Environment Agent's emission figures, noting that metro construction itself produces enormous embedded carbon. However, the Citizen Agent raised a compelling equity concern: bus improvements serve communities that can't wait a decade for relief. The panel acknowledged that a hybrid approach — phased bus improvements now with metro planning for high-demand corridors — may address multiple stakeholder concerns simultaneously.",
    verdict:
      "After careful deliberation, the Parliament recommends a phased hybrid approach. In the short term (1-3 years), invest in bus rapid transit improvements on high-demand corridors with dedicated lanes, signal priority, and electric buses. Simultaneously, begin environmental impact assessments and preliminary engineering for a metro line on the highest-traffic corridor. This approach addresses immediate citizen needs, demonstrates environmental commitment, builds economic momentum, and creates a realistic pathway to metro infrastructure. The key insight is that these aren't competing options — they're complementary phases of a comprehensive transit strategy. Budget allocation should be 70% bus improvements initially, shifting to 60% metro development by year 5 as planning matures.",
  },

  // ----- Example Question 2 -----
  "Should the government invest in nuclear energy or solar farms?": {
    economy: {
      agent: "economy",
      stance: "neutral",
      summary:
        "Both technologies offer strong economic case but with different risk profiles. Solar provides faster ROI and job creation in the short term, while nuclear offers stable, long-term energy pricing that benefits industrial planning. The optimal mix depends on the nation's current energy mix and industrial composition.",
      arguments: [
        "Solar creates 3x more jobs per dollar invested than nuclear during construction",
        "Nuclear provides baseload power stability that reduces energy price volatility",
        "Solar costs have dropped 90% in a decade; nuclear costs continue to rise",
        "Nuclear plants generate high-skill, high-wage jobs for 40-60 year careers",
      ],
      confidence: 70,
      influenced_by: ["environment", "cost"],
    },
    environment: {
      agent: "environment",
      stance: "for",
      summary:
        "Both are low-carbon, but solar is dramatically faster to deploy. Climate science demands we cut emissions this decade — solar farms can be operational in 1-2 years vs 10-15 for nuclear. The urgency of the climate crisis favors solar.",
      arguments: [
        "Solar deploys 5-10x faster than nuclear, critical for meeting 2030 targets",
        "Nuclear waste remains hazardous for 10,000+ years with no permanent storage solution",
        "Solar manufacturing is increasingly powered by renewables itself, creating a virtuous cycle",
        "Land use for solar can be dual-purpose (agrivoltaics), preserving ecosystems",
      ],
      confidence: 85,
      influenced_by: ["economy"],
    },
    citizen: {
      agent: "citizen",
      stance: "for",
      summary:
        "Public opinion strongly favors solar — it's perceived as safer, cleaner, and more community-friendly. Nuclear carries stigma from past accidents. Citizens want energy independence at the household level, which solar enables through rooftop installations.",
      arguments: [
        "78% of citizens support solar expansion vs 45% for nuclear in recent polls",
        "Solar enables energy independence — households can generate their own power",
        "No community wants a nuclear plant nearby; solar farms face less opposition",
        "Solar deployment creates local jobs in installation and maintenance",
      ],
      confidence: 75,
      influenced_by: ["environment", "cost"],
    },
    cost: {
      agent: "cost",
      stance: "for",
      summary:
        "Solar is now the cheapest form of new electricity generation in history. At $20-30/MWh, it undercuts nuclear at $150-200/MWh by a factor of 5-7. The financial case for solar is overwhelming when comparing levelized cost of energy.",
      arguments: [
        "Solar LCOE: $20-30/MWh vs Nuclear: $150-200/MWh — a 5-7x cost difference",
        "Solar projects can be financed privately with attractive returns, reducing government burden",
        "Nuclear projects routinely experience 100-300% cost overruns and decade delays",
        "Battery storage costs are falling 15% annually, addressing solar's intermittency cheaply",
      ],
      confidence: 88,
      influenced_by: ["economy", "citizen"],
    },
    crossExam:
      "The cross-examination exposed a critical gap: the Environment Agent's urgency argument was challenged by the Economy Agent, who noted that solar alone cannot provide baseload power for industrial economies. The Cost Agent acknowledged that while solar is cheaper per MWh, the total system cost including storage and grid upgrades narrows the gap. The Citizen Agent's public opinion data was challenged by the Cost Agent, who argued that sentiment doesn't account for grid reliability concerns. Most significantly, the Economy Agent proposed that a 70/30 solar-to-nuclear ratio might optimize both cost and reliability.",
    verdict:
      "The Parliament recommends a predominantly solar strategy with strategic nuclear baseload. Allocate 70% of clean energy investment to solar farms and distributed rooftop programs, with 30% directed toward next-generation small modular reactors (SMRs) for baseload stability. Solar should be prioritized for immediate deployment to meet near-term climate targets, while nuclear R&D continues for long-term grid stability. Key conditions: solar investment must include grid-scale battery storage (budget 20% of solar allocation for storage), and nuclear investment should focus exclusively on SMR technology with passive safety features to address public concerns. This balanced approach captures solar's cost advantage while maintaining the grid reliability that industrial economies require.",
  },

  // ----- Example Question 3 -----
  "Should remote work become the default for tech companies?": {
    economy: {
      agent: "economy",
      stance: "for",
      summary:
        "Remote work as default saves companies $11,000 per employee annually in real estate and operational costs, expands talent pools globally, and increases productivity by 13% according to Stanford research. The economic case is clear.",
      arguments: [
        "Companies save $11,000/employee/year on office space and overhead",
        "Access to global talent reduces hiring costs and time-to-fill by 40%",
        "Productivity increases 13% on average with remote work (Stanford study)",
        "Reduced commuting saves workers 72 minutes daily, increasing economic output",
      ],
      confidence: 80,
      influenced_by: ["citizen", "cost"],
    },
    environment: {
      agent: "environment",
      stance: "for",
      summary:
        "Remote work dramatically reduces carbon emissions from commuting and office energy use. A fully remote workforce reduces an individual's carbon footprint by 58% compared to office-based work. This is one of the fastest decarbonization levers available.",
      arguments: [
        "Remote workers produce 58% less carbon footprint than office workers",
        "Eliminating commutes removes 54 million tons of CO2 annually in the US alone",
        "Office buildings account for 40% of energy consumption in cities",
        "Reduced demand for commercial real estate allows urban green space expansion",
      ],
      confidence: 88,
      influenced_by: ["economy"],
    },
    citizen: {
      agent: "citizen",
      stance: "neutral",
      summary:
        "Citizens are divided. While 72% want flexibility, many report isolation, blurred work-life boundaries, and career advancement concerns. Junior employees particularly struggle without mentorship. The ideal is hybrid — not fully remote.",
      arguments: [
        "72% of workers want flexibility but 45% report feeling isolated",
        "Junior employees miss crucial mentorship and networking opportunities",
        "Work-life boundaries blur, leading to 25% more reported burnout",
        "Not all roles can be remote — creating a two-tier workforce perception",
      ],
      confidence: 62,
      influenced_by: ["economy", "cost"],
    },
    cost: {
      agent: "cost",
      stance: "for",
      summary:
        "The cost savings are undeniable. Commercial real estate is the second-largest expense for most companies. Remote work eliminates this almost entirely. Even accounting for home office stipends and collaboration tools, net savings exceed 60%.",
      arguments: [
        "Office space costs $8,000-15,000/employee/year in major cities",
        "Remote collaboration tools cost $500-1,000/employee/year — a 95% reduction",
        "Reduced turnover saves $15,000-25,000 per retained employee",
        "Companies can downsize headquarters, converting savings to R&D investment",
      ],
      confidence: 85,
      influenced_by: ["economy"],
    },
    crossExam:
      "The cross-examination revealed the Citizen Agent's isolation concern as the most critical challenge to the remote-first position. The Economy Agent acknowledged that productivity gains diminish after 2-3 years of pure remote work, suggesting hybrid models maintain benefits longer. The Environment Agent was challenged on the assumption that reduced office energy translates to net savings — home energy use increases partially offset office reductions. The Cost Agent presented data showing that companies with mandatory return-to-office policies saw 30% higher attrition, validating remote work's retention benefits. The panel converged on the idea that 'default' doesn't mean 'mandatory' — default remote with optional office access addresses most concerns.",
    verdict:
      "The Parliament recommends remote work as the default policy with strategic in-person touchpoints. Companies should adopt a 'remote-first, office-optional' model where remote is the standard mode of work, but physical offices are maintained as collaboration hubs for quarterly team gatherings, onboarding, and spontaneous innovation. Key policy elements: mandatory quarterly in-person meetups for team cohesion, home office stipends of $1,500/year, async-first communication protocols, and explicit career advancement criteria that don't penalize remote workers. This approach captures 85% of the cost and environmental benefits while addressing the citizen concerns about isolation and mentorship through structured in-person touchpoints.",
  },

  // ----- Example Question 4 -----
  "Should cities ban private cars from downtown areas?": {
    economy: {
      agent: "economy",
      stance: "for",
      summary:
        "Car-free downtowns increase retail revenue by 20-40%. Pedestrianized streets attract more foot traffic, longer stays, and higher spending. Cities like Barcelona and Oslo saw economic revitalization after implementing car-free zones.",
      arguments: [
        "Retail revenue increases 20-40% on pedestrianized streets",
        "Property values in car-free zones increase 10-20% within 3 years",
        "Tourism spending rises 30% in car-free areas due to improved experience",
        "Healthcare cost savings from reduced air pollution: $1,000-3,000/citizen/year",
      ],
      confidence: 75,
      influenced_by: ["citizen", "environment"],
    },
    environment: {
      agent: "environment",
      stance: "for",
      summary:
        "Banning cars from downtown reduces urban air pollution by 40-60% and noise pollution by 50-70%. This directly improves public health outcomes and creates livable urban spaces. The environmental case is overwhelming.",
      arguments: [
        "Air pollution drops 40-60% in car-free zones, reducing respiratory illness",
        "Noise pollution decreases 50-70%, improving mental health and sleep quality",
        "Urban heat islands are reduced as pavement absorbs less heat without traffic",
        "Green spaces can replace parking lots, increasing urban biodiversity",
      ],
      confidence: 90,
      influenced_by: ["economy"],
    },
    citizen: {
      agent: "citizen",
      stance: "against",
      summary:
        "While many citizens support cleaner air, a car ban disproportionately affects disabled residents, elderly people, and families with young children who depend on car access. Delivery and emergency services also face complications.",
      arguments: [
        "Disabled and elderly citizens often cannot use public transit as primary transport",
        "Families with young children need car access for school runs and appointments",
        "Emergency response times could increase without car infrastructure",
        "Working-class commuters from suburbs may lose access to downtown jobs",
      ],
      confidence: 70,
      influenced_by: ["cost", "economy"],
    },
    cost: {
      agent: "cost",
      stance: "neutral",
      summary:
        "The financial picture is complex. While cities save on road maintenance ($5-10M/km/year), the transition costs are significant: new transit infrastructure, delivery logistics overhaul, and compensation programs for affected residents.",
      arguments: [
        "Road maintenance savings: $5-10M/km/year for car-free zones",
        "Transition costs for new transit routes: $50-100M in the first 3 years",
        "Business displacement during construction can be devastating without subsidies",
        "Long-term healthcare savings from cleaner air: $1,000-3,000/citizen/year",
      ],
      confidence: 68,
      influenced_by: ["citizen", "economy"],
    },
    crossExam:
      "The cross-examination centered on the Citizen Agent's equity concerns, which the Economy Agent acknowledged as valid but addressable through exemptions and subsidies. The Environment Agent's pollution data was challenged by the Cost Agent, who questioned whether the health savings materialize quickly enough to justify transition costs. The most heated exchange was between the Citizen Agent and Economy Agent — the Citizen Agent argued that economic benefits accrue to property owners while costs fall on car-dependent workers. The panel agreed that a blanket ban is too blunt; instead, a phased approach with exemptions and alternatives is needed.",
    verdict:
      "The Parliament recommends a phased car-free downtown program with equity safeguards. Phase 1 (Year 1-2): pedestrianize the commercial core on weekends and evenings, while maintaining weekday car access. Phase 2 (Year 3-4): expand to full-time car-free zone for the commercial core, with mandatory exemptions for disabled residents, delivery vehicles during off-hours, and emergency services. Phase 3 (Year 5+): extend car-free zones to adjacent residential areas with robust public transit alternatives. Critical equity measures: free transit passes for low-income residents, accessible vehicle share programs for disabled citizens, and business transition grants for affected retailers. The key insight is that car-free doesn't mean car-hostile — it means designing streets for people first, with cars accommodated where genuinely needed.",
  },
};

// Generic fallback for custom questions
const GENERIC_BUNDLE: AgentResponseBundle = {
  economy: {
    agent: "economy",
    stance: "neutral",
    summary:
      "From an economic perspective, this policy presents both opportunities and risks. The key is understanding the cost-benefit timeline and ensuring the economic fundamentals support sustainable growth rather than short-term gains.",
    arguments: [
      "Initial investment costs must be weighed against long-term economic returns",
      "Job creation potential depends on implementation strategy and timeline",
      "Market disruption during transition could affect existing businesses",
      "Data-driven pilot programs can reduce economic risk before full rollout",
    ],
    confidence: 70,
    influenced_by: ["cost"],
  },
  environment: {
    agent: "environment",
    stance: "neutral",
    summary:
      "The environmental implications require careful lifecycle analysis. Any major policy change has cascading effects on ecosystems, resource consumption, and pollution patterns that must be modeled before implementation.",
    arguments: [
      "Full lifecycle carbon assessment should guide implementation decisions",
      "Short-term environmental costs may be necessary for long-term sustainability",
      "Community-level environmental monitoring should accompany any rollout",
      "Nature-based solutions should be prioritized where feasible",
    ],
    confidence: 65,
    influenced_by: ["economy"],
  },
  citizen: {
    agent: "citizen",
    stance: "neutral",
    summary:
      "Citizens need to see tangible, immediate benefits to support this policy. Without clear communication and visible improvements in quality of life, public support will erode regardless of long-term merits.",
    arguments: [
      "Public engagement and transparent communication are essential for buy-in",
      "Vulnerable populations must be protected from unintended consequences",
      "Citizen advisory boards should have real input into implementation",
      "Measurable quality-of-life improvements should be reported quarterly",
    ],
    confidence: 60,
    influenced_by: ["economy", "environment"],
  },
  cost: {
    agent: "cost",
    stance: "neutral",
    summary:
      "The fiscal analysis reveals significant upfront costs with uncertain payback periods. Detailed budget modeling with conservative assumptions is essential before committing public funds.",
    arguments: [
      "Implementation costs likely exceed initial estimates by 30-50%",
      "Phased rollout allows budget adjustment based on early results",
      "Public-private partnerships could share financial risk",
      "Independent financial auditing should be mandated for transparency",
    ],
    confidence: 68,
    influenced_by: ["economy", "citizen"],
  },
  crossExam:
    "The cross-examination highlighted the need for more specific data before making definitive recommendations. The Economy Agent noted that economic projections depend heavily on implementation details not yet available. The Citizen Agent emphasized that public trust must be earned through transparency and measurable results. The Cost Agent stressed the importance of contingency budgeting, while the Environment Agent called for comprehensive impact assessment before proceeding. The panel agreed that a phased, evidence-based approach with clear success metrics is the most responsible path forward.",
  verdict:
    "After thorough deliberation, the Parliament recommends a structured pilot program before any full-scale implementation. Phase 1 should establish a limited-scope trial in a representative area, with clear metrics for economic impact, environmental outcomes, citizen satisfaction, and fiscal performance. Phase 2 should evaluate results against predefined benchmarks and adjust the approach accordingly. Only after demonstrating success in the pilot should broader rollout proceed. This evidence-based approach minimizes risk while still enabling progress. The Parliament will reconvene to evaluate pilot results and refine recommendations.",
};

function getResponseBundle(question: string): AgentResponseBundle {
  // Check for exact match first
  if (RESPONSE_BUNDLES[question]) {
    return RESPONSE_BUNDLES[question];
  }
  // Check for partial match
  for (const [key, bundle] of Object.entries(RESPONSE_BUNDLES)) {
    if (question.toLowerCase().includes(key.toLowerCase().slice(0, 30))) {
      return bundle;
    }
  }
  return GENERIC_BUNDLE;
}

// ---------------------------------------------------------------------------
// SSE helper
// ---------------------------------------------------------------------------

function sendSSE(res: express.Response, event: string, data: unknown) {
  // Wrap data with type field so frontend's StreamEvent parser works
  const payload = { type: event, ...(data as object) };
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

async function streamText(
  res: express.Response,
  agent: AgentRole | null,
  eventType: "agent_token" | "cross_exam_token" | "moderator_token",
  text: string,
  delayMs = 15
) {
  const chunkSize = 3; // characters per tick
  for (let i = 0; i < text.length; i += chunkSize) {
    const chunk = text.slice(i, i + chunkSize);
    if (agent) {
      sendSSE(res, eventType, { agent, token: chunk });
    } else {
      sendSSE(res, eventType, { token: chunk });
    }
    await sleep(delayMs);
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// LLM Providers (OpenRouter, Groq, Google Gemini)
// ---------------------------------------------------------------------------

const ACTIVE_PROVIDER = process.env.ACTIVE_PROVIDER || "mock";

// OpenRouter
const OPENROUTER_API_KEY = (process.env.OPENROUTER_API_KEY || "").trim();
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || "anthropic/claude-sonnet-4-20250514";
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

// Groq (free tier: https://console.groq.com/keys)
const GROQ_API_KEY = (process.env.GROQ_API_KEY || "").trim();
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// Google Gemini (free tier: https://aistudio.google.com/apikey)
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || "").trim();
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";

// Resolve which provider, URL, key, and model to use
function getProviderConfig() {
  switch (ACTIVE_PROVIDER) {
    case "groq":
      return { url: GROQ_URL, key: GROQ_API_KEY, model: GROQ_MODEL, name: "Groq" };
    case "gemini":
      return { url: GEMINI_URL, key: GEMINI_API_KEY, model: GEMINI_MODEL, name: "Google Gemini" };
    case "openrouter":
    default:
      return { url: OPENROUTER_URL, key: OPENROUTER_API_KEY, model: OPENROUTER_MODEL, name: "OpenRouter" };
  }
}

// Robust JSON extraction from LLM responses
function extractJSON(text: string): Record<string, unknown> | null {
  // Strip markdown code fences
  let clean = text.replace(/```(?:json)?\s*\n?/g, "").replace(/```\s*/g, "").trim();

  // Try direct parse
  try { return JSON.parse(clean); } catch {}

  // Try extracting first JSON object from text (handles preamble/trailing text)
  const match = clean.match(/\{[\s\S]*\}/);
  if (match) {
    try { return JSON.parse(match[0]); } catch {}
  }

  return null;
}


const AGENT_SYSTEM_PROMPTS: Record<AgentRole, string> = {
  economy: `You are the Economy Agent in an AI Parliament debate. Analyze the question from a financial, GDP, jobs, and economic growth perspective.
You MUST respond in this exact JSON format:
{
  "stance": "for" | "against" | "neutral",
  "summary": "Your 2-3 sentence overall position",
  "arguments": ["argument 1", "argument 2", "argument 3", "argument 4"],
  "confidence": number (0-100),
  "influenced_by": ["agent_role"]
}
For "influenced_by", list which other agents' arguments most influenced your position. Use roles from: economy, environment, citizen, cost. Use an empty array [] if none influenced you.
Respond ONLY with valid JSON. No markdown, no explanation outside the JSON.`,

  environment: `You are the Environment Agent in an AI Parliament debate. Analyze the question from a carbon footprint, sustainability, and ecological impact perspective.
You MUST respond in this exact JSON format:
{
  "stance": "for" | "against" | "neutral",
  "summary": "Your 2-3 sentence overall position",
  "arguments": ["argument 1", "argument 2", "argument 3", "argument 4"],
  "confidence": number (0-100),
  "influenced_by": ["agent_role"]
}
For "influenced_by", list which other agents' arguments most influenced your position. Use roles from: economy, environment, citizen, cost. Use an empty array [] if none influenced you.
Respond ONLY with valid JSON. No markdown, no explanation outside the JSON.`,

  citizen: `You are the Citizen Agent in an AI Parliament debate. Analyze the question from the perspective of public satisfaction, accessibility, quality of life, and equity.
You MUST respond in this exact JSON format:
{
  "stance": "for" | "against" | "neutral",
  "summary": "Your 2-3 sentence overall position",
  "arguments": ["argument 1", "argument 2", "argument 3", "argument 4"],
  "confidence": number (0-100),
  "influenced_by": ["agent_role"]
}
For "influenced_by", list which other agents' arguments most influenced your position. Use roles from: economy, environment, citizen, cost. Use an empty array [] if none influenced you.
Respond ONLY with valid JSON. No markdown, no explanation outside the JSON.`,

  cost: `You are the Cost Agent in an AI Parliament debate. Analyze the question from a budget, ROI, maintenance costs, and fiscal risk perspective.
You MUST respond in this exact JSON format:
{
  "stance": "for" | "against" | "neutral",
  "summary": "Your 2-3 sentence overall position",
  "arguments": ["argument 1", "argument 2", "argument 3", "argument 4"],
  "confidence": number (0-100),
  "influenced_by": ["agent_role"]
}
For "influenced_by", list which other agents' arguments most influenced your position. Use roles from: economy, environment, citizen, cost. Use an empty array [] if none influenced you.
Respond ONLY with valid JSON. No markdown, no explanation outside the JSON.`,

  moderator: "", // moderator uses a different prompt, built dynamically
};

async function callLLM(messages: { role: string; content: string }[]): Promise<string> {
  const { url, key, model, name } = getProviderConfig();
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
      ...(ACTIVE_PROVIDER === "openrouter"
        ? { "HTTP-Referer": "http://localhost:5174", "X-Title": "AI Parliament" }
        : {}),
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 1024,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`${name} API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

async function callLLMStream(
  messages: { role: string; content: string }[],
  onToken: (token: string) => Promise<void>
): Promise<string> {
  const { url, key, model } = getProviderConfig();
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
      ...(ACTIVE_PROVIDER === "openrouter"
        ? { "HTTP-Referer": "http://localhost:5174", "X-Title": "AI Parliament" }
        : {}),
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 1024,
      stream: true,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`${name} API error ${res.status}: ${err}`);
  }

  let fullText = "";
  const reader = res.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6).trim();
      if (data === "[DONE]") continue;

      try {
        const parsed = JSON.parse(data);
        const token = parsed.choices?.[0]?.delta?.content;
        if (token) {
          fullText += token;
          await onToken(token);
        }
      } catch {
        // skip malformed lines
      }
    }
  }

  return fullText;
}

async function generateAgentOpinion(
  role: AgentRole,
  question: string
): Promise<AgentOpinion> {
  const systemPrompt = AGENT_SYSTEM_PROMPTS[role];
  const raw = await callLLM([
    { role: "system", content: systemPrompt },
    { role: "user", content: `Debate question: "${question}"` },
  ]);

  // Robustly extract JSON from LLM response
  const parsed = extractJSON(raw);
  const validRoles = ["economy", "environment", "citizen", "cost"];
  if (parsed) {
    return {
      agent: role,
      stance: (["for", "against", "neutral"].includes(parsed.stance as string)
        ? (parsed.stance as "for" | "against" | "neutral")
        : "neutral"),
      summary: (parsed.summary as string) ?? "",
      arguments: (parsed.arguments as string[]) ?? [],
      confidence: Math.min(100, Math.max(0, (parsed.confidence as number) ?? 70)),
      influenced_by: Array.isArray(parsed.influenced_by)
        ? (parsed.influenced_by as string[]).filter((r): r is AgentRole => validRoles.includes(r) && r !== role)
        : [],
    };
  }
  // Fallback if JSON extraction fails
  {
    return {
      agent: role,
      stance: "neutral",
      summary: raw.slice(0, 500),
      arguments: [],
      confidence: 70,
      influenced_by: [],
    };
  }
}

async function generateCrossExamination(
  opinions: AgentOpinion[],
  question: string
): Promise<string> {
  const opinionText = opinions
    .map((o) => `${o.agent.toUpperCase()} (${o.stance}): ${o.summary}\nArguments: ${o.arguments.join("; ")}`)
    .join("\n\n");

  return callLLM([
    {
      role: "system",
      content:
        "You are a debate analyst. Summarize the cross-examination phase of an AI Parliament debate. Identify key tensions, agreements, and compromises between the agents. Write 3-4 sentences.",
    },
    {
      role: "user",
      content: `Question: "${question}"\n\nAgent opinions:\n${opinionText}`,
    },
  ]);
}

async function generateVerdict(
  opinions: AgentOpinion[],
  crossExam: string,
  question: string
): Promise<string> {
  const opinionText = opinions
    .map((o) => `${o.agent.toUpperCase()} (${o.stance}, confidence ${o.confidence}%): ${o.summary}`)
    .join("\n");

  return callLLM([
    {
      role: "system",
      content:
        "You are the Moderator of an AI Parliament. Synthesize all agent arguments and the cross-examination into a balanced, actionable final verdict. Write 4-6 sentences recommending a clear path forward.",
    },
    {
      role: "user",
      content: `Question: "${question}"\n\nAgent opinions:\n${opinionText}\n\nCross-examination summary:\n${crossExam}`,
    },
  ]);
}

async function streamLLMToSSE(
  res: express.Response,
  agent: AgentRole | null,
  eventType: "agent_token" | "cross_exam_token" | "moderator_token",
  messages: { role: string; content: string }[]
): Promise<string> {
  return callLLMStream(messages, async (token) => {
    if (agent) {
      sendSSE(res, eventType, { agent, token });
    } else {
      sendSSE(res, eventType, { token });
    }
  });
}

function isUsingLLM(): boolean {
  const { key } = getProviderConfig();
  return ACTIVE_PROVIDER !== "mock" && key.length > 0;
}

// ---------------------------------------------------------------------------
// Express app
// ---------------------------------------------------------------------------

const app = express();
app.use(cors());
app.use(express.json());

// POST /api/debate — create a new debate
app.post("/api/debate", async (req, res) => {
  const { question } = req.body;
  if (!question || typeof question !== "string") {
    res.status(400).json({ error: "question is required" });
    return;
  }

  const debate = await Debate.create({ question });
  res.json({ debate_id: debate._id });
});

// GET /api/debate/history — list all debates (MUST be before :id route)
app.get("/api/debate/history", async (_req, res) => {
  const all = await Debate.find().sort({ created_at: -1 });
  res.json(all);
});

// GET /api/debate/:id — get debate metadata
app.get("/api/debate/:id", async (req, res) => {
  const debate = await Debate.findById(req.params.id);
  if (!debate) {
    res.status(404).json({ error: "debate not found" });
    return;
  }
  res.json({ question: debate.question });
});

// GET /api/debate/:id/stream — SSE debate stream
app.get("/api/debate/:id/stream", async (req, res) => {
  const debate = await Debate.findById(req.params.id);
  if (!debate) {
    res.status(404).json({ error: "debate not found" });
    return;
  }

  // Set up SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  // Send initial comment to keep connection alive
  res.write(":\n\n");

  const useLLM = isUsingLLM();
  const bundle = getResponseBundle(debate.question);
  const agents: AgentRole[] = ["economy", "environment", "citizen", "cost"];

  // Local mutable copy for the SSE lifecycle
  const sessionData = {
    status: "running" as DebateStatus,
    agent_opinions: [] as AgentOpinion[],
    cross_exam_rounds: [] as AgentOpinion[],
    final_verdict: null as string | null,
    confidence_scores: {} as Record<AgentRole, number>,
    completed_at: null as string | null,
  };

  try {
    // Update status to running
    await Debate.findByIdAndUpdate(debate._id, { status: "running" });

    // --- Phase 1: Agent opening arguments ---
    for (const agent of agents) {
      sendSSE(res, "agent_start", { agent });

      let opinion: AgentOpinion;

      if (useLLM) {
        // LLM mode: generate opinion via provider
        const systemPrompt = AGENT_SYSTEM_PROMPTS[agent];
        const messages = [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Debate question: "${debate.question}"` },
        ];

        // Call LLM (non-streaming for clean parsing)
        const rawText = await callLLM(messages);

        // Robustly extract JSON from LLM response
        const parsed = extractJSON(rawText);
        if (!parsed) {
          console.warn(`[${agent}] JSON extraction failed, using raw text as summary`);
        }

        const validRoles = ["economy", "environment", "citizen", "cost"];
        opinion = {
          agent,
          stance: (parsed && ["for", "against", "neutral"].includes(parsed.stance as string)
            ? (parsed.stance as "for" | "against" | "neutral")
            : "neutral"),
          summary: (parsed?.summary as string) ?? rawText.slice(0, 500),
          arguments: (parsed?.arguments as string[]) ?? [],
          confidence: Math.min(100, Math.max(0, (parsed?.confidence as number) ?? 70)),
          influenced_by: Array.isArray(parsed?.influenced_by)
            ? (parsed.influenced_by as string[]).filter((r): r is AgentRole => validRoles.includes(r) && r !== agent)
            : [],
        };

        // Stream the clean summary text to the frontend (not raw JSON)
        await streamText(res, agent, "agent_token", opinion.summary);
        for (const arg of opinion.arguments) {
          await streamText(res, agent, "agent_token", `\n• ${arg}`);
        }
      } else {
        // Mock mode: use pre-scripted response
        opinion = bundle[agent as "economy" | "environment" | "citizen" | "cost"];
        await streamText(res, agent, "agent_token", opinion.summary);
        for (const arg of opinion.arguments) {
          await streamText(res, agent, "agent_token", `\n• ${arg}`);
        }
      }

      sendSSE(res, "agent_done", { agent, data: opinion });
      sessionData.agent_opinions.push(opinion);

      // Save after each agent completes
      await Debate.findByIdAndUpdate(debate._id, {
        $push: { agent_opinions: opinion },
      });

      await sleep(300);
    }

    // --- Phase 2: Cross-examination ---
    sessionData.status = "cross_examination";
    await Debate.findByIdAndUpdate(debate._id, { status: "cross_examination" });
    sendSSE(res, "cross_exam_start", {});

    let crossExamText: string;
    if (useLLM) {
      const opinionText = sessionData.agent_opinions
        .map((o) => `${o.agent.toUpperCase()} (${o.stance}): ${o.summary}\nArguments: ${o.arguments.join("; ")}`)
        .join("\n\n");

      crossExamText = await streamLLMToSSE(res, null, "cross_exam_token", [
        {
          role: "system",
          content:
            "You are a debate analyst. Summarize the cross-examination of an AI Parliament debate. Identify key tensions, agreements, and compromises. Write 3-4 sentences.",
        },
        {
          role: "user",
          content: `Question: "${debate.question}"\n\nAgent opinions:\n${opinionText}`,
        },
      ]);
    } else {
      crossExamText = bundle.crossExam;
      await streamText(res, null, "cross_exam_token", crossExamText);
    }

    sendSSE(res, "cross_exam_done", {});
    await sleep(500);

    // --- Phase 3: Moderator verdict ---
    sessionData.status = "moderating";
    await Debate.findByIdAndUpdate(debate._id, { status: "moderating" });
    sendSSE(res, "moderator_start", {});

    let verdictText: string;
    if (useLLM) {
      const opinionText = sessionData.agent_opinions
        .map((o) => `${o.agent.toUpperCase()} (${o.stance}, confidence ${o.confidence}%): ${o.summary}`)
        .join("\n");

      // Call LLM non-streamingly for clean text
      const rawVerdict = await callLLM([
        {
          role: "system",
          content:
            "You are the Moderator of an AI Parliament. Synthesize all agent arguments and cross-examination into a balanced, actionable final verdict. Write 4-6 sentences recommending a clear path forward. Respond with plain text only, no JSON.",
        },
        {
          role: "user",
          content: `Question: "${debate.question}"\n\nAgent opinions:\n${opinionText}\n\nCross-examination:\n${crossExamText}`,
        },
      ]);

      // Strip any JSON wrapper or markdown fences if present
      verdictText = rawVerdict
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .replace(/^\{[\s\S]*"verdict":\s*"/, "")
        .replace(/"[\s\S]*\}$/, "")
        .trim();

      // Stream the clean verdict text
      await streamText(res, "moderator", "moderator_token", verdictText, 12);
    } else {
      verdictText = bundle.verdict;
      await streamText(res, "moderator", "moderator_token", verdictText, 12);
    }

    sendSSE(res, "verdict", { data: verdictText });

    // Build confidence scores from agent opinions
    for (const opinion of sessionData.agent_opinions) {
      sessionData.confidence_scores[opinion.agent] = opinion.confidence;
    }

    // Final save: update all fields at once
    await Debate.findByIdAndUpdate(debate._id, {
      status: "completed",
      final_verdict: verdictText,
      confidence_scores: sessionData.confidence_scores,
      completed_at: new Date(),
    });

    sendSSE(res, "debate_complete", {});
  } catch (err) {
    console.error("Debate stream error:", err);
    await Debate.findByIdAndUpdate(debate._id, { status: "failed" });
    sendSSE(res, "error", { data: `Debate failed: ${err instanceof Error ? err.message : "Unknown error"}` });
  }

  res.end();
});

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------

const PORT = Number(process.env.PORT) || 8000;

async function start() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`📦 Connected to MongoDB: ${MONGO_URI}`);
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err);
    console.log("⚠️  Starting without database — data will not persist");
  }

  app.listen(PORT, () => {
    const { name, key, model } = getProviderConfig();
    console.log(`🏛️  AI Parliament backend running on http://localhost:${PORT}`);
    console.log(`📡 Active provider: ${name} (${ACTIVE_PROVIDER})`);
    console.log(`🔑 API key loaded: ${key.length > 0 ? "yes (" + key.slice(0, 10) + "...)" : "no"}`);
    console.log(`🤖 Model: ${model}`);
    console.log(`🤖 LLM enabled: ${isUsingLLM()}`);
  });
}

start();

