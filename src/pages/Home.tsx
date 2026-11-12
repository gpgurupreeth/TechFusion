import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { RobotHero } from "@/components/ui/robot-hero";
import DebateChat from "@/components/ui/debate-chat";
import DebateLive from "@/components/ui/debate-live";
import SettingsDrawer from "@/components/SettingsDrawer";
import { useAuth } from "@/contexts/AuthContext";
import { Settings, Clock, LogOut, AlertCircle } from "lucide-react";

const TAB_TRANSITION = {
  duration: 0.35,
  ease: [0.22, 1, 0.36, 1],
};

function getInitialTab(value: string | null): 0 | 1 | 2 {
  const n = parseInt(value || "0", 10);
  if (n === 1 || n === 2) return n;
  return 0;
}

export default function Home() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { logout, llmSettings } = useAuth();
  const [activeTab, setActiveTab] = useState<0 | 1 | 2>(() =>
    getInitialTab(searchParams.get("tab"))
  );
  const [debateId, setDebateId] = useState<string | null>(null);
  const [debateQuestion, setDebateQuestion] = useState<string>("");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const handleDebateStart = (id: string, question: string) => {
    setDebateId(id);
    setDebateQuestion(question);
    setActiveTab(2);
  };

  const handleNewDebate = () => {
    setDebateId(null);
    setDebateQuestion("");
    setActiveTab(1);
  };

  const noKey = llmSettings !== null && !llmSettings?.provider;

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-[#E8E8F0] flex flex-col font-sans selection:bg-[#6366F1] selection:text-white overflow-x-hidden">

      {/* ── Persistent top nav bar ───────────────────────────────── */}
      <header className="fixed top-0 inset-x-0 z-30 flex items-center justify-between px-5 h-14 bg-[#0A0A0F]/80 backdrop-blur-md border-b border-[#2A2A3D]/60">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#818CF8] flex items-center justify-center font-bold text-white text-xs shadow-lg shadow-indigo-500/20">
            P
          </div>
          <span className="font-semibold text-[#E8E8F0] text-sm tracking-tight hidden sm:block">
            AI Parliament
          </span>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-1.5">
          {/* Alert dot if no key */}
          {noKey && (
            <motion.button
              onClick={() => setSettingsOpen(true)}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/15 transition-all text-xs font-medium"
              title="No API key configured"
            >
              <AlertCircle className="w-3 h-3" />
              <span className="hidden sm:inline">Set API Key</span>
            </motion.button>
          )}

          {/* History */}
          <NavBtn
            icon={<Clock className="w-3.5 h-3.5" />}
            label="History"
            onClick={() => navigate("/history")}
          />

          {/* Settings — always visible */}
          <NavBtn
            icon={<Settings className="w-3.5 h-3.5" />}
            label="Settings"
            onClick={() => setSettingsOpen(true)}
            highlight={!noKey && !!llmSettings?.provider}
          />

          {/* Logout */}
          <NavBtn
            icon={<LogOut className="w-3.5 h-3.5" />}
            label="Logout"
            onClick={handleLogout}
          />
        </div>
      </header>

      {/* Spacer so content clears the fixed nav */}
      <div className="h-14 shrink-0" />

      {/* ── Page tabs ───────────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        {activeTab === 0 && (
          <motion.div
            key="hero"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={TAB_TRANSITION}
          >
            <RobotHero
              backgroundText="AI PARLIAMENT"
              ctaText={llmSettings?.provider ? "Start Debate" : "Set Up API Key First"}
              onCtaClick={() => {
                if (!llmSettings?.provider) {
                  setSettingsOpen(true);
                } else {
                  setActiveTab(1);
                }
              }}
              navItemsLeft={[]}
              contactText=""
              contactHref="/history"
              color="#c4c4c4"
              pantallaColor="#00ffc6"
              pantallaBrillo={1.2}
              blinkCycle={3.0}
              metalness={0.0}
            />
          </motion.div>
        )}

        {activeTab === 1 && (
          <motion.div
            key="debate"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={TAB_TRANSITION}
          >
            <DebateChat
              onBack={() => setActiveTab(0)}
              onDebateStart={handleDebateStart}
            />
          </motion.div>
        )}

        {activeTab === 2 && debateId && (
          <motion.div
            key="live"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={TAB_TRANSITION}
          >
            <DebateLive
              debateId={debateId}
              question={debateQuestion}
              onBack={() => setActiveTab(1)}
              onNewDebate={handleNewDebate}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Settings drawer (overlay, no navigation) ─────────────── */}
      <SettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}

/* ── Small nav button ──────────────────────────────────────────────── */
function NavBtn({
  icon,
  label,
  onClick,
  highlight,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  highlight?: boolean;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all text-xs font-medium ${
        highlight
          ? "border-[#6366F1]/30 bg-[#6366F1]/8 text-[#818CF8] hover:bg-[#6366F1]/15"
          : "border-[#2A2A3D] bg-transparent text-[#8888A0] hover:text-[#E8E8F0] hover:bg-[#1C1C2E]"
      }`}
      title={label}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </motion.button>
  );
}
