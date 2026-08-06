"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowUpIcon,
  Loader2,
  Sparkles,
} from "lucide-react";
import axios from "axios";
import { motion } from "framer-motion";

/* ------------------------------------------------------------------ */
/*  Auto-resize textarea hook                                         */
/* ------------------------------------------------------------------ */
interface AutoResizeProps {
  minHeight: number;
  maxHeight?: number;
}

function useAutoResizeTextarea({ minHeight, maxHeight }: AutoResizeProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = useCallback(
    (reset?: boolean) => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      if (reset) {
        textarea.style.height = `${minHeight}px`;
        return;
      }

      textarea.style.height = `${minHeight}px`;
      const newHeight = Math.max(
        minHeight,
        Math.min(textarea.scrollHeight, maxHeight ?? Infinity),
      );
      textarea.style.height = `${newHeight}px`;
    },
    [minHeight, maxHeight],
  );

  useEffect(() => {
    if (textareaRef.current)
      textareaRef.current.style.height = `${minHeight}px`;
  }, [minHeight]);

  return { textareaRef, adjustHeight };
}

/* ------------------------------------------------------------------ */
/*  Suggested topic pill                                              */
/* ------------------------------------------------------------------ */
interface TopicPillProps {
  label: string;
  active?: boolean;
  onClick: () => void;
}

function TopicPill({ label, active, onClick }: TopicPillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "text-xs px-5 py-2.5 rounded-full border transition-all font-medium active:scale-[0.97]",
        active
          ? "bg-[#5266eb] text-white border-[#5266eb] shadow-[0_0_16px_rgba(82,102,235,0.3)]"
          : "bg-white/50 text-black/70 border-black/15 hover:bg-white/70 hover:text-black",
      )}
    >
      {label}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */
interface DebateChatProps {
  onBack: () => void;
  onDebateStart?: (debateId: string, question: string) => void;
}

const SUGGESTED_TOPICS = ["AI & Jobs", "Education", "Privacy", "Technology"];

const EXAMPLE_QUESTIONS: Record<string, string> = {
  "AI & Jobs": "Should AI replace human jobs or create new ones?",
  Education: "Should education be fully digitized or retain physical classrooms?",
  Privacy: "Should governments have access to encrypted messages for security?",
  Technology: "Should tech companies be regulated more strictly?",
};

export default function DebateChat({ onBack, onDebateStart }: DebateChatProps) {
  const [message, setMessage] = useState("");
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { textareaRef, adjustHeight } = useAutoResizeTextarea({
    minHeight: 52,
    maxHeight: 150,
  });

  const handleTopicClick = (topic: string) => {
    setActiveTopic(topic);
    setMessage(EXAMPLE_QUESTIONS[topic] ?? "");
    setTimeout(() => adjustHeight(), 0);
  };

  const handleSubmit = async () => {
    if (!message.trim() || loading) return;

    setLoading(true);
    setError(null);

    try {
      const res = await axios.post<{ debate_id: string }>("/api/debate", {
        question: message.trim(),
      });
      if (onDebateStart) {
        onDebateStart(res.data.debate_id, message.trim());
      }
    } catch {
      // Fallback: generate mock debate and proceed
      const mockId = `mock-${Date.now()}`;
      if (onDebateStart) {
        onDebateStart(mockId, message.trim());
      } else {
        setError("Failed to start debate. Make sure the backend is running.");
        setLoading(false);
      }
    }
  };

  return (
    <div
      className="relative w-full h-dvh min-h-[600px] flex flex-col items-center overflow-hidden"
      style={{
        background:
          "linear-gradient(to bottom, #cecbcb 0%, #cecbcb 55%, #9a9a9a 65%, #bebebe 100%)",
      }}
    >
      {/* Subtle radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 35%, rgba(82,102,235,0.04) 0%, transparent 70%)",
        }}
      />

      {/* Back button — top left */}
      <div className="absolute top-6 left-6 z-30">
        <motion.button
          onClick={onBack}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 px-4 py-2 rounded-full border border-black/20 bg-white/50 backdrop-blur-sm text-black/70 hover:text-black hover:bg-white/70 transition-all text-xs font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </motion.button>
      </div>

      {/* Center content */}
      <div className="flex-1 w-full flex flex-col items-center justify-center px-4">
        <div className="text-center mb-10">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="text-3xl sm:text-4xl font-display font-semibold text-black"
          >
            AI Parliament
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            className="mt-3 text-black/60 text-sm"
          >
            What should Parliament debate?
          </motion.p>
        </div>

        {/* Input box */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="w-full max-w-2xl"
        >
          <div className="bg-white/60 backdrop-blur-md rounded-[14px] border border-black/10 hover:border-[#5266eb]/40 transition-all duration-300 shadow-sm hover:-translate-y-0.5">
            <Textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                adjustHeight();
              }}
              placeholder="Enter your question/topic..."
              className={cn(
                "w-full px-4 py-3 resize-none border-none",
                "bg-transparent text-black text-sm",
                "focus-visible:ring-0 focus-visible:ring-offset-0",
                "placeholder:text-black/40 min-h-[52px]",
              )}
              style={{ overflow: "hidden" }}
              disabled={loading}
            />

            {/* Footer */}
            <div className="flex items-center justify-end p-3 border-t border-black/10">
              <div className="flex items-center gap-2">
                {error && (
                  <p className="text-xs text-rose-600 mr-2" role="alert">
                    {error}
                  </p>
                )}
                <Button
                  onClick={handleSubmit}
                  disabled={loading || !message.trim()}
                  className={cn(
                    "flex items-center gap-1.5 px-4 py-2 rounded-full transition-all text-xs font-semibold",
                    message.trim() && !loading
                      ? "bg-[#5266eb] text-white hover:bg-[#4355d6] shadow-[0_0_16px_rgba(82,102,235,0.3)]"
                      : "bg-black/10 text-black/30 cursor-not-allowed",
                  )}
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ArrowUpIcon className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Suggested Topics */}
          <div className="mt-6 space-y-3 text-center">
            <p className="text-xs text-black/50 font-medium uppercase tracking-wider">
              Suggested Topics
            </p>
            <div className="flex items-center justify-center flex-wrap gap-2.5">
              {SUGGESTED_TOPICS.map((topic) => (
                <TopicPill
                  key={topic}
                  label={topic}
                  active={activeTopic === topic}
                  onClick={() => handleTopicClick(topic)}
                />
              ))}
            </div>
          </div>

          {/* Start Debate CTA */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className="mt-8 flex justify-center"
          >
            <Button
              onClick={handleSubmit}
              disabled={loading || !message.trim()}
              className={cn(
                "rounded-full px-8 py-3 text-sm font-semibold flex items-center gap-2.5 transition-all duration-200 active:scale-[0.97]",
                message.trim() && !loading
                  ? "bg-[#5266eb] text-white hover:bg-[#4355d6] shadow-[0_0_24px_rgba(82,102,235,0.35)]"
                  : "bg-black/10 text-black/30 cursor-not-allowed",
              )}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Initiating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Start Debate</span>
                </>
              )}
            </Button>
          </motion.div>

        </motion.div>
      </div>
    </div>
  );
}
