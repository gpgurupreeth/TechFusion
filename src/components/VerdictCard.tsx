import { Progress } from "@/components/ui/progress";
import { AGENT_CONFIGS } from "@/lib/agentConfig";
import type { AgentRole } from "@/types/debate";
import { Scale } from "lucide-react";

interface VerdictCardProps {
  verdict: string;
  streamingText?: string;
  isStreaming: boolean;
  confidenceScores?: Record<AgentRole, number>;
}

export default function VerdictCard({
  verdict,
  streamingText,
  isStreaming,
  confidenceScores,
}: VerdictCardProps) {
  return (
    <div className="rounded-[12px] bg-[#1e1e2a] text-[#ededf3] p-6 sm:p-8 space-y-6 animate-fade-in border border-[#5266eb]/30 shadow-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#70707d]/20 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#5266eb] text-white flex items-center justify-center">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-medium tracking-wide text-[#ededf3]">
              Parliament Verdict
            </h3>
            <p className="text-xs text-[#c3c3cc] font-normal">Synthesized by Moderator</p>
          </div>
        </div>

        <span className="px-3.5 py-1 rounded-full bg-[#5266eb]/20 text-[#5266eb] text-xs font-medium tracking-wide uppercase border border-[#5266eb]/30">
          Final Decision
        </span>
      </div>

      {/* Body */}
      <div className="space-y-4">
        {/* Streaming verdict */}
        {isStreaming && (
          <div className="text-base text-[#ededf3] leading-relaxed min-h-[80px] font-normal">
            {streamingText}
            <span className="inline-block w-0.5 h-4 bg-[#5266eb] ml-0.5 animate-pulse align-middle" />
          </div>
        )}

        {/* Final verdict text */}
        {!isStreaming && verdict && (
          <p className="text-base sm:text-lg text-[#ededf3] leading-relaxed font-normal">
            {verdict}
          </p>
        )}

        {/* Confidence / Influence scores per agent */}
        {confidenceScores && !isStreaming && (
          <div className="space-y-3 pt-4 border-t border-[#70707d]/20">
            <p className="text-xs text-[#c3c3cc] font-medium uppercase tracking-wider">
              Agent Vector Weight Distribution
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.entries(confidenceScores) as [AgentRole, number][]).map(
                ([role, score]) => {
                  const config = AGENT_CONFIGS[role];
                  return (
                    <div key={role} className="space-y-1.5 bg-[#171721] p-3 rounded-[8px] border border-[#70707d]/20">
                      <div className="flex justify-between text-xs font-normal">
                        <span className="text-[#ededf3] flex items-center gap-1.5">
                          <span>{config.emoji}</span>
                          <span className="font-medium">{config.label}</span>
                        </span>
                        <span className="text-[#c3c3cc]">{score}%</span>
                      </div>
                      <Progress
                        value={score}
                        className="bg-[#272735] h-1.5"
                        indicatorClassName={config.progressColor}
                      />
                    </div>
                  );
                }
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


