"use client";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { BentoGrid, BentoCard } from "@/components/ui/bento-grid";
import { useDebateStream } from "@/hooks/useDebateStream";
import { useMockDebateStream } from "@/hooks/useMockDebateStream";
import { AGENT_CONFIGS, DEBATE_AGENTS } from "@/lib/agentConfig";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  TrendingUp,
  Shield,
  GraduationCap,
  Scale,
  Loader2,
  RotateCcw,
  Key,
  AlertTriangle,
} from "lucide-react";
import axios from "axios";
import type { AgentRole, AgentOpinion } from "@/types/debate";

/* ------------------------------------------------------------------ */
/*  Perspective mapping: agent role → card label                       */
/* ------------------------------------------------------------------ */
const PERSPECTIVE_MAP: Record<string, { label: string; icon: React.ReactNode; role: AgentRole }> = {
  economy: { label: "Economic", icon: <TrendingUp className="h-12 w-12" />, role: "economy" },
  environment: { label: "Ethical", icon: <Shield className="h-12 w-12" />, role: "environment" },
  citizen: { label: "Education", icon: <GraduationCap className="h-12 w-12" />, role: "citizen" },
};

/* ------------------------------------------------------------------ */
/*  Stance colors (light theme)                                        */
/* ------------------------------------------------------------------ */
const STANCE_TEXT: Record<string, string> = {
  for: "text-emerald-400",
  against: "text-rose-400",
  neutral: "text-amber-400",
};

const STANCE_BG: Record<string, string> = {
  for: "bg-emerald-500/10 border-emerald-500/20",
  against: "bg-rose-500/10 border-rose-500/20",
  neutral: "bg-amber-500/10 border-amber-500/20",
};

/* ------------------------------------------------------------------ */
/*  Deliberation message                                               */
/* ------------------------------------------------------------------ */
function DeliberationMessage({
  opinion,
  isLatest,
}: {
  opinion: AgentOpinion;
  isLatest: boolean;
}) {
  const config = AGENT_CONFIGS[opinion.agent];
  const perspective = PERSPECTIVE_MAP[opinion.agent];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "flex gap-4 p-4 rounded-xl border transition-all",
        isLatest
          ? "bg-[#1C1C2E]/80 border-[#6366F1]/30 shadow-sm"
          : "bg-[#13131F]/40 border-[#2A2A3D]"
      )}
    >
      {/* Avatar */}
      <div className="shrink-0 w-10 h-10 rounded-full bg-[#1C1C2E] border border-[#2A2A3D] flex items-center justify-center text-lg">
        {config.emoji}
      </div>

      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-sm font-semibold text-[#E8E8F0]">
            {perspective?.label ?? config.label}
          </span>
          <span className="text-xs text-[#565668]">→</span>
          <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full border", STANCE_BG[opinion.stance], STANCE_TEXT[opinion.stance])}>
            {opinion.stance}
          </span>
          {isLatest && (
            <span className="flex items-center gap-1 text-[10px] text-[#6366F1] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6366F1] animate-pulse" />
              Latest
            </span>
          )}
        </div>

        {/* Summary */}
        <p className="text-sm text-[#E8E8F0] leading-relaxed">{opinion.summary}</p>

        {/* Arguments */}
        {opinion.arguments.length > 0 && (
          <ul className="mt-2 space-y-1">
            {opinion.arguments.map((arg, i) => (
              <li key={i} className="flex gap-2 text-xs text-[#8888A0]">
                <span className="text-[#6366F1] font-bold mt-0.5 shrink-0">•</span>
                <span>{arg}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Live Agent Card (light theme)                                      */
/* ------------------------------------------------------------------ */
function LiveAgentCard({
  role,
  status,
  streamingText,
  opinion,
  isActive,
}: {
  role: AgentRole;
  status: "idle" | "thinking" | "done";
  streamingText?: string;
  opinion?: AgentOpinion;
  isActive: boolean;
}) {
  const config = AGENT_CONFIGS[role];

  return (
    <div
      className={cn(
        "rounded-xl border p-4 transition-all duration-300 flex flex-col",
        isActive
          ? "bg-[#13131F] border-[#6366F1] shadow-[0_0_16px_rgba(99,102,241,0.12)]"
          : status === "done"
          ? "bg-[#1C1C2E]/70 border-[#2A2A3D]"
          : "bg-[#13131F]/30 border-[#2A2A3D]/50 opacity-60"
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2.5 mb-3">
        <div className="relative">
          <div className="w-9 h-9 rounded-full bg-[#1C1C2E] border border-[#2A2A3D] flex items-center justify-center text-base">
            {config.emoji}
          </div>
          {isActive && (
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6366F1] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#6366F1]" />
            </span>
          )}
        </div>
        <div>
          <h4 className="text-sm font-medium text-[#E8E8F0] leading-tight">
            {config.label.replace(" Agent", "")}
          </h4>
          <p className="text-[10px] text-[#8888A0] mt-0.5">
            {status === "thinking" ? "Speaking..." : status === "done" ? "Complete" : "Awaiting turn"}
          </p>
        </div>
        {opinion && (
          <Badge
            variant={opinion.stance === "for" ? "for" : opinion.stance === "against" ? "against" : "neutral"}
            className="ml-auto shrink-0 text-[10px] uppercase font-semibold px-2 py-0.5"
          >
            {opinion.stance}
          </Badge>
        )}
      </div>

      {/* Content */}
      {isActive && streamingText && (
        <div className="text-xs text-[#E8E8F0] leading-relaxed min-h-[48px] bg-[#13131F] p-3 rounded-lg border border-[#2A2A3D]/50">
          {streamingText}
          <span className="inline-block w-0.5 h-3 bg-[#6366F1] ml-0.5 animate-pulse align-middle" />
        </div>
      )}

      {opinion && !isActive && (
        <div className="space-y-2">
          <p className="text-xs text-[#E8E8F0] leading-relaxed">{opinion.summary}</p>
          <div className="flex justify-between text-[10px] text-[#8888A0] pt-1 border-t border-[#2A2A3D]/50">
            <span>Confidence</span>
            <span className="font-medium text-[#E8E8F0]">{opinion.confidence}%</span>
          </div>
          <Progress value={opinion.confidence} indicatorClassName={config.progressColor} className="h-1 bg-black/5" />
        </div>
      )}

      {status === "idle" && (
        <div className="h-12 flex items-center justify-center bg-[#13131F] rounded-lg border border-dashed border-[#2A2A3D]">
          <span className="text-[10px] text-[#565668]">Awaiting turn...</span>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Debate Graph (light theme)                                         */
/* ------------------------------------------------------------------ */
function LightDebateGraph({ opinions }: { opinions: AgentOpinion[] }) {
  const width = 480;
  const height = 300;
  const cx = width / 2;
  const cy = height / 2;
  const radius = 100;

  const ANGLES: Record<AgentRole, number> = {
    economy: 0,
    environment: 90,
    cost: 180,
    citizen: 270,
    moderator: 0,
  };

  const STANCE_COLORS: Record<string, string> = {
    for: "#10b981",
    against: "#f43f5e",
    neutral: "#f59e0b",
  };

  function getCirclePos(angle: number, r: number) {
    const rad = (angle * Math.PI) / 180;
    return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) };
  }

  const nodes = DEBATE_AGENTS.map((role) => {
    const pos = getCirclePos(ANGLES[role], radius);
    const opinion = opinions.find((o) => o.agent === role);
    return {
      id: role,
      x: pos.x,
      y: pos.y,
      emoji: AGENT_CONFIGS[role].emoji,
      label: AGENT_CONFIGS[role].label.replace(" Agent", ""),
      stance: opinion?.stance ?? "neutral",
      hasOpinion: !!opinion,
    };
  });

  const modNode = {
    id: "moderator" as AgentRole,
    x: cx,
    y: cy,
    emoji: AGENT_CONFIGS.moderator.emoji,
    label: "Moderator",
    stance: "neutral",
    hasOpinion: opinions.some((o) => o.agent === "moderator"),
  };

  const allNodes = [...nodes, modNode];

  const edges: { from: typeof modNode; to: typeof modNode; type: "influence" | "moderator" }[] = [];
  for (const opinion of opinions) {
    const target = allNodes.find((n) => n.id === opinion.agent);
    if (!target) continue;
    for (const src of opinion.influenced_by) {
      const srcNode = allNodes.find((n) => n.id === src);
      if (srcNode) edges.push({ from: srcNode, to: target, type: "influence" });
    }
    if (opinion.agent !== "moderator") {
      const mod = allNodes.find((n) => n.id === "moderator");
      if (mod) edges.push({ from: target, to: mod, type: "moderator" });
    }
  }

  if (opinions.length === 0) return null;

  return (
    <div className="rounded-xl border border-[#2A2A3D] bg-[#13131F]/60 backdrop-blur-md p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-[#8888A0] font-medium uppercase tracking-wider">
          Debate Graph
        </p>
        <span className="text-[10px] text-[#565668]">Argument influence vectors</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxHeight: 300 }}>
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
                <path
                  key={`e-${i}`}
                  d={`M ${x1} ${y1} Q ${midX + perpX} ${midY + perpY} ${x2} ${y2}`}
                  fill="none"
                  stroke="#6366F1"
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                  opacity={0.6}
                />
              );
            }
            return (
              <line key={`e-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#aaa" strokeWidth={1.5} opacity={0.4} />
            );
          })}
        </g>
        <g>
          {allNodes.map((node) => {
            const isMod = node.id === "moderator";
            const r = isMod ? 26 : 22;
            return (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                {node.hasOpinion && !isMod && (
                  <circle r={r + 4} fill="none" stroke={STANCE_COLORS[node.stance]} strokeWidth={1.5} opacity={0.3} />
                )}
                <circle r={r} fill={isMod ? "#6366F1" : "#1C1C2E"} stroke={isMod ? "#818CF8" : STANCE_COLORS[node.stance]} strokeWidth={isMod ? 2 : 1.5} />
                <text textAnchor="middle" dominantBaseline="central" fontSize={isMod ? "18px" : "15px"} style={{ pointerEvents: "none" }}>
                  {node.emoji}
                </text>
                <text textAnchor="middle" y={r + 16} fontSize="11px" fontWeight="500" fill="#333" style={{ pointerEvents: "none" }}>
                  {node.label}
                </text>
                {!isMod && node.hasOpinion && (
                  <text textAnchor="middle" y={r + 28} fontSize="9px" fontWeight="600" fill={STANCE_COLORS[node.stance]} style={{ pointerEvents: "none", textTransform: "uppercase" as const }}>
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

/* ------------------------------------------------------------------ */
/*  Main DebateLive component                                          */
/* ------------------------------------------------------------------ */
interface DebateLiveProps {
  debateId: string;
  question: string;
  onBack: () => void;
  onNewDebate: () => void;
  mock?: boolean;
}

const TAB_TRANSITION = {
  duration: 0.4,
  ease: [0.22, 1, 0.36, 1] as const,
};

export default function DebateLive({ debateId, question, onBack, onNewDebate, mock }: DebateLiveProps) {
  const realStream = useDebateStream(mock ? null : debateId);
  const mockStream = useMockDebateStream(!!mock);

  const { status, activeAgent, agentTokens, opinions, verdict, verdictTokens, error } = mock ? mockStream : realStream;
  const errorType = mock ? null : realStream.errorType;
  const navigate = useNavigate();

  const [fetchedQuestion, setFetchedQuestion] = useState(question);

  useEffect(() => {
    if (!question && debateId) {
      axios
        .get<{ question: string }>(`/api/debate/${debateId}`)
        .then((res) => setFetchedQuestion(res.data.question))
        .catch(() => setFetchedQuestion("Debate in progress..."));
    }
  }, [debateId, question]);

  const getAgentStatus = (role: AgentRole): "idle" | "thinking" | "done" => {
    if (activeAgent === role) return "thinking";
    if (opinions.find((o) => o.agent === role)) return "done";
    return "idle";
  };

  const latestOpinions = [...opinions].reverse();

  return (
    <div className="relative w-full min-h-dvh flex flex-col overflow-hidden bg-[#0A0A0F]">
      {/* Subtle radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 60% 40% at 50% 35%, rgba(82,102,235,0.04) 0%, transparent 70%)",
        }}
      />

      {/* Back button — top left */}
      <div className="absolute top-6 left-6 z-30">
        <motion.button
          onClick={onBack}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 px-4 py-2 rounded-full border border-[#2A2A3D] bg-[#13131F]/80 backdrop-blur-sm text-[#8888A0] hover:text-[#E8E8F0] hover:bg-[#1C1C2E] transition-all text-xs font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </motion.button>
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 pt-6 pb-4 flex items-center justify-between max-w-5xl mx-auto w-full">
        <div />
        <div className="flex items-center gap-2.5">
          <span className="font-display text-lg font-semibold text-[#E8E8F0] tracking-wide">
            AI PARLIAMENT
          </span>
          <div className="h-4 w-px bg-black/20" />
          <span className="flex items-center gap-1.5 text-xs font-medium text-[#8888A0]">
            Debate:
            <span className="flex items-center gap-1 text-emerald-600">
              LIVE
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
            </span>
          </span>
        </div>
        <div /> {/* spacer for centering */}
      </header>

      {/* Scrollable content */}
      <div className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 pb-12 space-y-8">
        {/* Question */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, ...TAB_TRANSITION }}
          className="text-center"
        >
          <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#E8E8F0] leading-snug">
            &ldquo;{fetchedQuestion}&rdquo;
          </h2>
        </motion.div>

        {/* Error */}
        {error && (
          <div
            className={cn(
              "rounded-xl border p-5 text-center space-y-3",
              errorType === "rate_limited"
                ? "border-amber-300 bg-amber-50"
                : "border-rose-300 bg-rose-50"
            )}
          >
            <div className="flex items-center justify-center gap-2">
              {errorType === "rate_limited" || errorType === "invalid_key" ? (
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              ) : null}
              <p
                className={cn(
                  "text-xs font-medium",
                  errorType === "rate_limited" ? "text-amber-600" : "text-rose-600"
                )}
              >
                {error}
              </p>
            </div>
            {(errorType === "rate_limited" || errorType === "invalid_key") && (
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => navigate("/settings")}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#6366F1] text-white hover:bg-[#5558E0] transition-all"
                >
                  <Key className="h-3.5 w-3.5" />
                  Update API Key
                </button>
                {errorType === "rate_limited" && (
                  <button
                    onClick={onNewDebate}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium text-[#8888A0] border border-black/20 hover:bg-[#13131F]/50 transition-all"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Try Again
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Loading */}
        {status === "pending" && (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <Loader2 className="h-7 w-7 animate-spin text-[#6366F1]" />
            <p className="text-xs text-[#8888A0]">Assembling parliamentarians...</p>
          </div>
        )}

        {/* Parliament Perspectives — Bento Grid */}
        {status !== "pending" && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, ...TAB_TRANSITION }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-[#2A2A3D]" />
              <span className="text-xs text-[#565668] font-medium uppercase tracking-widest">
                Parliament Perspectives
              </span>
              <div className="flex-1 h-px bg-[#2A2A3D]" />
            </div>

            <BentoGrid className="auto-rows-auto grid-cols-3">
              {Object.entries(PERSPECTIVE_MAP).map(([key, { label, icon, role }]) => {
                const opinion = opinions.find((o) => o.agent === role);
                const agentStatus = getAgentStatus(role);
                const agentTokensVal = agentTokens[role] ?? "";

                return (
                  <BentoCard
                    key={key}
                    name={label}
                    icon={icon}
                    className="auto-rows-auto min-h-[14rem]"
                    description={
                      agentStatus === "thinking" && agentTokensVal
                        ? agentTokensVal
                        : opinion
                        ? opinion.summary
                        : "Awaiting analysis..."
                    }
                  />
                );
              })}
            </BentoGrid>
          </motion.div>
        )}

        {/* Live Deliberation */}
        {opinions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, ...TAB_TRANSITION }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-[#2A2A3D]" />
              <span className="text-xs text-[#565668] font-medium uppercase tracking-widest">
                Live Deliberation
              </span>
              <div className="flex-1 h-px bg-[#2A2A3D]" />
            </div>

            <div className="space-y-3">
              <AnimatePresence>
                {latestOpinions.map((opinion, i) => (
                  <DeliberationMessage
                    key={opinion.agent}
                    opinion={opinion}
                    isLatest={i === 0}
                  />
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* Agent Cards Grid (during debate) */}
        {status !== "pending" && status !== "completed" && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, ...TAB_TRANSITION }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {DEBATE_AGENTS.map((role) => (
                <LiveAgentCard
                  key={role}
                  role={role}
                  status={getAgentStatus(role)}
                  isActive={activeAgent === role}
                  streamingText={agentTokens[role]}
                  opinion={opinions.find((o) => o.agent === role)}
                />
              ))}
            </div>
          </motion.div>
        )}

        {/* Debate Graph */}
        {opinions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, ...TAB_TRANSITION }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-[#2A2A3D]" />
              <span className="text-xs text-[#565668] font-medium uppercase tracking-widest">
                Debate Graph
              </span>
              <div className="flex-1 h-px bg-[#2A2A3D]" />
            </div>
            <LightDebateGraph opinions={opinions} />
          </motion.div>
        )}

        {/* Final Verdict */}
        {(status === "moderating" || status === "completed") && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, ...TAB_TRANSITION }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-[#2A2A3D]" />
              <span className="text-xs text-[#565668] font-medium uppercase tracking-widest">
                Final Verdict
              </span>
              <div className="flex-1 h-px bg-[#2A2A3D]" />
            </div>

            <div className="rounded-xl bg-[#1C1C2E]/70 backdrop-blur-md border border-[#6366F1]/30 p-6 sm:p-8 space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#2A2A3D] pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#6366F1] text-white flex items-center justify-center">
                    <Scale className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#E8E8F0]">
                      Final Verdict
                    </h3>
                    <p className="text-xs text-[#8888A0]">Synthesized by Moderator</p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#6366F1]/10 text-[#6366F1] text-xs font-medium uppercase border border-[#6366F1]/20">
                  Final Decision
                </span>
              </div>

              {/* Verdict text */}
              {status === "moderating" && (
                <div className="text-sm text-[#E8E8F0] leading-relaxed min-h-[60px]">
                  {verdictTokens}
                  <span className="inline-block w-0.5 h-4 bg-[#6366F1] ml-0.5 animate-pulse align-middle" />
                </div>
              )}
              {status === "completed" && verdict && (
                <p className="text-sm sm:text-base text-[#E8E8F0] leading-relaxed">{verdict}</p>
              )}

              {/* Confidence scores */}
              {status === "completed" && (
                <div className="space-y-3 pt-4 border-t border-[#2A2A3D]">
                  <p className="text-xs text-[#565668] font-medium uppercase tracking-wider">
                    Confidence Distribution
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {opinions.map((opinion) => {
                      const config = AGENT_CONFIGS[opinion.agent];
                      return (
                        <div key={opinion.agent} className="space-y-1.5 bg-[#13131F] p-3 rounded-lg border border-[#2A2A3D]/50">
                          <div className="flex justify-between text-xs">
                            <span className="text-[#E8E8F0] flex items-center gap-1.5">
                              <span>{config.emoji}</span>
                              <span className="font-medium">{config.label.replace(" Agent", "")}</span>
                            </span>
                            <span className="text-[#8888A0]">{opinion.confidence}%</span>
                          </div>
                          <Progress value={opinion.confidence} className="h-1 bg-black/5" indicatorClassName={config.progressColor} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* New Debate button */}
        {status === "completed" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="flex justify-center pt-4 pb-8"
          >
            <Button
              onClick={onNewDebate}
              className="rounded-full px-8 py-3 text-sm font-semibold flex items-center gap-2.5 bg-[#6366F1] text-white hover:bg-[#5558E0] shadow-[0_0_24px_rgba(99,102,241,0.3)] transition-all duration-200 active:scale-[0.97]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>New Debate</span>
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
