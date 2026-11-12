import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ArrowRight, Sparkles } from "lucide-react";

const EXAMPLE_QUESTIONS = [
  "Should a city build a metro or improve its bus network?",
  "Should the government invest in nuclear energy or solar farms?",
  "Should remote work become the default for tech companies?",
  "Should cities ban private cars from downtown areas?",
];

export default function QuestionForm() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await axios.post<{ debate_id: string }>("/api/debate", {
        question: question.trim(),
      });
      navigate(`/debate/${res.data.debate_id}`);
    } catch {
      setError("Failed to start debate. Make sure the backend is running.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="bg-[#13131F] rounded-2xl p-5 sm:p-6 border border-[#2A2A3D] hover:border-[#6366F1]/40 transition-all duration-300 hover:-translate-y-0.5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask anything... (e.g. Should a city build a metro or improve its bus network?)"
            className="min-h-[110px] text-base border-none shadow-none focus-visible:ring-0 focus-visible:border-none p-2 placeholder:text-[#565668] text-[#E8E8F0] bg-transparent font-sans"
            disabled={loading}
            aria-label="Debate question"
          />

          {error && (
            <p className="text-xs text-rose-400 px-2 font-medium" role="alert">{error}</p>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-[#2A2A3D]">
            <div className="flex items-center gap-2 text-xs text-[#8888A0]">
              <Sparkles className="w-3.5 h-3.5 text-[#6366F1]" />
              <span>4 AI parliamentarians standing by</span>
            </div>
            <Button
              type="submit"
              size="default"
              className="rounded-xl bg-[#6366F1] text-white hover:bg-[#5558E0] active:scale-[0.98] px-6 py-2 text-sm font-semibold flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/20"
              disabled={loading || !question.trim()}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Initiating...</span>
                </>
              ) : (
                <>
                  <span>Start Debate</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </form>
      </div>

      <div className="space-y-2.5 text-center sm:text-left px-1">
        <p className="text-xs text-[#8888A0] font-medium uppercase tracking-wider">Suggested Topics</p>
        <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
          {EXAMPLE_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setQuestion(q)}
              className="text-xs px-4 py-2 rounded-full bg-[#1C1C2E] text-[#8888A0] hover:bg-[#2A2A3D] hover:text-[#E8E8F0] active:scale-[0.97] border border-[#2A2A3D] transition-all font-medium text-left"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
