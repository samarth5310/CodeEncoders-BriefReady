import type { Analysis, Label, ReviewPoint } from "../types";
import { categoryPriority, decisionsFor, LABEL_ORDER } from "./checklist";
import { extractPoints } from "./extractors";
import { scanVagueTerms, vagueReason } from "./vagueTerms";

let sequence = 0;

export function nextPointId(): string {
  sequence += 1;
  return `p${sequence}`;
}

/**
 * The product's core rule, enforced in code: no quote, no Confirmed.
 * Any non-missing point whose quote is empty or not an exact substring of the
 * original request is downgraded to Missing and its quote is deleted.
 */
export function enforceCitations(
  points: ReviewPoint[],
  originalText: string,
  replyText = "",
): ReviewPoint[] {
  return points.map((point) => {
    if (point.label === "missing") {
      return point.quote ? { ...point, quote: undefined } : point;
    }
    const sourceText = point.quoteSource === "reply" ? replyText : originalText;
    const valid = Boolean(point.quote && (sourceText.includes(point.quote) || originalText.includes(point.quote) || replyText.includes(point.quote)));
    if (!valid) {
      return { ...point, label: "missing" as Label, quote: undefined, quoteSource: undefined };
    }
    return point;
  });
}

export function sortPoints(points: ReviewPoint[]): ReviewPoint[] {
  return [...points].sort((a, b) => {
    const byLabel = (LABEL_ORDER[a.label] ?? 3) - (LABEL_ORDER[b.label] ?? 3);
    if (byLabel !== 0) return byLabel;
    return categoryPriority(a.category) - categoryPriority(b.category);
  });
}

/** Deterministic analysis: extract, flag vague terms, add missing decisions, validate. */
export function analyse(text: string): Analysis {
  const originalText = text;
  if (!text || text.trim().length === 0) {
    return { points: [], originalText };
  }
  const { points: raw, kind } = extractPoints(text);
  const points: ReviewPoint[] = raw.map((point) => ({ id: nextPointId(), ...point }));

  for (const hit of scanVagueTerms(text)) {
    const alreadySettled = points.some(
      (point) => point.category === hit.group.category && point.label === "confirmed",
    );
    if (alreadySettled) continue;
    const existing = points.find(
      (point) => point.category === hit.group.category && point.title === hit.group.title,
    );
    if (existing) {
      const flagged = hit.allQuotes
        .filter((quote) => quote.toLowerCase() !== (existing.quote ?? "").toLowerCase())
        .map((quote) => `"${quote}"`)
        .join(", ");
      if (flagged) {
        existing.reason = existing.reason ? `${existing.reason}. Also flagged: ${flagged}.` : `Also flagged: ${flagged}.`;
      }
      continue;
    }
    points.push({
      id: nextPointId(),
      category: hit.group.category,
      title: hit.group.title,
      label: "unclear",
      quote: hit.quote,
      reason: vagueReason(hit),
    });
  }

  const covered = new Set(points.map((point) => point.category));
  for (const decision of decisionsFor(kind)) {
    if (covered.has(decision.category)) continue;
    points.push({
      id: nextPointId(),
      category: decision.category,
      title: decision.title,
      label: "missing",
      reason: decision.reason,
    });
  }

  return { points: sortPoints(enforceCitations(points, originalText)), originalText };
}

export const QUOTE_REQUIRED_CONFIRMED = "A Confirmed point needs a quote from the request.";
export const QUOTE_REQUIRED_UNCLEAR = "An Unclear point needs a quote from the request.";
export const QUOTE_NOT_FOUND = "That phrase is not in the original request. Copy the exact words.";

/** One rule for the whole app: a label above Missing is only allowed with a valid quote. */
export function quoteProblem(
  label: Label,
  quote: string | undefined,
  originalText: string,
  replyText = "",
): string | null {
  if (label === "missing") return null;
  if (!quote || quote.trim() === "") {
    return label === "confirmed" ? QUOTE_REQUIRED_CONFIRMED : QUOTE_REQUIRED_UNCLEAR;
  }
  if (!originalText.includes(quote) && !(replyText && replyText.includes(quote))) {
    return QUOTE_NOT_FOUND;
  }
  return null;
}

export function relabelPoint(
  point: ReviewPoint,
  label: Label,
  originalText: string,
  replyText = "",
): { point: ReviewPoint; error?: string } {
  const error = quoteProblem(label, point.quote, originalText, replyText);
  if (error) return { point, error };
  if (label === "missing") {
    return { point: { ...point, label, quote: undefined, quoteSource: undefined, userEdited: true } };
  }
  return { point: { ...point, label, userEdited: true } };
}

export function createPoint(partial: Partial<ReviewPoint> = {}): ReviewPoint {
  return {
    id: nextPointId(),
    category: "Custom",
    title: "New point",
    label: "missing",
    userEdited: true,
    ...partial,
  };
}
