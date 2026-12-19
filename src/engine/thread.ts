import type { ReviewPoint } from "../types";
import { analyse, enforceCitations, sortPoints } from "./classify";
import { extractNegatedFeatures, extractNegatedPages } from "./extractors";
import { calculateReadiness, scopeRisk, type ReadinessResult } from "./insights";

export type SpeakerRole = "client" | "freelancer" | "unknown";
export type Severity = "high" | "medium" | "low";

export interface ThreadMessage {
  index: number;
  timestamp?: string;
  speaker: string;
  role: SpeakerRole;
  text: string;
}

export interface ThreadDiff {
  id: string;
  turnIndex: number;
  speaker: string;
  timestamp?: string;
  category: string;
  kind: "added" | "changed" | "removed";
  before?: string;
  after?: string;
  beforeQuote?: string;
  afterQuote: string;
  severity: Severity;
  summary: string;
}

function formatOrList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} or ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, or ${items[items.length - 1]}`;
}

export interface ThreadContradiction {
  id: string;
  category: string;
  severity: Severity;
  summary: string;
  firstTurnIndex: number;
  firstSpeaker: string;
  firstTimestamp?: string;
  firstQuote: string;
  secondTurnIndex: number;
  secondSpeaker: string;
  secondTimestamp?: string;
  secondQuote: string;
  quotes?: string[];
  turns?: Array<{ speaker: string; timestamp?: string; quote: string }>;
  questionText?: string;
}

export interface ThreadVersion {
  version: number;
  message: ThreadMessage;
  readiness: ReadinessResult;
  risk: ReturnType<typeof scopeRisk>;
  points: ReviewPoint[];
  changes: ThreadDiff[];
}

export interface ThreadAnalysis {
  isThread: boolean;
  messages: ThreadMessage[];
  versions: ThreadVersion[];
  diffs: ThreadDiff[];
  contradictions: ThreadContradiction[];
  finalPoints: ReviewPoint[];
}

// Matches WhatsApp exports: "12/10/2026, 10:15 am - Client: Hello" or "[12/10/26, 10:15:30 AM] Client: Hello"
const WHATSAPP_LINE =
  /^(?:\[)?(\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?,?\s+\d{1,2}:\d{2}(?::\d{2})?(?:\s*[apAP][mM])?)\]?\s*(?:-\s*)?([^:\n]{1,40}):\s*(.+)$/;

// Matches simple chat prefixes: "Client: ...", "Me: ...", "Priya: ...", "Msg 2 - Client: ..."
const SPEAKER_LINE =
  /^(?:(?:msg|message|day|turn)\s*\d+\s*[-:.]?\s*)?(client|freelancer|me|you|designer|developer|customer|[A-Z][a-zA-Z]{1,20}(?:\s+[A-Z][a-zA-Z]{1,20})?):\s+(.+)$/i;

function inferRole(speaker: string): SpeakerRole {
  const lower = speaker.trim().toLowerCase();
  if (/^(me|you|freelancer|designer|developer|agency|studio|team|samarth|nagaraj)$/.test(lower)) {
    return "freelancer";
  }
  if (/^(client|customer|founder|owner|buyer|lead)$/.test(lower)) {
    return "client";
  }
  return "client";
}

export function parseThread(rawText: string): ThreadMessage[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  const lines = trimmed.split(/\r?\n/);
  const parsed: ThreadMessage[] = [];
  let current: ThreadMessage | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const waMatch = line.match(WHATSAPP_LINE);
    if (waMatch) {
      if (current) parsed.push(current);
      const timestamp = waMatch[1].trim();
      const speaker = waMatch[2].trim();
      const text = waMatch[3].trim();
      current = {
        index: parsed.length,
        timestamp,
        speaker,
        role: inferRole(speaker),
        text,
      };
      continue;
    }

    const spMatch = line.match(SPEAKER_LINE);
    if (spMatch) {
      if (current) parsed.push(current);
      const speaker = spMatch[1].trim();
      const text = spMatch[2].trim();
      current = {
        index: parsed.length,
        speaker,
        role: inferRole(speaker),
        text,
      };
      continue;
    }

    if (current) {
      current.text = `${current.text} ${line}`.trim();
    }
  }
  if (current) parsed.push(current);

  if (parsed.length >= 2) {
    return parsed;
  }

  // Fallback: explicit "---" or double-newline separated turns if >= 2 non-empty blocks
  const blocks = trimmed
    .split(/\n\s*---+\s*\n|\n{2,}/)
    .map((b) => b.trim())
    .filter((b) => b.length > 0);

  if (blocks.length >= 2) {
    return blocks.map((block, index) => ({
      index,
      speaker: `Message ${index + 1}`,
      role: "unknown",
      text: block,
    }));
  }

  return [
    {
      index: 0,
      speaker: "Client",
      role: "client",
      text: trimmed,
    },
  ];
}

export function isMultiTurnThread(rawText: string): boolean {
  return parseThread(rawText).length >= 2;
}

function parseNumericBudget(text: string): number | null {
  const m = text.match(/(?:₹|rs\.?|inr|budget[^0-9]{0,12})?\s*(\d{1,3}(?:,\d{2,3})+|\d{4,7})\s*(k)?/i);
  if (!m) return null;
  const base = Number(m[1].replace(/,/g, ""));
  if (!Number.isFinite(base)) return null;
  if (m[2] && base < 1000) return base * 1000;
  return base;
}

function parseShortKBudget(text: string): number | null {
  const m = text.match(/(?:₹|rs\.?|inr|budget[^0-9]{0,12})?\s*(\d{1,4})\s*k\b/i);
  if (!m) return null;
  const base = Number(m[1]);
  return Number.isFinite(base) ? base * 1000 : null;
}

function extractBudgetNumber(point: ReviewPoint | undefined): number | null {
  if (!point) return null;
  const src = `${point.title} ${point.quote ?? ""}`;
  return parseShortKBudget(src) ?? parseNumericBudget(src);
}

function normalizeValue(point: ReviewPoint): string {
  const idx = point.title.indexOf(":");
  return (idx >= 0 ? point.title.slice(idx + 1) : point.title).trim();
}

function pointKey(point: ReviewPoint): string {
  return `${point.category}::${point.title.toLowerCase().trim()}`;
}

function mergeCumulativePoints(
  previous: ReviewPoint[],
  turnPoints: ReviewPoint[],
  turnIndex: number,
  message: ThreadMessage,
  origins: Map<string, { speaker: string; timestamp?: string; turnIndex: number }>,
): { merged: ReviewPoint[]; changes: ThreadDiff[]; contradictions: ThreadContradiction[] } {
  const changes: ThreadDiff[] = [];
  const contradictions: ThreadContradiction[] = [];
  let next = previous.map((p) => ({ ...p }));
  const removedSubjects = new Set<string>();

  for (const neg of extractNegatedFeatures(message.text)) {
    const isOrdering = neg.title.toLowerCase() === "online ordering";
    const matching = next.filter(
      (p) =>
        p.category === "Features" &&
        (p.title.toLowerCase() === neg.title.toLowerCase() ||
          (isOrdering && p.title.toLowerCase() === "online payment")),
    );
    const removedTitles: string[] = [];
    for (const existing of matching) {
      next = next.filter((p) => p.id !== existing.id);
      removedTitles.push(existing.title);
      removedSubjects.add(existing.title.toLowerCase());
      changes.push({
        id: `diff-${turnIndex}-${changes.length}`,
        turnIndex,
        speaker: message.speaker,
        timestamp: message.timestamp,
        category: "Features",
        kind: "removed",
        before: existing.title,
        beforeQuote: existing.quote,
        afterQuote: neg.quote,
        severity: "medium",
        summary: `Removed: ${existing.title} (${message.speaker})`,
      });
      if (existing.label === "confirmed" && existing.quote && existing.title.toLowerCase() === neg.title.toLowerCase()) {
        const origin = origins.get(`Features:${existing.title.toLowerCase()}`);
        const questionText = isOrdering
          ? "Online ordering/UPI was added then withdrawn — confirm it is out of scope?"
          : `${existing.title} was added then withdrawn — confirm it stays out of scope?`;
        contradictions.push({
          id: `con-${turnIndex}-${contradictions.length}`,
          category: `Features:${existing.title}`,
          severity: "medium",
          summary: `${existing.title} was confirmed earlier, now withdrawn ("${neg.quote}")`,
          firstTurnIndex: origin?.turnIndex ?? 0,
          firstSpeaker: origin?.speaker ?? "Earlier message",
          firstTimestamp: origin?.timestamp,
          firstQuote: existing.quote,
          secondTurnIndex: turnIndex,
          secondSpeaker: message.speaker,
          secondTimestamp: message.timestamp,
          secondQuote: neg.quote,
          quotes: [existing.quote, neg.quote],
          turns: [
            { speaker: origin?.speaker ?? "Earlier message", timestamp: origin?.timestamp, quote: existing.quote },
            { speaker: message.speaker, timestamp: message.timestamp, quote: neg.quote },
          ],
          questionText,
        });
      }
    }
    if (removedTitles.length > 0) {
      const excludedLabel = isOrdering && removedTitles.some((t) => t.toLowerCase() === "online payment")
        ? "Excluded: Online ordering / Online payment"
        : `Excluded: ${neg.title}`;
      if (!next.some((p) => p.category === "Scope" && p.title.toLowerCase() === excludedLabel.toLowerCase())) {
        next.push({
          id: `t${turnIndex}-exc-${neg.title.toLowerCase().replace(/\s+/g, "-")}`,
          category: "Scope",
          title: excludedLabel,
          label: "unclear",
          quote: neg.quote,
          reason: "Withdrawn in thread — confirm it stays out of scope.",
        });
      }
    }
  }

  // Handle negated/removed Pages across ALL Pages points (e.g. "Also drop the Blog page")
  for (const negPage of extractNegatedPages(message.text)) {
    const pageKey = negPage.page.toLowerCase();
    let foundPageQuote: string | undefined;
    let removedPage = false;

    next = next.filter((p) => {
      if (p.category !== "Pages" || p.label !== "confirmed") return true;
      if (!p.title.toLowerCase().includes(pageKey)) return true;
      removedPage = true;
      foundPageQuote = foundPageQuote ?? p.quote;
      const listMatch = p.title.replace(/^Pages\s*-\s*/i, "").split(/\s*,\s*/).filter(Boolean);
      const remaining = listMatch.filter((pg) => pg.toLowerCase() !== pageKey);
      if (remaining.length > 0) {
        p.title = `Pages - ${remaining.join(", ")}`;
        return true;
      }
      return false;
    });

    if (removedPage || removedSubjects.has(pageKey)) {
      if (removedPage) {
        const origin = origins.get("Pages");
        changes.push({
          id: `diff-${turnIndex}-${changes.length}`,
          turnIndex,
          speaker: message.speaker,
          timestamp: message.timestamp,
          category: "Pages",
          kind: "removed",
          before: negPage.page,
          beforeQuote: foundPageQuote,
          afterQuote: negPage.quote,
          severity: "medium",
          summary: `Removed: ${negPage.page} page (${message.speaker})`,
        });
        if (!contradictions.some((c) => c.category.toLowerCase().endsWith(`:${pageKey}`))) {
          contradictions.push({
            id: `con-${turnIndex}-${contradictions.length}`,
            category: `Pages:${negPage.page}`,
            severity: "medium",
            summary: `${negPage.page} page was added then dropped ("${negPage.quote}")`,
            firstTurnIndex: origin?.turnIndex ?? 0,
            firstSpeaker: origin?.speaker ?? "Earlier message",
            firstTimestamp: origin?.timestamp,
            firstQuote: foundPageQuote ?? negPage.page,
            secondTurnIndex: turnIndex,
            secondSpeaker: message.speaker,
            secondTimestamp: message.timestamp,
            secondQuote: negPage.quote,
            quotes: [foundPageQuote ?? negPage.page, negPage.quote],
            turns: [
              { speaker: origin?.speaker ?? "Earlier message", timestamp: origin?.timestamp, quote: foundPageQuote ?? negPage.page },
              { speaker: message.speaker, timestamp: message.timestamp, quote: negPage.quote },
            ],
            questionText: `${negPage.page} page was dropped — confirm it stays out?`,
          });
        }
      }
      // List ONCE under Excluded / Out-of-Scope (never both Included and Excluded)
      const excludedTitle = `Excluded: ${negPage.page} page`;
      next = next.filter(
        (p) => !(p.category === "Scope" && p.title.toLowerCase() === `excluded: ${pageKey}`),
      );
      if (!next.some((p) => p.category === "Scope" && p.title.toLowerCase() === excludedTitle.toLowerCase())) {
        next.push({
          id: `t${turnIndex}-exc-page-${pageKey}`,
          category: "Scope",
          title: excludedTitle,
          label: "unclear",
          quote: negPage.quote,
          reason: "Dropped in thread — confirm it stays out of scope.",
        });
      }
    }
  }

  // Avoid double-counting Scope "Excluded / deferred (...)" in points when already handled as Removed diff
  const turnNonMissing = turnPoints.filter(
    (p) => p.label !== "missing" && p.quote && !(p.category === "Scope" && p.title.startsWith("Excluded / deferred")),
  );

  for (const incoming of turnNonMissing) {
    // Handle Features/Pages individually by title so multiple features accumulate rather than overwrite
    if (incoming.category === "Features" || incoming.category === "Pages") {
      const existingSame = next.find((p) => pointKey(p) === pointKey(incoming));
      if (!existingSame) {
        // Remove placeholder missing feature/page if any
        const missingIdx = next.findIndex((p) => p.category === incoming.category && p.label === "missing");
        if (missingIdx >= 0) next.splice(missingIdx, 1);

        next.push({ ...incoming, id: `t${turnIndex}-${incoming.id}` });
        origins.set(
          incoming.category === "Features" ? `Features:${incoming.title.toLowerCase()}` : incoming.category,
          { speaker: message.speaker, timestamp: message.timestamp, turnIndex },
        );
        if (turnIndex > 0) {
          changes.push({
            id: `diff-${turnIndex}-${changes.length}`,
            turnIndex,
            speaker: message.speaker,
            timestamp: message.timestamp,
            category: incoming.category,
            kind: "added",
            after: incoming.title,
            afterQuote: incoming.quote ?? "",
            severity: incoming.label === "confirmed" ? "medium" : "low",
            summary: `Added ${incoming.title} (${message.speaker})`,
          });
        }
      }
      continue;
    }

    // Single-slot categories: Budget, Deadline, Deliverable, Content, Revisions, Technical, Approval, Definition of done, Style, Location, Platform, Files, Usage
    const existingIdx = next.findIndex((p) => p.category === incoming.category);
    if (existingIdx < 0) {
      next.push({ ...incoming, id: `t${turnIndex}-${incoming.id}` });
      continue;
    }

    const prev = next[existingIdx];
    if (prev.label === "missing") {
      next[existingIdx] = { ...incoming, id: prev.id };
      if (turnIndex > 0) {
        changes.push({
          id: `diff-${turnIndex}-${changes.length}`,
          turnIndex,
          speaker: message.speaker,
          timestamp: message.timestamp,
          category: incoming.category,
          kind: "added",
          after: normalizeValue(incoming),
          afterQuote: incoming.quote ?? "",
          severity: "low",
          summary: `Set ${incoming.category}: ${normalizeValue(incoming)} (${message.speaker})`,
        });
      }
      continue;
    }

    // Both prev and incoming have quotes -> check if value actually changed
    const prevVal = normalizeValue(prev);
    const nextVal = normalizeValue(incoming);
    const prevQuote = prev.quote ?? prevVal;
    const nextQuote = incoming.quote ?? nextVal;

    if (prevQuote.toLowerCase() === nextQuote.toLowerCase() && prev.label === incoming.label) {
      continue;
    }

    if (incoming.category === "Budget") {
      const prevNum = extractBudgetNumber(prev);
      const nextNum = extractBudgetNumber(incoming);
      if (prevNum !== null && nextNum !== null && prevNum !== nextNum) {
        const dropped = nextNum < prevNum;
        changes.push({
          id: `diff-${turnIndex}-${changes.length}`,
          turnIndex,
          speaker: message.speaker,
          timestamp: message.timestamp,
          category: "Budget",
          kind: "changed",
          before: `₹${prevNum.toLocaleString("en-IN")}`,
          after: `₹${nextNum.toLocaleString("en-IN")}`,
          beforeQuote: prevQuote,
          afterQuote: nextQuote,
          severity: dropped ? "high" : "medium",
          summary: `Budget changed: ₹${prevNum.toLocaleString("en-IN")} → ₹${nextNum.toLocaleString("en-IN")}`,
        });
        const origin = origins.get("Budget");
        contradictions.push({
          id: `con-${turnIndex}-${contradictions.length}`,
          category: "Budget",
          severity: dropped ? "high" : "medium",
          summary: dropped
            ? `Budget cut from ₹${prevNum.toLocaleString("en-IN")} to ₹${nextNum.toLocaleString("en-IN")}`
            : `Budget revised from ₹${prevNum.toLocaleString("en-IN")} to ₹${nextNum.toLocaleString("en-IN")}`,
          firstTurnIndex: origin?.turnIndex ?? 0,
          firstSpeaker: origin?.speaker ?? "Earlier message",
          firstTimestamp: origin?.timestamp,
          firstQuote: prevQuote,
          secondTurnIndex: turnIndex,
          secondSpeaker: message.speaker,
          secondTimestamp: message.timestamp,
          secondQuote: nextQuote,
          quotes: [prevQuote, nextQuote],
          turns: [
            { speaker: origin?.speaker ?? "Earlier message", timestamp: origin?.timestamp, quote: prevQuote },
            { speaker: message.speaker, timestamp: message.timestamp, quote: nextQuote },
          ],
          questionText: `Confirm final budget: ₹${prevNum.toLocaleString("en-IN")} or ₹${nextNum.toLocaleString("en-IN")}?`,
        });
        origins.set("Budget", { speaker: message.speaker, timestamp: message.timestamp, turnIndex });
        next[existingIdx] = { ...incoming, id: prev.id };
        continue;
      }

      if (prev.label === "confirmed" && incoming.label === "unclear") {
        contradictions.push({
          id: `con-${turnIndex}-${contradictions.length}`,
          category: "Budget",
          severity: "high",
          summary: `Confirmed budget ("${prevQuote}") conflicts with vague pricing ("${nextQuote}")`,
          firstTurnIndex: 0,
          firstSpeaker: "Earlier message",
          firstQuote: prevQuote,
          secondTurnIndex: turnIndex,
          secondSpeaker: message.speaker,
          secondQuote: nextQuote,
        });
      }
    }

    if (incoming.category === "Deadline" && prevQuote.toLowerCase() !== nextQuote.toLowerCase()) {
      const isClarification =
        prev.label === "unclear" &&
        incoming.label === "confirmed" &&
        /\b(quickly|soon|asap|fast|urgent)\b/i.test(prevQuote);
      changes.push({
        id: `diff-${turnIndex}-${changes.length}`,
        turnIndex,
        speaker: message.speaker,
        timestamp: message.timestamp,
        category: "Deadline",
        kind: "changed",
        before: prevQuote,
        after: nextQuote,
        beforeQuote: prevQuote,
        afterQuote: nextQuote,
        severity: isClarification ? "low" : "high",
        summary: isClarification
          ? `Deadline clarified: "${prevQuote}" → "${nextQuote}"`
          : `Deadline changed: "${prevQuote}" → "${nextQuote}"`,
      });
      if (!isClarification) {
        const origin = origins.get("Deadline");
        contradictions.push({
          id: `con-${turnIndex}-${contradictions.length}`,
          category: "Deadline",
          severity: "high",
          summary: `Deadline conflict: "${prevQuote}" vs "${nextQuote}"`,
          firstTurnIndex: origin?.turnIndex ?? 0,
          firstSpeaker: origin?.speaker ?? "Earlier message",
          firstTimestamp: origin?.timestamp,
          firstQuote: prevQuote,
          secondTurnIndex: turnIndex,
          secondSpeaker: message.speaker,
          secondTimestamp: message.timestamp,
          secondQuote: nextQuote,
          quotes: [prevQuote, nextQuote],
          turns: [
            { speaker: origin?.speaker ?? "Earlier message", timestamp: origin?.timestamp, quote: prevQuote },
            { speaker: message.speaker, timestamp: message.timestamp, quote: nextQuote },
          ],
          questionText: `Confirm deadline: ${formatOrList([prevQuote, nextQuote])}?`,
        });
      }
      origins.set("Deadline", { speaker: message.speaker, timestamp: message.timestamp, turnIndex });
      next[existingIdx] = { ...incoming, id: prev.id };
      continue;
    }

    if (incoming.category === "Deliverable" && prevVal.toLowerCase() !== nextVal.toLowerCase()) {
      changes.push({
        id: `diff-${turnIndex}-${changes.length}`,
        turnIndex,
        speaker: message.speaker,
        timestamp: message.timestamp,
        category: "Deliverable",
        kind: "changed",
        before: prevVal,
        after: nextVal,
        beforeQuote: prevQuote,
        afterQuote: nextQuote,
        severity: "high",
        summary: `Deliverable changed: ${prevVal} → ${nextVal}`,
      });
      contradictions.push({
        id: `con-${turnIndex}-${contradictions.length}`,
        category: "Deliverable",
        severity: "high",
        summary: `Deliverable conflict: ${prevVal} vs ${nextVal}`,
        firstTurnIndex: 0,
        firstSpeaker: "Earlier message",
        firstQuote: prevQuote,
        secondTurnIndex: turnIndex,
        secondSpeaker: message.speaker,
        secondQuote: nextQuote,
      });
      next[existingIdx] = { ...incoming, id: prev.id };
      continue;
    }

    if (prevVal.toLowerCase() !== nextVal.toLowerCase()) {
      changes.push({
        id: `diff-${turnIndex}-${changes.length}`,
        turnIndex,
        speaker: message.speaker,
        timestamp: message.timestamp,
        category: incoming.category,
        kind: "changed",
        before: prevQuote,
        after: nextQuote,
        beforeQuote: prevQuote,
        afterQuote: nextQuote,
        severity: "medium",
        summary: `${incoming.category} updated: "${prevQuote}" → "${nextQuote}"`,
      });
      next[existingIdx] = { ...incoming, id: prev.id };
    }
  }

  return { merged: sortPoints(next), changes, contradictions };
}

export function analyseThread(rawText: string): ThreadAnalysis {
  const messages = parseThread(rawText);
  const isThread = messages.length >= 2;

  if (!isThread) {
    const single = analyse(rawText);
    const msg = messages[0] ?? { index: 0, speaker: "Client", role: "client" as const, text: rawText };
    const readiness = calculateReadiness(single.points);
    const risk = scopeRisk(single.points);
    return {
      isThread: false,
      messages: [msg],
      versions: [
        {
          version: 1,
          message: msg,
          readiness,
          risk,
          points: single.points,
          changes: [],
        },
      ],
      diffs: [],
      contradictions: [],
      finalPoints: single.points,
    };
  }

  const versions: ThreadVersion[] = [];
  const allDiffs: ThreadDiff[] = [];
  const allContradictions: ThreadContradiction[] = [];
  const origins = new Map<string, { speaker: string; timestamp?: string; turnIndex: number }>();
  let cumulative: ReviewPoint[] = [];

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    const turnAnalysis = analyse(msg.text);

    if (i === 0) {
      cumulative = turnAnalysis.points;
      for (const p of cumulative) {
        if (p.label !== "missing") {
          origins.set(p.category === "Features" ? `Features:${p.title.toLowerCase()}` : p.category, {
            speaker: msg.speaker,
            timestamp: msg.timestamp,
            turnIndex: 0,
          });
        }
      }
      versions.push({
        version: 1,
        message: msg,
        readiness: calculateReadiness(cumulative),
        risk: scopeRisk(cumulative),
        points: cumulative,
        changes: [],
      });
      continue;
    }

    const { merged, changes, contradictions } = mergeCumulativePoints(cumulative, turnAnalysis.points, i, msg, origins);
    cumulative = enforceCitations(merged, rawText);

    // Flag scope-creep squeeze: new features added after or alongside a budget cut
    const hasBudgetCut = allDiffs.some((d) => d.category === "Budget" && d.severity === "high") ||
      changes.some((d) => d.category === "Budget" && d.severity === "high");
    const addedFeatures = changes.filter((d) => d.category === "Features" && d.kind === "added");
    if (hasBudgetCut && addedFeatures.length > 0) {
      const budgetDiff = [...allDiffs, ...changes].find((d) => d.category === "Budget" && d.severity === "high");
      contradictions.push({
        id: `con-squeeze-${i}`,
        category: "Scope vs Budget",
        severity: "high",
        summary: `Scope creep: ${addedFeatures.map((f) => f.after).join(", ")} added despite reduced budget`,
        firstTurnIndex: budgetDiff?.turnIndex ?? 0,
        firstSpeaker: budgetDiff?.speaker ?? "Client",
        firstQuote: budgetDiff?.afterQuote ?? "",
        secondTurnIndex: i,
        secondSpeaker: msg.speaker,
        secondQuote: addedFeatures[0].afterQuote,
      });
    }

    allDiffs.push(...changes);
    for (const con of contradictions) {
      const existingCon = allContradictions.find((c) => c.category === con.category);
      if (existingCon) {
        const chain = existingCon.quotes ?? [existingCon.firstQuote, existingCon.secondQuote];
        if (!chain.includes(con.secondQuote)) chain.push(con.secondQuote);
        existingCon.quotes = chain;
        const turns = existingCon.turns ?? [
          { speaker: existingCon.firstSpeaker, timestamp: existingCon.firstTimestamp, quote: existingCon.firstQuote },
          { speaker: existingCon.secondSpeaker, timestamp: existingCon.secondTimestamp, quote: existingCon.secondQuote },
        ];
        if (!turns.some((t) => t.quote === con.secondQuote && t.speaker === con.secondSpeaker)) {
          turns.push({ speaker: con.secondSpeaker, timestamp: con.secondTimestamp, quote: con.secondQuote });
        }
        existingCon.turns = turns;
        existingCon.secondQuote = con.secondQuote;
        existingCon.secondSpeaker = con.secondSpeaker;
        existingCon.secondTimestamp = con.secondTimestamp;
        existingCon.secondTurnIndex = con.secondTurnIndex;
        if (con.severity === "high") existingCon.severity = "high";
        existingCon.summary = `${con.category} conflict chain: ${chain.map((q) => `"${q}"`).join(" → ")}`;
        if (con.category === "Deadline") {
          existingCon.questionText = `Confirm deadline: ${formatOrList(chain)}?`;
        } else if (con.category === "Budget") {
          existingCon.questionText = `Confirm final budget: ${formatOrList(chain)}?`;
        }
      } else {
        allContradictions.push(con);
      }
    }
    const highCount = allContradictions.filter((c) => c.severity === "high").length;
    versions.push({
      version: i + 1,
      message: msg,
      readiness: calculateReadiness(cumulative, highCount),
      risk: scopeRisk(cumulative, highCount),
      points: cumulative,
      changes,
    });
  }

  return {
    isThread: true,
    messages,
    versions,
    diffs: allDiffs,
    contradictions: allContradictions,
    finalPoints: cumulative,
  };
}

export function formatThreadDiff(thread: ThreadAnalysis): string {
  if (!thread.isThread) return "";
  const lines: string[] = [];
  lines.push(`THREAD TIMELINE (${thread.versions.length} messages)`);
  for (const v of thread.versions) {
    const time = v.message.timestamp ? ` (${v.message.timestamp})` : "";
    lines.push(`v${v.version} · ${v.message.speaker}${time} — Score ${v.readiness.score}/100 (${v.risk.level} risk)`);
    for (const c of v.changes) {
      lines.push(`  - [${c.severity.toUpperCase()}] ${c.summary} [quote: "${c.afterQuote}"]`);
    }
  }
  if (thread.contradictions.length > 0) {
    lines.push("");
    lines.push(`CONTRADICTIONS DETECTED (${thread.contradictions.length})`);
    for (const con of thread.contradictions) {
      lines.push(`- [${con.severity.toUpperCase()}] ${con.category}: ${con.summary}`);
      lines.push(`  1) "${con.firstQuote}"`);
      lines.push(`  2) "${con.secondQuote}"`);
    }
  }
  return lines.join("\n");
}
