import type { ReviewPoint } from "../types";
import { BRIEF_I18N, type OutputLang } from "../i18n/brief";
import { categoryPriority } from "./checklist";
import { questionFor } from "./generate";

export type ReadinessLabel = "Ready to quote" | "Needs Clarification" | "Not Ready";
export type PriorityLevel = "critical" | "important" | "optional";

export const STATUS_POINTS: Record<ReviewPoint["label"], number> = {
  confirmed: 1.0,
  unclear: 0.25,
  missing: 0.0,
};

export const PRIORITY_WEIGHTS: Record<PriorityLevel, number> = {
  critical: 3,
  important: 2,
  optional: 1,
};

export const CATEGORY_PRIORITY_LEVEL: Record<string, PriorityLevel> = {
  Deliverable: "critical",
  Features: "critical",
  Budget: "critical",
  Content: "important",
  Deadline: "important",
  Technical: "important",
  Revisions: "important",
  Approval: "important",
  Pages: "important",
  "Definition of done": "important",
  Platform: "important",
  Files: "important",
  Usage: "important",
  Topics: "important",
  Footage: "important",
  Duration: "important",
  Style: "optional",
  Location: "optional",
  Scope: "optional",
  Quality: "optional",
  Audience: "optional",
  Format: "optional",
  Custom: "optional",
};

export function pointPriority(category: string): PriorityLevel {
  return CATEGORY_PRIORITY_LEVEL[category] ?? "optional";
}

export const READINESS_FORMULA_TEXT =
  "Score = \u03a3(weight \u00d7 evidence) \u00f7 \u03a3(weight) \u00d7 100 \u2014 Confirmed 1.0, Unclear 0.25, Missing 0. Critical gaps override the label.";

export type RiskLevel = "Low" | "Medium" | "High";

export interface ReadinessResult {
  score: number;
  status: ReadinessLabel;
  risk: RiskLevel;
  criticalGaps: ReviewPoint[];
  earnedWeight: number;
  totalWeight: number;
}

/**
 * Weighted evidence-based readiness score and status, aggregated per category (not per point).
 * Each category counts once with weight w_c; its evidence s_c is the mean of STATUS_POINTS across its points.
 * R = round((sum(w_c * s_c) / sum(w_c)) * 100) across all applicable categories.
 * Critical-gap override: any Critical Missing -> Not Ready / High; any Critical Unclear -> Needs Clarification / Medium.
 */
export function calculateReadiness(points: ReviewPoint[], highContradictions = 0): ReadinessResult {
  if (points.length === 0) {
    return { score: 0, status: "Not Ready", risk: "High", criticalGaps: [], earnedWeight: 0, totalWeight: 0 };
  }

  const byCategory = new Map<string, ReviewPoint[]>();
  for (const point of points) {
    const group = byCategory.get(point.category);
    if (group) group.push(point);
    else byCategory.set(point.category, [point]);
  }

  let totalWeight = 0;
  let earnedWeight = 0;
  for (const [category, items] of byCategory.entries()) {
    const weight = PRIORITY_WEIGHTS[pointPriority(category)];
    const avgEvidence = items.reduce((sum, item) => sum + STATUS_POINTS[item.label], 0) / items.length;
    totalWeight += weight;
    earnedWeight += weight * avgEvidence;
  }

  if (totalWeight === 0) {
    return { score: 0, status: "Not Ready", risk: "High", criticalGaps: [], earnedWeight: 0, totalWeight: 0 };
  }

  const score = Math.round((earnedWeight / totalWeight) * 100);
  const criticalGaps = points.filter(
    (point) => pointPriority(point.category) === "critical" && point.label !== "confirmed",
  );

  let status: ReadinessLabel;
  let risk: RiskLevel;
  if (criticalGaps.some((point) => point.label === "missing")) {
    status = "Not Ready";
    risk = "High";
  } else if (criticalGaps.length > 0 || highContradictions > 0) {
    status = "Needs Clarification";
    risk = "Medium";
  } else if (score >= 85) {
    status = "Ready to quote";
    risk = "Low";
  } else if (score >= 65) {
    status = "Needs Clarification";
    risk = "Medium";
  } else {
    status = "Not Ready";
    risk = "High";
  }

  return { score, status, risk, criticalGaps, earnedWeight, totalWeight };
}

export function readinessScore(points: ReviewPoint[]): number {
  return calculateReadiness(points).score;
}

export function readinessLabel(score: number, points?: ReviewPoint[]): ReadinessLabel {
  if (points) return calculateReadiness(points).status;
  if (score >= 85) return "Ready to quote";
  if (score >= 65) return "Needs Clarification";
  return "Not Ready";
}

export interface Risk {
  level: RiskLevel;
  reason: string;
  missing: number;
  unclear: number;
}

export function scopeRisk(points: ReviewPoint[], highContradictions = 0): Risk {
  const missing = points.filter((point) => point.label === "missing").length;
  const unclear = points.filter((point) => point.label === "unclear").length;
  const { risk, criticalGaps } = calculateReadiness(points, highContradictions);
  const parts: string[] = [];
  if (highContradictions > 0) {
    parts.push(`${highContradictions} high-severity contradiction${highContradictions === 1 ? "" : "s"}`);
  }
  if (criticalGaps.length > 0) {
    parts.push(`${criticalGaps.length} critical decision${criticalGaps.length === 1 ? "" : "s"} unresolved`);
  }
  if (missing > 0) parts.push(`${missing} missing decision${missing === 1 ? "" : "s"}`);
  if (unclear > 0) parts.push(`${unclear} vague term${unclear === 1 ? "" : "s"}`);

  if (risk === "Low") {
    return {
      level: "Low",
      reason: parts.length > 0 ? `Low risk: ${parts.join(" + ")}.` : "Low risk: nothing is missing or vague.",
      missing,
      unclear,
    };
  }
  return { level: risk, reason: `${risk} risk: ${parts.join(" + ")}.`, missing, unclear };
}

export interface RedFlagRule {
  phrase: string;
  why: string;
}

/** Exact phrases only - matched case-insensitively against the original request. */
export const RED_FLAGS: RedFlagRule[] = [
  { phrase: "as soon as possible", why: "no real deadline, causes rush and rework." },
  { phrase: "do it fast", why: "speed is promised before the scope is agreed." },
  { phrase: "unlimited revisions", why: "no end point to the work, so the job cannot close." },
  { phrase: "low budget", why: "no amount given, and the scope is being set by the price." },
  { phrase: "no budget", why: "nothing to quote against, so the work is effectively unpaid." },
  { phrase: "quickly", why: "no real deadline, causes rush and rework." },
  { phrase: "urgent", why: "no real deadline, causes rush and rework." },
  { phrase: "asap", why: "no real deadline, causes rush and rework." },
  { phrase: "cheap", why: "price pressure with no amount, so the scope gets cut silently." },
  { phrase: "exposure", why: "payment by visibility is not a price." },
  { phrase: "free", why: "unpaid work offered or expected." },
];

export interface RedFlag {
  rule: RedFlagRule;
  quote: string;
}

function escapeTerm(term: string): string {
  return term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function detectRedFlags(originalText: string, points?: ReviewPoint[]): RedFlag[] {
  if (!originalText) return [];
  const deadlineConfirmed = points?.some((p) => p.category === "Deadline" && p.label === "confirmed") ?? false;
  const URGENCY_PHRASES = new Set(["quickly", "asap", "as soon as possible", "do it fast", "urgent"]);
  const lower = originalText.toLowerCase();
  const found: RedFlag[] = [];
  for (const rule of RED_FLAGS) {
    if (deadlineConfirmed && URGENCY_PHRASES.has(rule.phrase)) continue;
    const rx = new RegExp(`(?<![a-z])${escapeTerm(rule.phrase)}(?![a-z])`, "i");
    const match = rx.exec(lower);
    if (!match) continue;
    if (found.some((item) => item.rule.phrase === rule.phrase)) continue;
    found.push({ rule, quote: originalText.slice(match.index, match.index + match[0].length) });
  }
  // A longer phrase wins over a phrase it contains ("low budget" over "cheap").
  return found.filter((flag) => !found.some((other) => other !== flag && other.quote.toLowerCase().includes(flag.quote.toLowerCase())));
}

export type Priority = "P0" | "P1" | "P2";

export interface OpenQuestion {
  priority: Priority;
  question: string;
}

/** P0 = must ask before quoting (pages, features, platform, content, deadline, budget). */
export function questionPriority(category: string): Priority {
  const rank = categoryPriority(category);
  if (rank <= 9) return "P0";
  if (rank <= 12) return "P1";
  return "P2";
}

export interface ContradictionInput {
  category: string;
  severity: "high" | "medium" | "low";
  summary: string;
  firstQuote: string;
  secondQuote: string;
  questionText?: string;
}

export function openQuestions(
  points: ReviewPoint[],
  lang: OutputLang = "en",
  contradictions: ContradictionInput[] = [],
): OpenQuestion[] {
  const seenQuestions = new Set<string>();
  const conflictQuestions: OpenQuestion[] = [];
  for (const c of contradictions) {
    if (c.severity !== "high" && c.severity !== "medium") continue;
    const text =
      c.questionText ??
      `Resolve ${c.category} conflict: "${c.firstQuote}" vs "${c.secondQuote}" — which should we lock in?`;
    const key = text.toLowerCase();
    if (seenQuestions.has(key)) continue;
    seenQuestions.add(key);
    conflictQuestions.push({ priority: "P0" as Priority, question: text });
  }

  const pointQuestions = points
    .filter((point) => point.label === "unclear" || point.label === "missing")
    .sort((a, b) => {
      const byPriority = categoryPriority(a.category) - categoryPriority(b.category);
      if (byPriority !== 0) return byPriority;
      return 0;
    })
    .map((point) => ({ priority: questionPriority(point.category), question: questionFor(point, lang) }));

  return [...conflictQuestions, ...pointQuestions];
}

export const ASK_SUBJECT = "Quick questions before I share your quote";
const ASK_MAX = 5;

export function generateAskMessage(
  points: ReviewPoint[],
  lang: OutputLang = "en",
  contradictions: ContradictionInput[] = [],
): string {
  const t = BRIEF_I18N[lang];
  const open = openQuestions(points, lang, contradictions).slice(0, ASK_MAX);
  if (open.length === 0) return t.noOpenQuestions;
  const lines = [t.whatsappGreeting];
  open.forEach((item, index) => {
    lines.push(`${index + 1}. ${item.question}`);
  });
  lines.push("");
  lines.push(t.whatsappClosing);
  return lines.join("\n");
}

export function generateAskEmail(
  points: ReviewPoint[],
  lang: OutputLang = "en",
  contradictions: ContradictionInput[] = [],
): string {
  const t = BRIEF_I18N[lang];
  const open = openQuestions(points, lang, contradictions).slice(0, ASK_MAX);
  if (open.length === 0) return t.noOpenQuestions;
  const lines = [`Subject: ${t.emailSubject}`, "", t.emailSalutation, "", t.whatsappGreeting];
  open.forEach((item, index) => {
    lines.push(`${index + 1}. ${item.question}`);
  });
  lines.push("");
  lines.push(t.whatsappClosing);
  return lines.join("\n");
}

export interface HistoryEntry {
  id: string;
  savedAt: string;
  request: string;
  replyText?: string;
  points: ReviewPoint[];
  briefDraft?: string | null;
  proposalVersion?: number;
}

export const HISTORY_KEY = "briefready_history";
export const HISTORY_MAX = 5;
