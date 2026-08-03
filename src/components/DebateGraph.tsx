import { useMemo } from "react";
import { AGENT_CONFIGS, DEBATE_AGENTS } from "@/lib/agentConfig";
import type { AgentOpinion, AgentRole } from "@/types/debate";

interface DebateGraphProps {
  opinions: AgentOpinion[];
}

// Circular layout positions for agents (angle in degrees, 0 = top)
const AGENT_ANGLES: Record<AgentRole, number> = {
  economy: 0,       // top
  environment: 90,  // right
  cost: 180,        // bottom
  citizen: 270,     // left
  moderator: 0,     // center
};

const STANCE_COLORS: Record<string, string> = {
  for: "#34d399",     // emerald
  against: "#f87171", // rose
  neutral: "#fbbf24", // amber
};

function getCirclePos(angle: number, radius: number, cx: number, cy: number) {
  const rad = (angle * Math.PI) / 180;
  return {
    x: cx + radius * Math.sin(rad),
    y: cy - radius * Math.cos(rad),
  };
}

export default function DebateGraph({ opinions }: DebateGraphProps) {
  const width = 480;
  const height = 300;
  const cx = width / 2;
  const cy = height / 2;
  const radius = 100;

  // Compute node positions
  const nodes = useMemo(() => {
    const agentNodes = DEBATE_AGENTS.map((role) => {
      const angle = AGENT_ANGLES[role];
      const pos = getCirclePos(angle, radius, cx, cy);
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
        x: cx,
        y: cy,
        emoji: AGENT_CONFIGS.moderator.emoji,
        label: "Moderator",
        stance: "neutral",
        confidence: 0,
        hasOpinion: opinions.some((o) => o.agent === "moderator"),
      },
    ];
  }, [opinions, cx, cy]);

  // Compute edges
  const edges = useMemo(() => {
    const result: { from: typeof nodes[0]; to: typeof nodes[0]; type: "influence" | "moderator" }[] = [];

    for (const opinion of opinions) {
      const targetNode = nodes.find((n) => n.id === opinion.agent);
      if (!targetNode) continue;

      // Influence edges from other agents
      for (const source of opinion.influenced_by) {
        const sourceNode = nodes.find((n) => n.id === source);
        if (sourceNode) {
          result.push({ from: sourceNode, to: targetNode, type: "influence" });
        }
      }

      // Agent → Moderator edge
      if (opinion.agent !== "moderator") {
        const modNode = nodes.find((n) => n.id === "moderator");
        if (modNode) {
          result.push({ from: targetNode, to: modNode, type: "moderator" });
        }
      }
    }

    return result;
  }, [opinions, nodes]);

  if (opinions.length === 0) return null;

  return (
    <div className="rounded-[12px] border border-[#70707d]/20 bg-[#1e1e2a] p-5 shadow-none">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-[#c3c3cc] font-medium uppercase tracking-wider">
          Argument Influence Graph
        </p>
        <span className="text-[11px] text-[#c3c3cc]/60">Live vector interactions</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        style={{ maxHeight: 300 }}
        aria-label="Argument influence graph showing connections between agents"
      >
        {/* Edges */}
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
              const ctrlX = midX + perpX;
              const ctrlY = midY + perpY;
              return (
                <path
                  key={`edge-${i}`}
                  d={`M ${x1} ${y1} Q ${ctrlX} ${ctrlY} ${x2} ${y2}`}
                  fill="none"
                  stroke="#5266eb"
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                  opacity={0.8}
                />
              );
            }
            return (
              <line
                key={`edge-${i}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#70707d"
                strokeWidth={1.5}
                opacity={0.5}
              />
            );
          })}
        </g>

        {/* Nodes */}
        <g>
          {nodes.map((node) => {
            const isModerator = node.id === "moderator";
            const fillColor = isModerator ? "#5266eb" : "#272735";
            const strokeColor = isModerator ? "#ededf3" : STANCE_COLORS[node.stance];
            const nodeRadius = isModerator ? 26 : 22;

            return (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                {/* Outer glow for active nodes */}
                {node.hasOpinion && !isModerator && (
                  <circle
                    r={nodeRadius + 4}
                    fill="none"
                    stroke={STANCE_COLORS[node.stance]}
                    strokeWidth={1.5}
                    opacity={0.4}
                  />
                )}
                {/* Main circle */}
                <circle
                  r={nodeRadius}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={isModerator ? 2 : 1.5}
                />
                {/* Emoji */}
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={isModerator ? "18px" : "15px"}
                  style={{ pointerEvents: "none" }}
                >
                  {node.emoji}
                </text>
                {/* Label */}
                <text
                  textAnchor="middle"
                  y={nodeRadius + 16}
                  fontSize="11px"
                  fontWeight="500"
                  fill="#ededf3"
                  style={{ pointerEvents: "none" }}
                >
                  {node.label}
                </text>
                {/* Stance badge */}
                {!isModerator && node.hasOpinion && (
                  <text
                    textAnchor="middle"
                    y={nodeRadius + 28}
                    fontSize="9px"
                    fontWeight="600"
                    fill={STANCE_COLORS[node.stance]}
                    style={{ pointerEvents: "none", textTransform: "uppercase" }}
                  >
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

