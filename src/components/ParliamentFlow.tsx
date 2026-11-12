import { AGENT_CONFIGS, DEBATE_AGENTS } from "@/lib/agentConfig";
import { Scale, Sparkles, HelpCircle, CheckCircle2 } from "lucide-react";

export default function ParliamentFlow() {
  return (
    <div className="w-full bg-[#13131F] rounded-2xl border border-[#2A2A3D] p-6 md:p-10 space-y-8 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#6366F1]/8 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="text-center space-y-2 relative z-10 max-w-md mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1C1C2E] border border-[#2A2A3D] text-[#8888A0] text-xs font-medium">
          <Sparkles className="w-3.5 h-3.5 text-[#6366F1]" />
          <span>Convergence Architecture</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-[#E8E8F0] tracking-tight">
          How Perspectives Converge
        </h3>
        <p className="text-xs text-[#8888A0]">
          Every question flows through four domain-specialized agents before synthesis.
        </p>
      </div>

      <div className="relative z-10 space-y-8 max-w-4xl mx-auto">
        {/* Stage 1: Question Input */}
        <div className="flex justify-center">
          <div className="flex items-center gap-3 px-5 py-3 rounded-full bg-[#1C1C2E] border border-[#6366F1]/30 text-[#E8E8F0] text-xs sm:text-sm font-medium">
            <HelpCircle className="w-4 h-4 text-[#6366F1]" />
            <span>"Should a city build a metro or improve its bus network?"</span>
          </div>
        </div>

        {/* SVG fan lines */}
        <div className="relative h-12 hidden md:block">
          <svg className="w-full h-full" viewBox="0 0 800 48" fill="none">
            {[100, 300, 500, 700].map((x, i) => (
              <path key={i} d={`M400 0 L${x} 48`}
                stroke="#6366F1" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.4" />
            ))}
          </svg>
        </div>

        {/* Stage 2: 4 Agents */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {DEBATE_AGENTS.map((role) => {
            const config = AGENT_CONFIGS[role];
            return (
              <div key={role}
                className="bg-[#0A0A0F] rounded-xl p-4 border border-[#2A2A3D] space-y-2 group hover:border-[#6366F1]/40 transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xl" role="img" aria-label={config.label}>{config.emoji}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#1C1C2E] text-[#8888A0] border border-[#2A2A3D] font-medium">
                    Agent
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#E8E8F0]">{config.label}</h4>
                  <p className="text-[11px] text-[#8888A0] line-clamp-2 mt-0.5">{config.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* SVG converge lines */}
        <div className="relative h-12 hidden md:block">
          <svg className="w-full h-full" viewBox="0 0 800 48" fill="none">
            {[100, 300, 500, 700].map((x, i) => (
              <path key={i} d={`M${x} 0 L400 48`}
                stroke="#6366F1" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.4" />
            ))}
          </svg>
        </div>

        {/* Stage 3: Moderator */}
        <div className="flex justify-center">
          <div className="w-full max-w-lg bg-[#0A0A0F] rounded-xl border border-[#6366F1]/30 p-5 space-y-3 text-center shadow-[0_0_20px_rgba(99,102,241,0.06)]">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#818CF8] text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/20">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-bold text-[#E8E8F0]">⚖️ Moderator Synthesis</h4>
              <p className="text-xs text-[#8888A0] max-w-sm mx-auto mt-1 leading-relaxed">
                Evaluates arguments, identifies consensus, detects trade-offs, and weighs probabilities.
              </p>
            </div>
          </div>
        </div>

        {/* Stage 4: Verdict */}
        <div className="flex justify-center pt-2">
          <div className="flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/30 text-[#E8E8F0] text-xs sm:text-sm font-medium">
            <CheckCircle2 className="w-4 h-4 text-[#6366F1]" />
            <span>Final Parliament Verdict & Weight Distribution</span>
          </div>
        </div>
      </div>
    </div>
  );
}
