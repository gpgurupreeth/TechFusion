import { AGENT_CONFIGS, DEBATE_AGENTS } from "@/lib/agentConfig";
import { Scale, Sparkles, HelpCircle, CheckCircle2 } from "lucide-react";

export default function ParliamentFlow() {
  return (
    <div className="w-full bg-[#1e1e2a] rounded-[16px] border border-[#70707d]/20 p-6 md:p-10 space-y-8 shadow-none relative overflow-hidden">
      {/* Background glow accent */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#5266eb]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="text-center space-y-2 relative z-10 max-w-md mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#272735] border border-[#70707d]/30 text-[#c3c3cc] text-xs font-medium">
          <Sparkles className="w-3.5 h-3.5 text-[#5266eb]" />
          <span>Convergence Architecture</span>
        </div>
        <h3 className="font-display text-xl sm:text-2xl font-medium text-[#ededf3] tracking-wide">
          How Perspectives Converge
        </h3>
        <p className="text-xs text-[#c3c3cc]">
          Every question flows through four domain-specialized vectors before synthesis.
        </p>
      </div>

      {/* Flow Diagram Stage */}
      <div className="relative z-10 space-y-8 max-w-4xl mx-auto">
        {/* Stage 1: Question Input */}
        <div className="flex justify-center">
          <div className="flex items-center gap-3 px-5 py-3 rounded-full bg-[#272735] border border-[#5266eb]/40 text-[#ededf3] text-xs sm:text-sm font-medium shadow-none">
            <HelpCircle className="w-4 h-4 text-[#5266eb]" />
            <span>"Should a city build a metro or improve its bus network?"</span>
          </div>
        </div>

        {/* SVG Connecting Flow Lines (Question -> 4 Agents) */}
        <div className="relative h-12 hidden md:block">
          <svg className="w-full h-full" viewBox="0 0 800 48" fill="none">
            {/* 4 lines fanning out from center top (400,0) to 4 columns */}
            <path d="M400 0 L100 48" stroke="#5266eb" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6" />
            <path d="M400 0 L300 48" stroke="#5266eb" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6" />
            <path d="M400 0 L500 48" stroke="#5266eb" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6" />
            <path d="M400 0 L700 48" stroke="#5266eb" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6" />
          </svg>
        </div>

        {/* Stage 2: 4 Independent Agents */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {DEBATE_AGENTS.map((role) => {
            const config = AGENT_CONFIGS[role];
            return (
              <div
                key={role}
                className="bg-[#171721] rounded-[12px] p-4 border border-[#70707d]/20 space-y-2 relative group hover:border-[#5266eb]/50 transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xl" role="img" aria-label={config.label}>
                    {config.emoji}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#272735] text-[#c3c3cc] border border-[#70707d]/20 font-medium">
                    Vector Node
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#ededf3]">{config.label}</h4>
                  <p className="text-[11px] text-[#c3c3cc]/70 line-clamp-2 mt-0.5">
                    {config.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* SVG Connecting Flow Lines (4 Agents -> Moderator) */}
        <div className="relative h-12 hidden md:block">
          <svg className="w-full h-full" viewBox="0 0 800 48" fill="none">
            <path d="M100 0 L400 48" stroke="#5266eb" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6" />
            <path d="M300 0 L400 48" stroke="#5266eb" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6" />
            <path d="M500 0 L400 48" stroke="#5266eb" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6" />
            <path d="M700 0 L400 48" stroke="#5266eb" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6" />
          </svg>
        </div>

        {/* Stage 3: The Moderator Synthesis */}
        <div className="flex justify-center">
          <div className="w-full max-w-lg bg-[#272735] rounded-[12px] border border-[#5266eb]/50 p-5 space-y-3 relative text-center">
            <div className="w-10 h-10 rounded-full bg-[#5266eb] text-white flex items-center justify-center mx-auto shadow-none">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display text-base font-semibold text-[#ededf3]">
                ⚖️ Moderator Synthesis
              </h4>
              <p className="text-xs text-[#c3c3cc] max-w-sm mx-auto mt-1 leading-relaxed">
                Evaluates arguments, identifies consensus, detects economic vs. ecological trade-offs, and weighs probabilities.
              </p>
            </div>
          </div>
        </div>

        {/* Stage 4: Final Verdict Output */}
        <div className="flex justify-center pt-2">
          <div className="flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-[#5266eb]/20 border border-[#5266eb]/40 text-[#ededf3] text-xs sm:text-sm font-medium">
            <CheckCircle2 className="w-4 h-4 text-[#5266eb]" />
            <span>Final Parliament Verdict & Weight Distribution</span>
          </div>
        </div>
      </div>
    </div>
  );
}
