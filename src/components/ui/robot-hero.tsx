import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  target?: string;
}

export interface RobotHeroProps {
  backgroundText?: string;
  navItemsLeft?: NavItem[];
  contactText?: string;
  contactHref?: string;
  contactTarget?: string;
  ctaText?: string;
  onCtaClick?: () => void;
  color?: string;
  scale?: number;
  pantallaColor?: string;
  pantallaBrillo?: number;
  blinkCycle?: number;
  metalness?: number;
}

const AGENTS = [
  { emoji: "📈", label: "Economy", desc: "GDP, jobs, markets", color: "text-emerald-400" },
  { emoji: "🌿", label: "Environment", desc: "Sustainability, emissions", color: "text-green-400" },
  { emoji: "👥", label: "Citizens", desc: "Welfare, accessibility", color: "text-blue-400" },
  { emoji: "💰", label: "Cost", desc: "Budget, ROI, fiscal risk", color: "text-amber-400" },
];

export function RobotHero({
  ctaText = "Start Debate",
  onCtaClick,
}: RobotHeroProps = {}) {
  return (
    <section className="relative w-full h-dvh min-h-[600px] overflow-hidden bg-[#0A0A0F]">
      {/* Subtle radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 25%, rgba(99,102,241,0.08) 0%, transparent 70%)",
        }}
      />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* No internal nav — parent Home.tsx provides the persistent top bar */}

      {/* Center content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-4 -mt-16">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 mb-8"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#6366F1] animate-pulse" />
          <span className="text-xs font-medium text-[#818CF8]">
            Multi-Agent Decision Platform
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-4xl sm:text-5xl md:text-6xl font-bold text-[#E8E8F0] text-center tracking-tight leading-[1.1] max-w-3xl"
        >
          One question.
          <br />
          <span className="bg-gradient-to-r from-[#818CF8] via-[#6366F1] to-[#A78BFA] bg-clip-text text-transparent">
            Multiple perspectives.
          </span>
          <br />
          Better decisions.
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-sm sm:text-base text-[#8888A0] text-center max-w-xl mt-6 leading-relaxed"
        >
          Four specialized AI agents independently analyze your question from
          economic, environmental, social, and financial perspectives — then
          synthesize a balanced verdict.
        </motion.p>

        {/* CTA */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onCtaClick}
          className="mt-8 flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#6366F1] text-white text-sm font-semibold hover:bg-[#5558E0] transition-all shadow-lg shadow-indigo-500/20"
        >
          {ctaText}
          <ArrowRight className="w-4 h-4" />
        </motion.button>

        {/* Agent preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-3 mt-14 mb-20"
        >
          {AGENTS.map((agent) => (
            <div
              key={agent.label}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#13131F]/60 border border-[#2A2A3D] backdrop-blur-sm"
            >
              <span className="text-lg">{agent.emoji}</span>
              <div>
                <div className={`text-xs font-medium ${agent.color}`}>
                  {agent.label}
                </div>
                <div className="text-[10px] text-[#565668]">{agent.desc}</div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export default RobotHero;
