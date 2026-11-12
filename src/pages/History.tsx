import { Link, useNavigate } from "react-router-dom";
import { useDebateHistory } from "@/hooks/useDebateHistory";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, Clock, LogOut } from "lucide-react";

export default function History() {
  const { debates, loading, error } = useDebateHistory();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div
      className="min-h-screen bg-[#0A0A0F] text-[#E8E8F0] flex flex-col font-sans selection:bg-[#6366F1] selection:text-white"
    >
      {/* Top Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-[#2A2A3D] max-w-4xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <Link to="/">
            <Button variant="outline" size="sm" className="text-xs text-[#E8E8F0] border-[#2A2A3D] hover:bg-[#1C1C2E]">
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
              Home
            </Button>
          </Link>
          <div className="h-4 w-px bg-black/15" />
          <h2 className="font-display text-xl font-medium tracking-wide">
            Debate Archives
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/">
            <Button size="sm" className="text-xs bg-[#6366F1] text-white hover:bg-[#5558E0]">
              New Debate +
            </Button>
          </Link>
          <Button
            size="sm"
            variant="outline"
            className="text-xs text-[#E8E8F0]/60 border-[#2A2A3D] hover:bg-[#1C1C2E]"
            onClick={handleLogout}
          >
            <LogOut className="mr-1 h-3 w-3" />
            Logout
          </Button>
        </div>
      </header>

      <main className="flex-1 px-4 py-8 md:py-12 max-w-3xl mx-auto w-full space-y-6">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 space-y-3 bg-[#13131F]/50 backdrop-blur-md rounded-[12px] border border-[#2A2A3D]">
            <Loader2 className="h-6 w-6 animate-spin text-[#6366F1]" />
            <p className="text-xs text-[#8888A0]">Loading archives...</p>
          </div>
        )}

        {error && (
          <div className="rounded-[12px] border border-rose-500/20 bg-rose-500/10 p-4 text-center">
            <p className="text-rose-400 text-xs font-medium">{error}</p>
          </div>
        )}

        {!loading && debates.length === 0 && (
          <div className="text-center py-16 px-4 bg-[#13131F]/60 backdrop-blur-md rounded-[12px] border border-[#2A2A3D] space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#1C1C2E] text-[#6366F1] mx-auto flex items-center justify-center font-display text-xl border border-[#2A2A3D]">
              P
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-xl font-medium text-[#E8E8F0]">No debates recorded yet</h3>
              <p className="text-xs text-[#8888A0]">Pose your first question to convene the AI Parliament.</p>
            </div>
            <Link to="/">
              <Button size="default" className="mt-2 bg-[#6366F1] text-white hover:bg-[#5558E0]">
                Start First Debate →
              </Button>
            </Link>
          </div>
        )}

        <div className="space-y-3.5">
          {debates.map((debate) => (
            <Link key={debate.id} to={`/debate/${debate.id}`} className="block group">
              <div className="bg-[#13131F]/60 backdrop-blur-md hover:bg-[#1C1C2E] transition-all duration-200 rounded-[12px] p-5 border border-[#2A2A3D] hover:border-[#6366F1]/40 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-base font-medium leading-snug group-hover:text-[#6366F1] transition-colors text-[#E8E8F0]">
                    &ldquo;{debate.question}&rdquo;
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
                  <p className="text-xs text-[#8888A0] line-clamp-2 leading-relaxed font-normal">
                    {debate.final_verdict}
                  </p>
                )}

                <div className="flex items-center gap-1.5 text-[11px] text-[#E8E8F0]/40 pt-1">
                  <Clock className="h-3 w-3" />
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

      <footer className="py-8 text-center text-xs text-[#565668] border-t border-[#2A2A3D]">
        <p>AI Parliament · Historical Decision Log</p>
      </footer>
    </div>
  );
}
