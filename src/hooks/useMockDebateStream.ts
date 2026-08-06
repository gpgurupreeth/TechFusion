import { useEffect, useRef, useState, useCallback } from "react";
import type { AgentOpinion, AgentRole, DebateStatus } from "@/types/debate";

/* ------------------------------------------------------------------ */
/*  Mock debate data for "Should AI replace teachers?"                 */
/* ------------------------------------------------------------------ */

const MOCK_OPINIONS: AgentOpinion[] = [
  {
    agent: "economy",
    stance: "for",
    summary:
      "AI-driven education platforms can reduce operational costs by up to 40%, freeing budgets for infrastructure, research, and student support programs that directly improve learning outcomes.",
    arguments: [
      "Automated grading and assessment saves thousands of teacher-hours per semester",
      "Scalable AI tutoring reaches remote and underserved communities at marginal cost",
      "Predictive analytics identify at-risk students months earlier than human observation",
    ],
    confidence: 78,
    influenced_by: ["cost"],
  },
  {
    agent: "environment",
    stance: "against",
    summary:
      "Replacing teachers with AI risks eroding the emotional intelligence, moral guidance, and social development that only human educators can provide — aspects fundamental to holistic education.",
    arguments: [
      "Students need mentorship and role models, not algorithmic optimization",
      "AI cannot replicate the spontaneous empathy of a teacher recognizing a struggling child",
      "Over-reliance on technology may increase screen dependency and reduce physical activity",
    ],
    confidence: 82,
    influenced_by: ["citizen"],
  },
  {
    agent: "citizen",
    stance: "neutral",
    summary:
      "A hybrid model combining AI efficiency with human mentorship offers the best path forward — leveraging technology for personalized learning while preserving the irreplaceable human element.",
    arguments: [
      "Parents and students report higher satisfaction with blended learning approaches",
      "Teacher roles can evolve from lecturers to facilitators and mentors",
      "Universal access requires both technological infrastructure and human support systems",
    ],
    confidence: 71,
    influenced_by: ["economy", "environment"],
  },
  {
    agent: "cost",
    stance: "for",
    summary:
      "The fiscal case for AI in education is compelling: a 3-5 year investment pays for itself through reduced staffing costs, lower infrastructure overhead, and improved student retention rates.",
    arguments: [
      "Average teacher salary costs exceed $60K/year; AI platforms cost $15-20K per classroom equivalent",
      "Reduced physical infrastructure needs lower maintenance and utility expenses by 25-30%",
      "Higher graduation rates from personalized learning translate to greater economic productivity",
    ],
    confidence: 74,
    influenced_by: ["economy"],
  },
];

const MOCK_VERDICT =
  "After deliberating across economic, ethical, civic, and fiscal dimensions, this Parliament concludes that AI should augment — not replace — human educators. The evidence strongly supports a hybrid model where AI handles personalized content delivery, automated assessment, and early intervention alerts, while teachers focus on mentorship, social-emotional development, and creative critical thinking. Economic projections show a 35% cost improvement in this blended approach compared to either extreme. The ethical imperative demands that human connection remains central to education. This Parliament recommends phased implementation starting with underserved communities, with mandatory human oversight ratios and annual equity audits.";

/* ------------------------------------------------------------------ */
/*  Streaming simulation                                               */
/* ------------------------------------------------------------------ */
interface MockStreamState {
  status: DebateStatus;
  activeAgent: AgentRole | null;
  agentTokens: Record<string, string>;
  opinions: AgentOpinion[];
  verdict: string;
  verdictTokens: string;
  error: string | null;
  isConnected: boolean;
}

export function useMockDebateStream(enabled: boolean) {
  const [state, setState] = useState<MockStreamState>({
    status: "pending",
    activeAgent: null,
    agentTokens: {},
    opinions: [],
    verdict: "",
    verdictTokens: "",
    error: null,
    isConnected: false,
  });

  const mountedRef = useRef(true);
  const timeoutIds = useRef<ReturnType<typeof setTimeout>[]>([]);

  const schedule = useCallback((ms: number, fn: () => void) => {
    const id = setTimeout(() => {
      if (mountedRef.current) fn();
    }, ms);
    timeoutIds.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    if (!enabled) return;

    mountedRef.current = true;
    setState({
      status: "pending",
      activeAgent: null,
      agentTokens: {},
      opinions: [],
      verdict: "",
      verdictTokens: "",
      error: null,
      isConnected: false,
    });

    // Simulate connection
    schedule(300, () => {
      setState((prev) => ({ ...prev, isConnected: true }));
    });

    // Start streaming agents one by one
    let delay = 800;
    const agentRoles: AgentRole[] = ["economy", "environment", "citizen", "cost"];

    agentRoles.forEach((role) => {
      const opinion = MOCK_OPINIONS.find((o) => o.agent === role)!;
      const fullText = `${opinion.summary}\n\nKey arguments:\n${opinion.arguments.map((a) => `• ${a}`).join("\n")}`;

      // Agent start
      schedule(delay, () => {
        setState((prev) => ({
          ...prev,
          status: "running",
          activeAgent: role,
          agentTokens: { ...prev.agentTokens, [role]: "" },
        }));
      });

      // Stream tokens one character at a time (simulated)
      const tokenChunkSize = 3;
      for (let i = 0; i < fullText.length; i += tokenChunkSize) {
        const chunk = fullText.slice(i, i + tokenChunkSize);
        schedule(delay + 20 + (i / tokenChunkSize) * 15, () => {
          if (!mountedRef.current) return;
          setState((prev) => ({
            ...prev,
            agentTokens: {
              ...prev.agentTokens,
              [role]: (prev.agentTokens[role] ?? "") + chunk,
            },
          }));
        });
      }

      // Agent done
      schedule(delay + 20 + (fullText.length / tokenChunkSize) * 15 + 200, () => {
        setState((prev) => ({
          ...prev,
          activeAgent: null,
          opinions: [
            ...prev.opinions.filter((o) => o.agent !== role),
            opinion,
          ],
          agentTokens: { ...prev.agentTokens, [role]: "" },
        }));
      });

      delay += 4000 + Math.random() * 1500;
    });

    // Cross-examination phase
    schedule(delay, () => {
      setState((prev) => ({ ...prev, status: "cross_examination" }));
    });

    // Moderator verdict
    const verdictDelay = delay + 1500;
    schedule(verdictDelay, () => {
      setState((prev) => ({
        ...prev,
        status: "moderating",
        activeAgent: "moderator",
      }));
    });

    // Stream verdict
    const verdictChunkSize = 4;
    for (let i = 0; i < MOCK_VERDICT.length; i += verdictChunkSize) {
      const chunk = MOCK_VERDICT.slice(i, i + verdictChunkSize);
      schedule(verdictDelay + 100 + (i / verdictChunkSize) * 20, () => {
        if (!mountedRef.current) return;
        setState((prev) => ({
          ...prev,
          verdictTokens: prev.verdictTokens + chunk,
        }));
      });
    }

    // Complete
    schedule(verdictDelay + 100 + (MOCK_VERDICT.length / verdictChunkSize) * 20 + 500, () => {
      setState((prev) => ({
        ...prev,
        status: "completed",
        verdict: MOCK_VERDICT,
        activeAgent: null,
        isConnected: false,
      }));
    });

    return () => {
      mountedRef.current = false;
      timeoutIds.current.forEach(clearTimeout);
      timeoutIds.current = [];
    };
  }, [enabled, schedule]);

  return state;
}
