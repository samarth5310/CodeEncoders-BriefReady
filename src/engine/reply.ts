import type { ReviewPoint } from "../types";
import { enforceCitations, nextPointId, sortPoints } from "./classify";
import { extractNegatedFeatures, extractPoints, type RawPoint } from "./extractors";
import { calculateReadiness, type ReadinessResult } from "./insights";
import { scanVagueTerms, vagueReason } from "./vagueTerms";

export interface ReplyProposedUpdate {
  id: string;
  category: string;
  kind: "promoted" | "added" | "removed" | "unclear";
  beforeTitle?: string;
  beforeLabel?: string;
  afterTitle: string;
  afterLabel: string;
  quote: string;
  targetId?: string;
  point: ReviewPoint;
}

export interface ReplyImportResult {
  points: ReviewPoint[];
  before: ReadinessResult;
  after: ReadinessResult;
  promotedIds: string[];
  addedIds: string[];
  removedIds: string[];
  updates: ReplyProposedUpdate[];
}

const SHORT_PLATFORM_RE =
  /\b(ios\s+and\s+android|android\s+and\s+ios|both\s+(?:ios\s+and\s+android|platforms?)|ios|android|web\s*app)\b/i;
const SHORT_FILES_RE =
  /\b(?:(?:svg|png|pdf|ai|eps|psd|jpg|jpeg|print[- ]ready)(?:\s*(?:,|and|&|\/)\s*(?:svg|png|pdf|ai|eps|psd|jpg|jpeg|print[- ]ready))+|svg|png|print[- ]ready(?:\s+files?)?|vector\s+files?)\b/i;
const SHORT_USAGE_RE =
  /\b(?:signage|packaging|social\s+media|instagram|website|print(?:ing)?|merch(?:andise)?)(?:\s*(?:,|and|&)\s*(?:signage|packaging|social\s+media|instagram|website|print(?:ing)?|merch(?:andise)?))*\b/i;
const SHORT_CONTENT_RE =
  /\b(?:(?:yes[,\s]+)?(?:i|we)(?:'ll| will)\s+(?:send|share|provide|give)[^.;\n]*|(?:text\s+and\s+(?:photos|images)|photos\s+and\s+text)\s+(?:from\s+(?:my|our)\s+side|by\s+me))\b/i;
const SHORT_ROUNDS_RE = /\b(\d+|one|two|three|four|five|six)\s+rounds?\b/i;
const SHORT_DONE_RE =
  /\b(?:source\s+files?|final\s+files?|code\s+and\s+(?:deploy(?:ment)?|handover)|repo(?:sitory)?\s+access)\b/i;

function extractShortReplyPoints(replyText: string, existingExtracted: RawPoint[]): RawPoint[] {
  const extra: RawPoint[] = [];
  const hasCategory = (category: string) =>
    existingExtracted.some((p) => p.category === category && p.label === "confirmed") ||
    extra.some((p) => p.category === category);

  if (!hasCategory("Platform")) {
    const m = SHORT_PLATFORM_RE.exec(replyText);
    if (m) {
      extra.push({ category: "Platform", title: `Platform: ${m[0]}`, label: "confirmed", quote: m[0] });
    }
  }
  if (!hasCategory("Files")) {
    const m = SHORT_FILES_RE.exec(replyText);
    if (m) {
      extra.push({ category: "Files", title: `Formats: ${m[0]}`, label: "confirmed", quote: m[0] });
    }
  }
  if (!hasCategory("Usage")) {
    const m = SHORT_USAGE_RE.exec(replyText);
    if (m) {
      extra.push({ category: "Usage", title: `Usage: ${m[0]}`, label: "confirmed", quote: m[0] });
    }
  }
  if (!hasCategory("Content")) {
    const m = SHORT_CONTENT_RE.exec(replyText);
    if (m) {
      extra.push({
        category: "Content",
        title: "Client (supplies the content)",
        label: "confirmed",
        quote: m[0],
        reason: "Content ownership is confirmed in the client reply.",
      });
    }
  }
  if (!hasCategory("Revisions")) {
    const m = SHORT_ROUNDS_RE.exec(replyText);
    if (m) {
      extra.push({ category: "Revisions", title: `Revisions: ${m[0]}`, label: "confirmed", quote: m[0] });
    }
  }
  if (!hasCategory("Definition of done")) {
    const m = SHORT_DONE_RE.exec(replyText);
    if (m) {
      extra.push({ category: "Definition of done", title: `Handover: ${m[0]}`, label: "confirmed", quote: m[0] });
    }
  }

  return extra;
}

/**
 * Matches a client's reply against existing Unclear/Missing points.
 * Never invents facts: every promoted or added Confirmed point carries an exact substring quote from replyText.
 */
export function importClientReply(
  existingPoints: ReviewPoint[],
  replyText: string,
  originalText: string,
  priorReplyText = "",
): ReplyImportResult {
  const before = calculateReadiness(existingPoints);
  if (!replyText || replyText.trim().length === 0) {
    return { points: existingPoints, before, after: before, promotedIds: [], addedIds: [], removedIds: [], updates: [] };
  }

  const { points: rawExtracted } = extractPoints(replyText);
  const shortExtra = extractShortReplyPoints(replyText, rawExtracted);
  const replyCandidates: RawPoint[] = [...rawExtracted, ...shortExtra];

  for (const hit of scanVagueTerms(replyText)) {
    const alreadyConfirmed = replyCandidates.some(
      (p) => p.category === hit.group.category && p.label === "confirmed",
    );
    if (alreadyConfirmed) continue;
    if (replyCandidates.some((p) => p.category === hit.group.category && p.title === hit.group.title)) continue;
    replyCandidates.push({
      category: hit.group.category,
      title: hit.group.title,
      label: "unclear",
      quote: hit.quote,
      reason: vagueReason(hit),
    });
  }

  let working = existingPoints.map((point) => ({ ...point }));
  const promotedIds: string[] = [];
  const addedIds: string[] = [];
  const removedIds: string[] = [];
  const updates: ReplyProposedUpdate[] = [];

  // 0. Negation / removal handling: "No tracking", "drop payment", "too much for now" must exclude/remove, never Confirm.
  const negatedFeatures = extractNegatedFeatures(replyText);
  for (const neg of negatedFeatures) {
    const matching = working.filter(
      (p) => p.category === "Features" && p.title.toLowerCase() === neg.title.toLowerCase(),
    );
    for (const m of matching) {
      removedIds.push(m.id);
      updates.push({
        id: `upd-rem-${m.id}`,
        category: m.category,
        kind: "removed",
        beforeTitle: m.title,
        beforeLabel: m.label,
        afterTitle: `Excluded / deferred (${neg.title})`,
        afterLabel: "unclear",
        quote: neg.quote,
        targetId: m.id,
        point: m,
      });
    }
    working = working.filter(
      (p) => !(p.category === "Features" && p.title.toLowerCase() === neg.title.toLowerCase()),
    );
    const scopeTitle = `Excluded / deferred (${neg.title})`;
    if (!working.some((p) => p.category === "Scope" && p.title === scopeTitle)) {
      const id = nextPointId();
      const newPt: ReviewPoint = {
        id,
        category: "Scope",
        title: scopeTitle,
        label: "unclear",
        quote: neg.quote,
        quoteSource: "reply",
        reason: "Explicitly excluded or deferred in client reply, not confirmed.",
      };
      working.push(newPt);
      addedIds.push(id);
      if (matching.length === 0) {
        updates.push({
          id: `upd-exc-${id}`,
          category: "Scope",
          kind: "unclear",
          afterTitle: scopeTitle,
          afterLabel: "unclear",
          quote: neg.quote,
          point: newPt,
        });
      }
    }
  }

  // 1. Handle Features (one reply can confirm multiple features at once)
  const confirmedFeatures = replyCandidates.filter((p) => p.category === "Features" && p.label === "confirmed");
  if (confirmedFeatures.length > 0) {
    const hadOpenFeatures = working.some((p) => p.category === "Features" && p.label !== "confirmed");
    working = working.filter((p) => !(p.category === "Features" && p.label !== "confirmed"));
    for (const feat of confirmedFeatures) {
      const exists = working.some((p) => p.category === "Features" && p.title === feat.title && p.label === "confirmed");
      if (exists) continue;
      const id = nextPointId();
      const newPt: ReviewPoint = {
        id,
        category: feat.category,
        title: feat.title,
        label: "confirmed",
        quote: feat.quote,
        quoteSource: "reply",
        reason: feat.reason,
      };
      working.push(newPt);
      if (hadOpenFeatures) promotedIds.push(id);
      else addedIds.push(id);
      updates.push({
        id: `upd-${id}`,
        category: feat.category,
        kind: hadOpenFeatures ? "promoted" : "added",
        beforeTitle: hadOpenFeatures ? "Features" : undefined,
        beforeLabel: hadOpenFeatures ? "missing" : undefined,
        afterTitle: feat.title,
        afterLabel: "confirmed",
        quote: feat.quote ?? "",
        point: newPt,
      });
    }
  }

  // 2. Handle all other categories (promote open points or add newly discovered Confirmed points)
  for (const candidate of replyCandidates) {
    if (candidate.category === "Features") continue;
    const openTarget = working.find((p) => p.category === candidate.category && p.label !== "confirmed");
    if (openTarget) {
      if (candidate.label === "confirmed" || (openTarget.label === "missing" && candidate.label === "unclear")) {
        const prevTitle = openTarget.title;
        const prevLabel = openTarget.label;
        openTarget.label = candidate.label;
        openTarget.title = candidate.title;
        openTarget.quote = candidate.quote;
        openTarget.quoteSource = "reply";
        openTarget.reason = candidate.reason;
        if (candidate.label === "confirmed") {
          promotedIds.push(openTarget.id);
        }
        updates.push({
          id: `upd-${openTarget.id}`,
          category: candidate.category,
          kind: candidate.label === "confirmed" ? "promoted" : "unclear",
          beforeTitle: prevTitle,
          beforeLabel: prevLabel,
          afterTitle: candidate.title,
          afterLabel: candidate.label,
          quote: candidate.quote ?? "",
          targetId: openTarget.id,
          point: { ...openTarget },
        });
      }
      continue;
    }

    const alreadyConfirmed = working.some(
      (p) => p.category === candidate.category && p.label === "confirmed",
    );
    if (alreadyConfirmed && (candidate.category === "Deadline" || candidate.category === "Budget") && candidate.label === "confirmed") {
      const idx = working.findIndex((p) => p.category === candidate.category);
      if (idx >= 0) {
        const prev = working[idx];
        const nextPt: ReviewPoint = {
          ...prev,
          title: candidate.title,
          label: "confirmed",
          quote: candidate.quote,
          quoteSource: "reply",
          reason: candidate.reason,
        };
        working[idx] = nextPt;
        promotedIds.push(prev.id);
        updates.push({
          id: `upd-${prev.id}`,
          category: candidate.category,
          kind: "promoted",
          beforeTitle: prev.title,
          beforeLabel: prev.label,
          afterTitle: candidate.title,
          afterLabel: "confirmed",
          quote: candidate.quote ?? "",
          targetId: prev.id,
          point: nextPt,
        });
      }
      continue;
    }
    if (!alreadyConfirmed && candidate.label === "confirmed") {
      const id = nextPointId();
      const newPt: ReviewPoint = {
        id,
        category: candidate.category,
        title: candidate.title,
        label: "confirmed",
        quote: candidate.quote,
        quoteSource: "reply",
        reason: candidate.reason,
      };
      working.push(newPt);
      addedIds.push(id);
      updates.push({
        id: `upd-${id}`,
        category: candidate.category,
        kind: "added",
        afterTitle: candidate.title,
        afterLabel: "confirmed",
        quote: candidate.quote ?? "",
        point: newPt,
      });
    }
  }

  // Ensure Deadline is never duplicated (keep the first/confirmed Deadline only)
  let seenDeadline = false;
  working = working.filter((p) => {
    if (p.category !== "Deadline") return true;
    if (seenDeadline) return false;
    seenDeadline = true;
    return true;
  });

  const allReplyText = priorReplyText ? `${priorReplyText}\n${replyText}` : replyText;
  const finalPoints = sortPoints(enforceCitations(working, originalText, allReplyText));
  const after = calculateReadiness(finalPoints);

  return { points: finalPoints, before, after, promotedIds, addedIds, removedIds, updates };
}

export function applySelectedReplyUpdates(
  existingPoints: ReviewPoint[],
  preview: ReplyImportResult,
  selectedUpdateIds: Set<string>,
  originalText: string,
  allReplyText: string,
): ReviewPoint[] {
  let working = existingPoints.map((p) => ({ ...p }));
  const selected = preview.updates.filter((u) => selectedUpdateIds.has(u.id));
  if (selected.length === 0) return existingPoints;

  for (const upd of selected) {
    if (upd.kind === "removed" && upd.targetId) {
      working = working.filter((p) => p.id !== upd.targetId);
      const scopeTitle = upd.afterTitle;
      if (!working.some((p) => p.category === "Scope" && p.title === scopeTitle)) {
        working.push({
          id: nextPointId(),
          category: "Scope",
          title: scopeTitle,
          label: "unclear",
          quote: upd.quote,
          quoteSource: "reply",
          reason: "Explicitly excluded or deferred in client reply, not confirmed.",
        });
      }
      continue;
    }
    if (upd.targetId) {
      const idx = working.findIndex((p) => p.id === upd.targetId);
      if (idx >= 0) {
        working[idx] = { ...upd.point };
        continue;
      }
    }
    if (upd.category === "Features") {
      working = working.filter((p) => !(p.category === "Features" && p.label !== "confirmed"));
    }
    if (!working.some((p) => p.id === upd.point.id)) {
      working.push({ ...upd.point });
    }
  }

  let seenDeadline = false;
  working = working.filter((p) => {
    if (p.category !== "Deadline") return true;
    if (seenDeadline) return false;
    seenDeadline = true;
    return true;
  });

  return sortPoints(enforceCitations(working, originalText, allReplyText));
}
