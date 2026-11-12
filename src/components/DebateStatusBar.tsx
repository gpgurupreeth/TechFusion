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
      <h1 className="text-2xl sm:text-3xl font-bold text-[#E8E8F0] tracking-tight leading-snug max-w-3xl mx-auto">
        &ldquo;{question}&rdquo;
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
                    ? "bg-[#6366F1] text-white"
                    : isActive
                    ? "bg-[#6366F1]/15 text-[#818CF8] font-semibold border border-[#6366F1]/30"
                    : "bg-[#1C1C2E] text-[#8888A0] border border-[#2A2A3D]"
                )}
              >
                {isCompleted && <span className="text-[10px]">✓</span>}
                {step.label}
              </div>
              {i < STATUS_STEPS.length - 1 && (
                <div
                  className={cn(
                    "h-px w-3 transition-colors hidden sm:block",
                    isCompleted ? "bg-[#6366F1]" : "bg-[#2A2A3D]"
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
