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
        "rounded-xl bg-[#13131F] border p-5 transition-all duration-300 flex flex-col justify-between",
        isActive
          ? "border-[#6366F1] ring-2 ring-[#6366F1]/20 shadow-[0_0_20px_rgba(99,102,241,0.08)]"
          : status === "done"
          ? "border-[#2A2A3D]"
          : "border-[#2A2A3D]/50 opacity-60"
      )}
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-[#1C1C2E] border border-[#2A2A3D] flex items-center justify-center text-base">
                <span role="img" aria-label={config.label}>{config.emoji}</span>
              </div>
              {isActive && (
                <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6366F1] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#6366F1]" />
                </span>
              )}
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#E8E8F0] leading-tight">{config.label}</h4>
              <p className="text-[11px] text-[#8888A0] mt-0.5 leading-snug">{config.description}</p>
            </div>
          </div>
          {opinion && (
            <Badge
              variant={opinion.stance === "for" ? "for" : opinion.stance === "against" ? "against" : "neutral"}
              className="shrink-0 text-[10px] uppercase font-semibold px-2 py-0.5"
            >
              {opinion.stance}
            </Badge>
          )}
        </div>

        {/* Content */}
        <div className="pt-1">
          {isActive && streamingText && (
            <div className="text-xs text-[#E8E8F0] leading-relaxed min-h-[60px] bg-[#0A0A0F] p-3 rounded-lg border border-[#2A2A3D]">
              {streamingText}
              <span className="inline-block w-0.5 h-3.5 bg-[#6366F1] ml-0.5 animate-pulse align-middle" />
            </div>
          )}

          {opinion && !isActive && (
            <div className="space-y-3 animate-fade-in">
              <p className="text-xs text-[#E8E8F0] leading-relaxed">{opinion.summary}</p>
              {opinion.arguments.length > 0 && (
                <ul className="space-y-1.5 pt-1">
                  {opinion.arguments.map((arg, i) => (
                    <li key={i} className="flex gap-2 text-[11px] text-[#8888A0]">
                      <span className="mt-0.5 shrink-0 text-[#6366F1] font-bold">•</span>
                      <span>{arg}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="space-y-1.5 pt-2 border-t border-[#2A2A3D]">
                <div className="flex justify-between text-[11px] text-[#8888A0]">
                  <span>Confidence</span>
                  <span className="font-medium text-[#E8E8F0]">{opinion.confidence}%</span>
                </div>
                <Progress value={opinion.confidence} indicatorClassName={config.progressColor} />
              </div>
            </div>
          )}

          {status === "idle" && (
            <div className="h-14 flex items-center justify-center bg-[#0A0A0F] rounded-lg border border-dashed border-[#2A2A3D]">
              <span className="text-xs text-[#565668]">Awaiting turn...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
