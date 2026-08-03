import type { AgentRole } from "@/types/debate";

export interface AgentConfig {
  role: AgentRole;
  label: string;
  emoji: string;
  color: string;        // Tailwind border color
  bgColor: string;      // Surface fill
  textColor: string;    // Tailwind text color
  progressColor: string; // Progress bar fill
  description: string;
}

export const AGENT_CONFIGS: Record<AgentRole, AgentConfig> = {
  economy: {
    role: "economy",
    label: "Economy Agent",
    emoji: "📈",
    color: "border-emerald-500/30",
    bgColor: "bg-[#1e1e2a]",
    textColor: "text-emerald-400",
    progressColor: "bg-emerald-500",
    description: "Analyzes economic impact, GDP, jobs, and financial viability",
  },
  environment: {
    role: "environment",
    label: "Environment Agent",
    emoji: "🌿",
    color: "border-green-500/30",
    bgColor: "bg-[#1e1e2a]",
    textColor: "text-green-400",
    progressColor: "bg-green-500",
    description: "Evaluates carbon footprint, sustainability, and ecological impact",
  },
  citizen: {
    role: "citizen",
    label: "Citizen Agent",
    emoji: "👥",
    color: "border-blue-500/30",
    bgColor: "bg-[#1e1e2a]",
    textColor: "text-blue-400",
    progressColor: "bg-blue-500",
    description: "Represents public satisfaction, accessibility, and quality of life",
  },
  cost: {
    role: "cost",
    label: "Cost Agent",
    emoji: "💰",
    color: "border-amber-500/30",
    bgColor: "bg-[#1e1e2a]",
    textColor: "text-amber-400",
    progressColor: "bg-amber-500",
    description: "Scrutinizes budget, ROI, maintenance costs, and fiscal risk",
  },
  moderator: {
    role: "moderator",
    label: "Moderator",
    emoji: "⚖️",
    color: "border-[#5266eb]/40",
    bgColor: "bg-[#1e1e2a]",
    textColor: "text-[#ededf3]",
    progressColor: "bg-[#5266eb]",
    description: "Synthesizes all arguments and delivers the final verdict",
  },
};

export const DEBATE_AGENTS: AgentRole[] = ["economy", "environment", "citizen", "cost"];


