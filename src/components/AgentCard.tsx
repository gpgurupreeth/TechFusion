import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AGENT_CONFIGS } from "@/lib/agentConfig";
import type { AgentOpinion, AgentRole, AgentStatus } from "@/types/debate";

interface AgentCardProps {
  role: AgentRole;
  status: AgentStatus;
  streamingText?: string;
  opinion?: AgentOpinion;
  isActive: boolean;
}

export default function AgentCard({
  role,
  status,
  streamingText,
  opinion,
  isActive,
}: AgentCardProps) {
  const config = AGENT_CONFIGS[role];

  return (
    <div
      className={cn(
        "rounded-[12px] bg-[#1e1e2a] border p-5 transition-all duration-300 flex flex-col justify-between shadow-none",
        isActive
          ? "border-[#5266eb] ring-2 ring-[#5266eb]/20"
          : status === "done"
          ? "border-[#70707d]/30"
          : "border-[#70707d]/15 opacity-70 bg-[#171721]"
      )}
    >
      <div className="space-y-4">
        {/* Header with Avatar Monogram & Stance */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            {/* Avatar monogram bubble */}
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-[#272735] border border-[#70707d]/30 flex items-center justify-center text-base">
                <span role="img" aria-label={config.label}>
                  {config.emoji}
                </span>
              </div>
              {isActive && (
                <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#5266eb] opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-[#5266eb]" />
                </span>
              )}
            </div>

            <div>
              <h4 className="text-sm font-medium text-[#ededf3] leading-tight">
                {config.label}
              </h4>
              <p className="text-[11px] text-[#c3c3cc] mt-0.5">{config.description}</p>
            </div>
          </div>

          {opinion && (
            <Badge
              variant={
                opinion.stance === "for"
                  ? "for"
                  : opinion.stance === "against"
                  ? "against"
                  : "neutral"
              }
              className="shrink-0 text-[10px] uppercase font-semibold px-2 py-0.5"
            >
              {opinion.stance}
            </Badge>
          )}
        </div>

        {/* Content Body */}
        <div className="pt-1">
          {/* Streaming text while agent is speaking */}
          {isActive && streamingText && (
            <div className="text-xs text-[#ededf3] leading-relaxed min-h-[60px] bg-[#171721] p-3 rounded-[8px] border border-[#70707d]/30">
              {streamingText}
              <span className="inline-block w-0.5 h-3.5 bg-[#5266eb] ml-0.5 animate-pulse align-middle" />
            </div>
          )}

          {/* Final opinion */}
          {opinion && !isActive && (
            <div className="space-y-3 animate-fade-in">
              <p className="text-xs text-[#ededf3] leading-relaxed font-normal">
                {opinion.summary}
              </p>

              {opinion.arguments.length > 0 && (
                <ul className="space-y-1.5 pt-1">
                  {opinion.arguments.map((arg, i) => (
                    <li key={i} className="flex gap-2 text-[11px] text-[#c3c3cc]">
                      <span className="mt-0.5 shrink-0 text-[#5266eb] font-bold">•</span>
                      <span>{arg}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="space-y-1.5 pt-2 border-t border-[#70707d]/20">
                <div className="flex justify-between text-[11px] text-[#c3c3cc]">
                  <span>Confidence Score</span>
                  <span className="font-medium text-[#ededf3]">{opinion.confidence}%</span>
                </div>
                <Progress
                  value={opinion.confidence}
                  indicatorClassName={config.progressColor}
                />
              </div>
            </div>
          )}

          {/* Idle state */}
          {status === "idle" && (
            <div className="h-14 flex items-center justify-center bg-[#171721] rounded-[8px] border border-dashed border-[#70707d]/30">
              <span className="text-xs text-[#c3c3cc]/60">Awaiting turn...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


