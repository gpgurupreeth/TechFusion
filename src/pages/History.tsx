import { Link } from "react-router-dom";
import { useDebateHistory } from "@/hooks/useDebateHistory";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, Clock } from "lucide-react";

export default function History() {
  const { debates, loading, error } = useDebateHistory();

  return (
    <div className="min-h-screen bg-[#171721] text-[#ededf3] flex flex-col font-sans selection:bg-[#5266eb] selection:text-white">
      {/* Top Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-[#70707d]/15 max-w-4xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <Link to="/">
            <Button variant="outline" size="sm" className="text-xs text-[#ededf3] border-[#70707d]/30 hover:bg-[#272735]">
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5 text-[#c3c3cc]" />
              Home
            </Button>
          </Link>
          <div className="h-4 w-px bg-[#70707d]/30" />
          <h2 className="font-display text-xl font-medium text-[#ededf3] tracking-wide">
            Debate Archives
          </h2>
        </div>

        <Link to="/">
          <Button size="sm" className="text-xs bg-[#5266eb] text-white hover:bg-[#4355d6]">
            New Debate +
          </Button>
        </Link>
      </header>

      <main className="flex-1 px-4 py-8 md:py-12 max-w-3xl mx-auto w-full space-y-6">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 space-y-3 bg-[#1e1e2a] rounded-[12px] border border-[#70707d]/20">
            <Loader2 className="h-6 w-6 animate-spin text-[#5266eb]" />
            <p className="text-xs text-[#c3c3cc]">Loading archives...</p>
          </div>
        )}

        {error && (
          <div className="rounded-[12px] border border-rose-500/30 bg-rose-950/40 p-4 text-center">
            <p className="text-rose-300 text-xs font-medium">{error}</p>
          </div>
        )}

        {!loading && debates.length === 0 && (
          <div className="text-center py-16 px-4 bg-[#1e1e2a] rounded-[12px] border border-[#70707d]/20 space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#272735] text-[#5266eb] mx-auto flex items-center justify-center font-display text-xl">
              P
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-xl font-medium text-[#ededf3]">No debates recorded yet</h3>
              <p className="text-xs text-[#c3c3cc]">Pose your first question to convene the AI Parliament.</p>
            </div>
            <Link to="/">
              <Button size="default" className="mt-2 bg-[#5266eb] text-white hover:bg-[#4355d6]">
                Start First Debate →
              </Button>
            </Link>
          </div>
        )}

        <div className="space-y-3.5">
          {debates.map((debate) => (
            <Link key={debate.id} to={`/debate/${debate.id}`} className="block group">
              <div className="bg-[#1e1e2a] hover:bg-[#252535] transition-all duration-200 rounded-[12px] p-5 border border-[#70707d]/20 hover:border-[#5266eb]/40 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-base font-medium text-[#ededf3] leading-snug group-hover:text-[#5266eb] transition-colors">
                    "{debate.question}"
                  </h3>
                  <Badge
                    variant={
                      debate.status === "completed" ? "default" : "secondary"
                    }
                    className="shrink-0 text-[10px] uppercase tracking-wider font-medium px-2.5 py-0.5"
                  >
                    {debate.status}
                  </Badge>
                </div>

                {debate.final_verdict && (
                  <p className="text-xs text-[#c3c3cc] line-clamp-2 leading-relaxed font-normal">
                    {debate.final_verdict}
                  </p>
                )}

                <div className="flex items-center gap-1.5 text-[11px] text-[#c3c3cc]/60 pt-1">
                  <Clock className="h-3 w-3 text-[#c3c3cc]/60" />
                  <span>
                    {new Date(debate.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <footer className="py-8 text-center text-xs text-[#c3c3cc]/60 border-t border-[#70707d]/15">
        <p>AI Parliament · Historical Decision Log</p>
      </footer>
    </div>
  );
}


