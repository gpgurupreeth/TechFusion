import { cn } from "@/lib/utils";
import type { DebateStatus } from "@/types/debate";

interface DebateStatusBarProps {
  status: DebateStatus;
  question: string;
}

const STATUS_STEPS: { key: DebateStatus; label: string }[] = [
  { key: "running", label: "Opening Arguments" },
  { key: "cross_examination", label: "Cross-Examination" },
  { key: "moderating", label: "Deliberation" },
  { key: "completed", label: "Verdict" },
];

const STATUS_ORDER: DebateStatus[] = [
  "pending",
  "running",
  "cross_examination",
  "moderating",
  "completed",
];

export default function DebateStatusBar({ status, question }: DebateStatusBarProps) {
  const currentIndex = STATUS_ORDER.indexOf(status);

  return (
    <div className="space-y-4 text-center">
      <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#ededf3] tracking-wide leading-snug max-w-3xl mx-auto">
        "{question}"
      </h1>

      <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
        {STATUS_STEPS.map((step, i) => {
          const stepIndex = STATUS_ORDER.indexOf(step.key);
          const isCompleted = currentIndex > stepIndex;
          const isActive = currentIndex === stepIndex;

          return (
            <div key={step.key} className="flex items-center gap-1.5">
              <div
                className={cn(
                  "flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-300",
                  isCompleted
                    ? "bg-[#5266eb] text-white"
                    : isActive
                    ? "bg-[#5266eb]/20 text-[#5266eb] font-semibold border border-[#5266eb]/40"
                    : "bg-[#272735] text-[#c3c3cc] border border-[#70707d]/20"
                )}
              >
                {isCompleted && <span className="text-[10px]">✓</span>}
                {step.label}
              </div>
              {i < STATUS_STEPS.length - 1 && (
                <div
                  className={cn(
                    "h-px w-3 transition-colors hidden sm:block",
                    isCompleted ? "bg-[#5266eb]" : "bg-[#70707d]/30"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}


