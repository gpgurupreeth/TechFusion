import { Link } from "react-router-dom";
import QuestionForm from "@/components/QuestionForm";
import ParliamentFlow from "@/components/ParliamentFlow";
import DebatePreviewShowcase from "@/components/DebatePreviewShowcase";
import { Button } from "@/components/ui/button";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import {
  History,
  Shield,
  Layers,
  ChevronDown,
  Sparkles,
} from "lucide-react";


export default function Home() {
  // Scroll reveal references for each section
  const conceptSection = useScrollReveal();
  const flowSection = useScrollReveal();
  const agentsSection = useScrollReveal();
  const productSection = useScrollReveal();
  const moderatorSection = useScrollReveal();
  const finalCtaSection = useScrollReveal();

  return (
    <div className="min-h-screen bg-[#171721] text-[#ededf3] flex flex-col font-sans selection:bg-[#5266eb] selection:text-white overflow-x-hidden">
      {/* Top Bar — Transparent Navigation Bar */}
      <header className="px-6 py-5 flex items-center justify-between max-w-6xl mx-auto w-full relative z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#5266eb] text-white flex items-center justify-center font-display text-base font-semibold shadow-none">
            P
          </div>
          <span className="font-display text-xl text-[#ededf3] tracking-wide font-medium">
            AI Parliament
          </span>
        </div>

        <Link to="/history">
          <Button
            variant="outline"
            size="sm"
            className="text-xs text-[#ededf3] font-medium border-[#ededf3]/80 hover:bg-[#272735] px-4 py-2"
          >
            <History className="mr-1.5 h-3.5 w-3.5 text-[#c3c3cc]" />
            History →
          </Button>
        </Link>
      </header>

      {/* ============================================================ */}
      {/* 1. HERO VIEWPORT — KEEP PRODUCT IMMEDIATELY USABLE            */}
      {/* ============================================================ */}
      <section className="relative min-h-[calc(100vh-80px)] flex flex-col items-center justify-between px-4 pt-8 pb-12 max-w-5xl mx-auto w-full">
        {/* Ambient top light glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#5266eb]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full space-y-8 text-center relative z-10 my-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#272735] border border-[#70707d]/30 text-[#c3c3cc] text-xs font-medium animate-fade-in">
            <Shield className="w-3.5 h-3.5 text-[#5266eb]" />
            <span>Deliberative Multi-Agent Ecosystem</span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-medium text-[#ededf3] tracking-wide leading-[1.12] max-w-4xl mx-auto animate-fade-in">
            Deliberative AI <span className="text-[#5266eb]">decision architecture.</span>
          </h1>

          {/* Description */}
          <p className="text-[#c3c3cc] text-base sm:text-lg max-w-2xl mx-auto font-normal leading-relaxed">
            Specialized AI agents examine your question from four distinct vectors — economy, sustainability, citizen welfare, and fiscal cost — before the moderator synthesizes the final verdict.
          </p>

          {/* Category Pills */}
          <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto pt-2">
            {[
              { emoji: "📈", label: "Economy", desc: "Growth & Market" },
              { emoji: "🌿", label: "Environment", desc: "Sustainability" },
              { emoji: "👥", label: "Citizens", desc: "Quality of Life" },
              { emoji: "💰", label: "Cost", desc: "Fiscal ROI" },
              { emoji: "⚖️", label: "Moderator", desc: "Synthesis" },
            ].map((agent) => (
              <div
                key={agent.label}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#272735] border border-[#70707d]/20 text-xs text-[#ededf3] font-medium"
              >
                <span role="img" aria-label={agent.label} className="text-sm">
                  {agent.emoji}
                </span>
                <span className="font-medium text-[#ededf3]">{agent.label}</span>
                <span className="text-[#c3c3cc]/60 text-[11px] font-normal hidden sm:inline">
                  · {agent.desc}
                </span>
              </div>
            ))}
          </div>

          {/* QUESTION COMPOSER — IMMEDIATELY USABLE AT TOP OF PAGE */}
          <div className="pt-4">
            <QuestionForm />
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="relative z-10 flex flex-col items-center gap-1.5 text-xs text-[#c3c3cc]/60 pt-8 animate-bounce">
          <span>Scroll to discover how Parliament works</span>
          <ChevronDown className="w-4 h-4 text-[#5266eb]" />
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2. SECTION 1: THE MULTI-AGENT CONCEPT                        */}
      {/* ============================================================ */}
      <section
        ref={conceptSection.ref}
        className={`py-24 px-4 max-w-5xl mx-auto w-full transition-all duration-700 ${
          conceptSection.isVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-8"
        }`}
      >
        <div className="bg-[#1e1e2a] rounded-[16px] border border-[#70707d]/20 p-8 sm:p-12 space-y-8 relative overflow-hidden">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#272735] text-[#5266eb] text-xs font-medium border border-[#5266eb]/30">
            <Layers className="w-3.5 h-3.5" />
            <span>The Multi-Vector Difference</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#ededf3] leading-tight">
                One AI answer <br />
                <span className="text-[#c3c3cc]">isn't always enough.</span>
              </h2>
              <p className="text-sm text-[#c3c3cc] leading-relaxed">
                Single-prompt LLMs give unified, flattened answers that obscure competing interests. High-stakes urban, financial, and policy decisions require independent vector scrutiny.
              </p>
            </div>

            <div className="space-y-3 bg-[#171721] p-6 rounded-[12px] border border-[#70707d]/20">
              <div className="p-3 bg-[#272735] rounded-[8px] border border-rose-500/30 text-rose-300 text-xs">
                <span className="font-semibold block mb-1">❌ Single Prompt AI</span>
                "A metro line is generally good for transit but expensive." (Swallows trade-offs)
              </div>
              <div className="p-3 bg-[#272735] rounded-[8px] border border-emerald-500/30 text-emerald-300 text-xs">
                <span className="font-semibold block mb-1">✓ AI Parliament</span>
                4 agents evaluate GDP, carbon, citizen access, and budget in parallel before synthesis.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. SECTION 2: PARLIAMENT ARCHITECTURE FLOW                   */}
      {/* ============================================================ */}
      <section
        ref={flowSection.ref}
        className={`py-16 px-4 max-w-5xl mx-auto w-full transition-all duration-700 ${
          flowSection.isVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-8"
        }`}
      >
        <ParliamentFlow />
      </section>

      {/* ============================================================ */}
      {/* 4. SECTION 3: AGENT PERSPECTIVES (ALTERNATING RHYTHM)         */}
      {/* ============================================================ */}
      <section
        ref={agentsSection.ref}
        className={`py-20 px-4 max-w-5xl mx-auto w-full space-y-16 transition-all duration-700 ${
          agentsSection.isVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-8"
        }`}
      >
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#ededf3]">
            Four Dedicated Vectors of Scrutiny
          </h2>
          <p className="text-sm text-[#c3c3cc]">
            Each AI parliamentarian evaluates your decision through an un-compromised domain framework.
          </p>
        </div>

        <div className="space-y-12">
          {/* Agent 1: Economy (Text Left / Visual Right) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-[#1e1e2a] rounded-[16px] p-6 sm:p-8 border border-[#70707d]/20">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 flex items-center justify-center text-lg">
                📈
              </div>
              <h3 className="font-display text-2xl font-medium text-[#ededf3]">
                Economy Agent
              </h3>
              <p className="text-sm text-[#c3c3cc] leading-relaxed">
                Calculates macro & micro economic return, GDP trajectory, employment creation, commercial productivity, and market feasibility.
              </p>
            </div>
            <div className="bg-[#171721] p-5 rounded-[12px] border border-emerald-500/20 space-y-3 text-xs text-[#c3c3cc]">
              <div className="flex justify-between items-center text-emerald-400 font-medium">
                <span>Vector Focus</span>
                <span>GDP & Jobs</span>
              </div>
              <div className="h-1.5 w-full bg-[#272735] rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-4/5" />
              </div>
              <p className="text-[11px] text-[#c3c3cc]/70">
                "Will this initiative produce durable economic velocity or drain commercial resources?"
              </p>
            </div>
          </div>

          {/* Agent 2: Environment (Visual Left / Text Right) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-[#1e1e2a] rounded-[16px] p-6 sm:p-8 border border-[#70707d]/20">
            <div className="order-2 md:order-1 bg-[#171721] p-5 rounded-[12px] border border-green-500/20 space-y-3 text-xs text-[#c3c3cc]">
              <div className="flex justify-between items-center text-green-400 font-medium">
                <span>Vector Focus</span>
                <span>Carbon & Ecology</span>
              </div>
              <div className="h-1.5 w-full bg-[#272735] rounded-full overflow-hidden">
                <div className="h-full bg-green-500 w-11/12" />
              </div>
              <p className="text-[11px] text-[#c3c3cc]/70">
                "What is the net 30-year ecological balance, emissions impact, and resource footprint?"
              </p>
            </div>
            <div className="order-1 md:order-2 space-y-4">
              <div className="w-10 h-10 rounded-full bg-green-950/60 border border-green-500/40 text-green-400 flex items-center justify-center text-lg">
                🌿
              </div>
              <h3 className="font-display text-2xl font-medium text-[#ededf3]">
                Environment Agent
              </h3>
              <p className="text-sm text-[#c3c3cc] leading-relaxed">
                Protects long-term sustainability by evaluating carbon footprint, energy efficiency, ecosystem preservation, and climate alignment.
              </p>
            </div>
          </div>

          {/* Agent 3: Citizen Welfare (Text Left / Visual Right) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-[#1e1e2a] rounded-[16px] p-6 sm:p-8 border border-[#70707d]/20">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-full bg-blue-950/60 border border-blue-500/40 text-blue-400 flex items-center justify-center text-lg">
                👥
              </div>
              <h3 className="font-display text-2xl font-medium text-[#ededf3]">
                Citizen Agent
              </h3>
              <p className="text-sm text-[#c3c3cc] leading-relaxed">
                Champions human impact — quality of life, public satisfaction, accessibility across socio-economic tiers, and daily convenience.
              </p>
            </div>
            <div className="bg-[#171721] p-5 rounded-[12px] border border-blue-500/20 space-y-3 text-xs text-[#c3c3cc]">
              <div className="flex justify-between items-center text-blue-400 font-medium">
                <span>Vector Focus</span>
                <span>Quality of Life</span>
              </div>
              <div className="h-1.5 w-full bg-[#272735] rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 w-3/4" />
              </div>
              <p className="text-[11px] text-[#c3c3cc]/70">
                "Does this decision serve citizens equally and improve daily living standards?"
              </p>
            </div>
          </div>

          {/* Agent 4: Cost & Fiscal Risk (Visual Left / Text Right) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-[#1e1e2a] rounded-[16px] p-6 sm:p-8 border border-[#70707d]/20">
            <div className="order-2 md:order-1 bg-[#171721] p-5 rounded-[12px] border border-amber-500/20 space-y-3 text-xs text-[#c3c3cc]">
              <div className="flex justify-between items-center text-amber-400 font-medium">
                <span>Vector Focus</span>
                <span>Fiscal ROI & Risk</span>
              </div>
              <div className="h-1.5 w-full bg-[#272735] rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 w-5/6" />
              </div>
              <p className="text-[11px] text-[#c3c3cc]/70">
                "Is the capital expenditure justified against downside risk and maintenance cost?"
              </p>
            </div>
            <div className="order-1 md:order-2 space-y-4">
              <div className="w-10 h-10 rounded-full bg-amber-950/60 border border-amber-500/40 text-amber-400 flex items-center justify-center text-lg">
                💰
              </div>
              <h3 className="font-display text-2xl font-medium text-[#ededf3]">
                Cost Agent
              </h3>
              <p className="text-sm text-[#c3c3cc] leading-relaxed">
                Scrutinizes budget allocations, capital expenditure vs. operating expenditure, downside risk inflation, and fiscal viability.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 5. SECTION 4: SHOW THE PRODUCT (PRODUCT ARTWORK SHOWCASE)    */}
      {/* ============================================================ */}
      <section
        ref={productSection.ref}
        className={`py-24 px-4 max-w-6xl mx-auto w-full space-y-8 transition-all duration-700 ${
          productSection.isVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-8"
        }`}
      >
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#272735] text-[#5266eb] text-xs font-medium border border-[#5266eb]/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Interface Artwork</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#ededf3]">
            Watch AI Parliament in Action
          </h2>
          <p className="text-sm text-[#c3c3cc]">
            Here is what a live parliament session looks like as arguments unfold and converge.
          </p>
        </div>

        <DebatePreviewShowcase />
      </section>

      {/* ============================================================ */}
      {/* 6. SECTION 5: THE MODERATOR SYNTHESIS (VISUAL CLIMAX)        */}
      {/* ============================================================ */}
      <section
        ref={moderatorSection.ref}
        className={`py-24 px-4 max-w-4xl mx-auto w-full transition-all duration-700 ${
          moderatorSection.isVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-8"
        }`}
      >
        <div className="bg-[#1e1e2a] rounded-[16px] border border-[#5266eb]/40 p-8 sm:p-12 text-center space-y-6 relative overflow-hidden">
          <div className="w-16 h-16 rounded-full bg-[#5266eb] text-white flex items-center justify-center mx-auto text-2xl shadow-none">
            ⚖️
          </div>

          <div className="space-y-3 max-w-xl mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#ededf3]">
              The Moderator Synthesis
            </h2>
            <p className="text-sm text-[#c3c3cc] leading-relaxed">
              Once all four agents complete their independent analyses, the Moderator evaluates trade-offs, identifies agreement, weights confidence scores, and produces a single unified decision recommendation.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 text-xs font-medium text-[#c3c3cc]">
            <div className="p-3 bg-[#171721] rounded-[8px] border border-[#70707d]/20">
              Detects Consensus
            </div>
            <div className="p-3 bg-[#171721] rounded-[8px] border border-[#70707d]/20">
              Weighs Trade-offs
            </div>
            <div className="p-3 bg-[#171721] rounded-[8px] border border-[#70707d]/20">
              Calculates Risk
            </div>
            <div className="p-3 bg-[#171721] rounded-[8px] border border-[#70707d]/20">
              Delivers Verdict
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 7. SECTION 6: FINAL CTA                                      */}
      {/* ============================================================ */}
      <section
        ref={finalCtaSection.ref}
        className={`py-24 px-4 max-w-4xl mx-auto w-full text-center space-y-8 transition-all duration-700 ${
          finalCtaSection.isVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-8"
        }`}
      >
        <div className="space-y-4 max-w-2xl mx-auto">
          <h2 className="font-display text-3xl sm:text-5xl font-medium text-[#ededf3] tracking-wide">
            Convene Your <span className="text-[#5266eb]">AI Parliament.</span>
          </h2>
          <p className="text-base text-[#c3c3cc]">
            Submit your policy, urban, or financial decision question below to convene the four parliamentarians live.
          </p>
        </div>

        {/* Re-render QuestionForm Composer */}
        <div className="max-w-2xl mx-auto">
          <QuestionForm />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-xs text-[#c3c3cc]/60 border-t border-[#70707d]/15">
        <p>AI Parliament · Deliberative Multi-Agent Ecosystem</p>
      </footer>
    </div>
  );
}
