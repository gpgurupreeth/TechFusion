import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { useDebateStream } from "@/hooks/useDebateStream";
import { useAuth } from "@/contexts/AuthContext";
import AgentCard from "@/components/AgentCard";
import VerdictCard from "@/components/VerdictCard";
import DebateGraph from "@/components/DebateGraph";
import DebateStatusBar from "@/components/DebateStatusBar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, LogOut, Key, AlertTriangle, RotateCcw } from "lucide-react";
import { DEBATE_AGENTS } from "@/lib/agentConfig";
import { cn } from "@/lib/utils";
import type { AgentRole, AgentStatus } from "@/types/debate";

export default function Debate() {
  const { debateId } = useParams<{ debateId: string }>();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [question, setQuestion] = useState("");

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const {
    status,
    activeAgent,
    agentTokens,
    opinions,
    verdict,
    verdictTokens,
    error,
    errorType,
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

  const handleRetry = async () => {
    try {
      const res = await axios.post("/api/debate", { question });
      navigate(`/debate/${res.data.debate_id}`);
    } catch {
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-[#E8E8F0] flex flex-col font-sans selection:bg-[#6366F1] selection:text-white">
      {/* Header — Transparent Top Navigation Bar */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-[#2A2A3D]/15 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <Link to="/">
            <Button variant="outline" size="sm" className="text-xs text-[#E8E8F0] border-[#2A2A3D]/30 hover:bg-[#1C1C2E]">
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5 text-[#8888A0]" />
              New Debate
            </Button>
          </Link>
          <div className="h-4 w-px bg-[#2A2A3D]/30" />
          <div className="flex items-center gap-2">
            <span className="font-display text-lg text-[#E8E8F0] tracking-wide font-medium">
              AI Parliament
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/history">
            <span className="text-xs text-[#8888A0] hover:text-[#E8E8F0] hover:underline cursor-pointer">
              History →
            </span>
          </Link>
          <div className="h-4 w-px bg-[#2A2A3D]/30" />
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs text-[#8888A0] hover:text-[#E8E8F0] transition-colors cursor-pointer bg-transparent border-none p-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 py-8 md:py-12 max-w-6xl mx-auto w-full space-y-10">
        {/* Status bar */}
        {question && (
          <DebateStatusBar status={status} question={question} />
        )}

        {/* Loading state */}
        {status === "pending" && (
          <div className="flex flex-col items-center justify-center py-20 space-y-3 bg-[#13131F] rounded-[12px] border border-[#2A2A3D]/20">
            <Loader2 className="h-7 w-7 animate-spin text-[#6366F1]" />
            <p className="text-xs text-[#8888A0]">Assembling parliamentarians...</p>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className={cn(
            "rounded-[12px] border p-5 text-center space-y-3",
            errorType === "rate_limited"
              ? "border-amber-500/30 bg-amber-950/30"
              : "border-rose-500/30 bg-rose-950/40"
          )}>
            <div className="flex items-center justify-center gap-2">
              {(errorType === "rate_limited" || errorType === "invalid_key") && (
                <AlertTriangle className="h-4 w-4 text-amber-400" />
              )}
              <p className={cn(
                "text-xs font-medium",
                errorType === "rate_limited" ? "text-amber-300" : "text-rose-300"
              )}>
                {error}
              </p>
            </div>
            {(errorType === "rate_limited" || errorType === "invalid_key") && (
              <div className="flex items-center justify-center gap-3">
                <Button
                  onClick={() => navigate("/settings")}
                  size="sm"
                  className="rounded-full text-xs font-semibold bg-[#6366F1] text-white hover:bg-[#5558E0]"
                >
                  <Key className="h-3 w-3 mr-1.5" />
                  Update API Key
                </Button>
                {errorType === "rate_limited" && (
                  <Button
                    onClick={handleRetry}
                    size="sm"
                    variant="outline"
                    className="rounded-full text-xs font-medium text-[#8888A0] border-[#2A2A3D]/30 hover:bg-[#1C1C2E]"
                  >
                    <RotateCcw className="h-3 w-3 mr-1.5" />
                    Try Again
                  </Button>
                )}
              </div>
            )}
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

      <footer className="py-8 text-center text-xs text-[#8888A0]/60 border-t border-[#2A2A3D]/15">
        <p>AI Parliament · Deliberative Decision Engine</p>
      </footer>
    </div>
  );
}


