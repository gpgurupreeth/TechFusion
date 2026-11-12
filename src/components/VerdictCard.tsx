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
    <div className="rounded-xl bg-[#13131F] text-[#E8E8F0] p-6 sm:p-8 space-y-6 border border-[#6366F1]/30 shadow-[0_0_30px_rgba(99,102,241,0.06)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#2A2A3D] pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#818CF8] text-white flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#E8E8F0] tracking-tight">Parliament Verdict</h3>
            <p className="text-xs text-[#8888A0] mt-0.5">Synthesized by Moderator</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#6366F1]/10 text-[#818CF8] text-xs font-medium border border-[#6366F1]/20">
          Final Decision
        </span>
      </div>

      {/* Body */}
      <div className="space-y-4">
        {isStreaming && (
          <div className="text-sm text-[#E8E8F0] leading-relaxed min-h-[80px]">
            {streamingText}
            <span className="inline-block w-0.5 h-4 bg-[#6366F1] ml-0.5 animate-pulse align-middle" />
          </div>
        )}
        {!isStreaming && verdict && (
          <p className="text-sm sm:text-base text-[#E8E8F0] leading-relaxed">{verdict}</p>
        )}

        {confidenceScores && !isStreaming && (
          <div className="space-y-3 pt-4 border-t border-[#2A2A3D]">
            <p className="text-xs text-[#8888A0] font-medium uppercase tracking-wider">
              Agent Confidence Distribution
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.entries(confidenceScores) as [AgentRole, number][]).map(([role, score]) => {
                const config = AGENT_CONFIGS[role];
                return (
                  <div key={role} className="space-y-1.5 bg-[#0A0A0F] p-3 rounded-lg border border-[#2A2A3D]">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#E8E8F0] flex items-center gap-1.5">
                        <span>{config.emoji}</span>
                        <span className="font-medium">{config.label}</span>
                      </span>
                      <span className="text-[#8888A0]">{score}%</span>
                    </div>
                    <Progress value={score} className="bg-[#1C1C2E] h-1.5" indicatorClassName={config.progressColor} />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
