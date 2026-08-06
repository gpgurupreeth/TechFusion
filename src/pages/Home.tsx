import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RobotHero } from "@/components/ui/robot-hero";
import DebateChat from "@/components/ui/debate-chat";
import DebateLive from "@/components/ui/debate-live";

const TAB_TRANSITION = {
  duration: 0.5,
  ease: [0.22, 1, 0.36, 1],
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<0 | 1 | 2>(0);
  const [debateId, setDebateId] = useState<string | null>(null);
  const [debateQuestion, setDebateQuestion] = useState<string>("");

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

  return (
    <div
      className="min-h-screen text-black flex flex-col font-sans selection:bg-[#5266eb] selection:text-white overflow-x-hidden"
      style={{
        background: "linear-gradient(to bottom, #cecbcb 0%, #cecbcb 55%, #9a9a9a 65%, #bebebe 100%)",
      }}
    >
      <AnimatePresence mode="wait">
        {activeTab === 0 && (
          <motion.div
            key="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -30 }}
            transition={TAB_TRANSITION}
          >
            <RobotHero
              backgroundText="AI PARLIAMENT"
              ctaText="Start Debate"
              onCtaClick={() => setActiveTab(1)}
              navItemsLeft={[]}
              contactText="History →"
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
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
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
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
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
    </div>
  );
}
