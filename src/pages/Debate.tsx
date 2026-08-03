import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { useDebateStream } from "@/hooks/useDebateStream";
import AgentCard from "@/components/AgentCard";
import VerdictCard from "@/components/VerdictCard";
import DebateGraph from "@/components/DebateGraph";
import DebateStatusBar from "@/components/DebateStatusBar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import { DEBATE_AGENTS } from "@/lib/agentConfig";
import type { AgentRole, AgentStatus } from "@/types/debate";

export default function Debate() {
  const { debateId } = useParams<{ debateId: string }>();
  const [question, setQuestion] = useState("");

  const {
    status,
    activeAgent,
    agentTokens,
    opinions,
    verdict,
    verdictTokens,
    error,
  } = useDebateStream(debateId ?? null);

  // Fetch debate metadata (question) on mount
  useEffect(() => {
    if (!debateId) return;
    axios
      .get<{ question: string }>(`/api/debate/${debateId}`)
      .then((res) => setQuestion(res.data.question))
      .catch(() => setQuestion("Debate in progress..."));
  }, [debateId]);

  const getAgentStatus = (role: AgentRole): AgentStatus => {
    if (activeAgent === role) return "thinking";
    if (opinions.find((o) => o.agent === role)) return "done";
    return "idle";
  };

  return (
    <div className="min-h-screen bg-[#171721] text-[#ededf3] flex flex-col font-sans selection:bg-[#5266eb] selection:text-white">
      {/* Header — Transparent Top Navigation Bar */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-[#70707d]/15 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <Link to="/">
            <Button variant="outline" size="sm" className="text-xs text-[#ededf3] border-[#70707d]/30 hover:bg-[#272735]">
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5 text-[#c3c3cc]" />
              New Debate
            </Button>
          </Link>
          <div className="h-4 w-px bg-[#70707d]/30" />
          <div className="flex items-center gap-2">
            <span className="font-display text-lg text-[#ededf3] tracking-wide font-medium">
              AI Parliament
            </span>
          </div>
        </div>

        <Link to="/history">
          <span className="text-xs text-[#c3c3cc] hover:text-[#ededf3] hover:underline cursor-pointer">
            History →
          </span>
        </Link>
      </header>

      <main className="flex-1 px-4 py-8 md:py-12 max-w-6xl mx-auto w-full space-y-10">
        {/* Status bar */}
        {question && (
          <DebateStatusBar status={status} question={question} />
        )}

        {/* Loading state */}
        {status === "pending" && (
          <div className="flex flex-col items-center justify-center py-20 space-y-3 bg-[#1e1e2a] rounded-[12px] border border-[#70707d]/20">
            <Loader2 className="h-7 w-7 animate-spin text-[#5266eb]" />
            <p className="text-xs text-[#c3c3cc]">Assembling parliamentarians...</p>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="rounded-[12px] border border-rose-500/30 bg-rose-950/40 p-4 text-center">
            <p className="text-rose-300 text-xs font-medium">{error}</p>
          </div>
        )}

        {/* Agent cards grid */}
        {status !== "pending" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DEBATE_AGENTS.map((role) => (
              <AgentCard
                key={role}
                role={role}
                status={getAgentStatus(role)}
                isActive={activeAgent === role}
                streamingText={agentTokens[role]}
                opinion={opinions.find((o) => o.agent === role)}
              />
            ))}
          </div>
        )}

        {/* Argument influence graph */}
        {opinions.length > 0 && <DebateGraph opinions={opinions} />}

        {/* Verdict */}
        {(status === "moderating" || status === "completed") && (
          <VerdictCard
            verdict={verdict}
            streamingText={verdictTokens}
            isStreaming={status === "moderating"}
            confidenceScores={
              status === "completed"
                ? Object.fromEntries(
                    opinions.map((o) => [o.agent, o.confidence])
                  ) as Record<AgentRole, number>
                : undefined
            }
          />
        )}
      </main>

      <footer className="py-8 text-center text-xs text-[#c3c3cc]/60 border-t border-[#70707d]/15">
        <p>AI Parliament · Deliberative Decision Engine</p>
      </footer>
    </div>
  );
}


