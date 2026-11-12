import AgentCard from "@/components/AgentCard";
import VerdictCard from "@/components/VerdictCard";
import DebateGraph from "@/components/DebateGraph";
import type { AgentOpinion } from "@/types/debate";

const DEMO_OPINIONS: AgentOpinion[] = [
  {
    agent: "economy",
    stance: "for",
    summary: "Metro system creates long-term employment, boosts real estate values around stations, and increases city productivity.",
    arguments: [
      "Generates 15,000+ construction and operations jobs",
      "Increases commercial property values by 22%",
      "Reduces congestion costs by $40M annually",
    ],
    confidence: 88,
    influenced_by: [],
  },
  {
    agent: "environment",
    stance: "for",
    summary: "Electric rail eliminates urban emissions faster than diesel or hybrid bus fleets over a 30-year lifecycle.",
    arguments: [
      "Cuts annual urban CO2 emissions by 120,000 tons",
      "Eliminates particulate matter (PM2.5) in downtown core",
    ],
    confidence: 92,
    influenced_by: ["economy"],
  },
  {
    agent: "citizen",
    stance: "against",
    summary: "Construction causes 6+ years of severe disruption for local businesses; bus rapid transit provides immediate coverage.",
    arguments: [
      "Bus lines serve low-income suburban districts faster",
      "6-year underground digging displaces local retailers",
    ],
    confidence: 76,
    influenced_by: [],
  },
  {
    agent: "cost",
    stance: "against",
    summary: "High capital expenditure ($3.2B) risks budget overruns compared to $450M Bus Rapid Transit expansion.",
    arguments: [
      "Initial capex is 7x higher than BRT network",
      "Subsurface soil risk could trigger 30% cost inflation",
    ],
    confidence: 84,
    influenced_by: ["citizen"],
  },
];

export default function DebatePreviewShowcase() {
  return (
    <div className="w-full bg-[#13131F] rounded-2xl border border-[#2A2A3D] p-5 md:p-8 space-y-6">
      {/* Window chrome */}
      <div className="flex items-center justify-between border-b border-[#2A2A3D] pb-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-rose-500/70" />
          <div className="w-3 h-3 rounded-full bg-amber-500/70" />
          <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
          <span className="text-xs text-[#8888A0] font-mono ml-2">AI Parliament Live Interface</span>
        </div>
        <span className="text-[11px] px-3 py-1 rounded-full bg-[#6366F1]/10 text-[#818CF8] font-medium border border-[#6366F1]/20">
          ● Live Preview
        </span>
      </div>

      {/* Question */}
      <div className="text-center space-y-2 py-2">
        <h4 className="text-lg md:text-xl font-bold text-[#E8E8F0] tracking-tight">
          "Should a city build a metro or improve its bus network?"
        </h4>
        <div className="flex items-center justify-center gap-2 text-xs text-[#8888A0]">
          <span className="px-2.5 py-0.5 rounded-full bg-[#6366F1] text-white font-medium text-[11px]">
            ✓ Verdict Reached
          </span>
          <span>· 4 Parliamentarians Convened</span>
        </div>
      </div>

      {/* Agent Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {DEMO_OPINIONS.map((opinion) => (
          <AgentCard key={opinion.agent} role={opinion.agent} status="done" isActive={false} opinion={opinion} />
        ))}
      </div>

      <DebateGraph opinions={DEMO_OPINIONS} />

      <VerdictCard
        verdict="The Parliament recommends a phased Hybrid Transport Strategy: Immediate rollout of Bus Rapid Transit (BRT) in suburban corridors for rapid citizen accessibility within 18 months, coupled with a targeted high-capacity underground metro line along the primary economic artery to achieve long-term carbon reduction."
        isStreaming={false}
        confidenceScores={{ economy: 88, environment: 92, citizen: 76, cost: 84, moderator: 90 }}
      />
    </div>
  );
}
