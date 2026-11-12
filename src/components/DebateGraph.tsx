import { useMemo } from "react";
import { AGENT_CONFIGS, DEBATE_AGENTS } from "@/lib/agentConfig";
import type { AgentOpinion, AgentRole } from "@/types/debate";

interface DebateGraphProps {
  opinions: AgentOpinion[];
}

const AGENT_ANGLES: Record<AgentRole, number> = {
  economy: 0,
  environment: 90,
  cost: 180,
  citizen: 270,
  moderator: 0,
};

const STANCE_COLORS: Record<string, string> = {
  for: "#34d399",
  against: "#f87171",
  neutral: "#fbbf24",
};

function getCirclePos(angle: number, radius: number, cx: number, cy: number) {
  const rad = (angle * Math.PI) / 180;
  return { x: cx + radius * Math.sin(rad), y: cy - radius * Math.cos(rad) };
}

export default function DebateGraph({ opinions }: DebateGraphProps) {
  const width = 480;
  const height = 300;
  const cx = width / 2;
  const cy = height / 2;
  const radius = 100;

  const nodes = useMemo(() => {
    const agentNodes = DEBATE_AGENTS.map((role) => {
      const pos = getCirclePos(AGENT_ANGLES[role], radius, cx, cy);
      const opinion = opinions.find((o) => o.agent === role);
      return {
        id: role,
        x: pos.x,
        y: pos.y,
        emoji: AGENT_CONFIGS[role].emoji,
        label: AGENT_CONFIGS[role].label.replace(" Agent", ""),
        stance: opinion?.stance ?? "neutral",
        confidence: opinion?.confidence ?? 0,
        hasOpinion: !!opinion,
      };
    });
    return [
      ...agentNodes,
      {
        id: "moderator" as AgentRole,
        x: cx, y: cy,
        emoji: AGENT_CONFIGS.moderator.emoji,
        label: "Moderator",
        stance: "neutral",
        confidence: 0,
        hasOpinion: opinions.some((o) => o.agent === "moderator"),
      },
    ];
  }, [opinions, cx, cy]);

  const edges = useMemo(() => {
    const result: { from: typeof nodes[0]; to: typeof nodes[0]; type: "influence" | "moderator" }[] = [];
    for (const opinion of opinions) {
      const targetNode = nodes.find((n) => n.id === opinion.agent);
      if (!targetNode) continue;
      for (const source of opinion.influenced_by) {
        const sourceNode = nodes.find((n) => n.id === source);
        if (sourceNode) result.push({ from: sourceNode, to: targetNode, type: "influence" });
      }
      if (opinion.agent !== "moderator") {
        const modNode = nodes.find((n) => n.id === "moderator");
        if (modNode) result.push({ from: targetNode, to: modNode, type: "moderator" });
      }
    }
    return result;
  }, [opinions, nodes]);

  if (opinions.length === 0) return null;

  return (
    <div className="rounded-xl border border-[#2A2A3D] bg-[#13131F] p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-[#8888A0] font-medium uppercase tracking-wider">
          Argument Influence Graph
        </p>
        <span className="text-[11px] text-[#565668]">Live vector interactions</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxHeight: 300 }}
        aria-label="Argument influence graph">
        <g>
          {edges.map((edge, i) => {
            const dx = edge.to.x - edge.from.x;
            const dy = edge.to.y - edge.from.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const shortenBy = 26;
            const x1 = edge.from.x + (dx / dist) * shortenBy;
            const y1 = edge.from.y + (dy / dist) * shortenBy;
            const x2 = edge.to.x - (dx / dist) * shortenBy;
            const y2 = edge.to.y - (dy / dist) * shortenBy;
            if (edge.type === "influence") {
              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2;
              const perpX = (-dy / dist) * 15;
              const perpY = (dx / dist) * 15;
              return (
                <path key={`edge-${i}`}
                  d={`M ${x1} ${y1} Q ${midX + perpX} ${midY + perpY} ${x2} ${y2}`}
                  fill="none" stroke="#6366F1" strokeWidth={1.5} strokeDasharray="4 3" opacity={0.8}
                />
              );
            }
            return (
              <line key={`edge-${i}`}
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="#2A2A3D" strokeWidth={1.5} opacity={0.8}
              />
            );
          })}
        </g>
        <g>
          {nodes.map((node) => {
            const isModerator = node.id === "moderator";
            const fillColor = isModerator ? "#6366F1" : "#1C1C2E";
            const strokeColor = isModerator ? "#818CF8" : STANCE_COLORS[node.stance];
            const nodeRadius = isModerator ? 26 : 22;
            return (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                {node.hasOpinion && !isModerator && (
                  <circle r={nodeRadius + 4} fill="none"
                    stroke={STANCE_COLORS[node.stance]} strokeWidth={1.5} opacity={0.3}
                  />
                )}
                <circle r={nodeRadius} fill={fillColor}
                  stroke={strokeColor} strokeWidth={isModerator ? 2 : 1.5}
                />
                <text textAnchor="middle" dominantBaseline="central"
                  fontSize={isModerator ? "18px" : "15px"} style={{ pointerEvents: "none" }}>
                  {node.emoji}
                </text>
                <text textAnchor="middle" y={nodeRadius + 16} fontSize="11px"
                  fontWeight="500" fill="#E8E8F0" style={{ pointerEvents: "none" }}>
                  {node.label}
                </text>
                {!isModerator && node.hasOpinion && (
                  <text textAnchor="middle" y={nodeRadius + 28} fontSize="9px"
                    fontWeight="600" fill={STANCE_COLORS[node.stance]}
                    style={{ pointerEvents: "none" }}>
                    {node.stance}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
