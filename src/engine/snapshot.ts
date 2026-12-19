import type { OutputLang } from "../i18n/brief";
import type { ReviewPoint } from "../types";
import { calculateReadiness, openQuestions, type ContradictionInput } from "./insights";
import { deriveClientTitle } from "./proposal";

export interface SnapshotStudioHeader {
  name?: string;
  tagline?: string;
  contact?: string;
  logoDataUrl?: string;
  logoOmittedForLength?: boolean;
}

export interface SnapshotProposalSummary {
  version: number;
  budgetText?: string;
  deadlineText?: string;
  studio?: SnapshotStudioHeader;
}

export interface SnapshotPayload {
  v: 1;
  generatedAt: string;
  language: OutputLang;
  title: string;
  readiness: { score: number; status: string; risk: string };
  confirmed: { category: string; label: string; quote: string }[];
  outOfScope: { category: string; label: string; status: "unclear" | "missing" }[];
  openQuestions: string[];
  trimmed?: boolean;
  proposalSummary?: SnapshotProposalSummary;
}

export type SnapshotDecodeResult =
  | { ok: true; payload: SnapshotPayload }
  | { ok: false; error: string; unsupportedVersion?: boolean };

export const SNAPSHOT_MAX_URL_LENGTH = 1800;
const TRIM_QUOTE_LIMIT = 120;

function trimQuote(quote: string, maxLen = TRIM_QUOTE_LIMIT): string {
  if (quote.length <= maxLen) return quote;
  return `${quote.slice(0, maxLen).trimEnd()}…`;
}

/**
 * Pure snapshot payload builder.
 * Includes ONLY the structured snapshot fields (never raw client message, history, or theme).
 */
export function buildSnapshotPayload(
  points: ReviewPoint[],
  language: OutputLang,
  proposalSummary?: SnapshotProposalSummary,
  options?: {
    generatedAt?: string;
    title?: string;
    trimQuotes?: boolean;
    contradictions?: ContradictionInput[];
  },
): SnapshotPayload {
  const highContradictions = options?.contradictions?.filter((c) => c.severity === "high").length ?? 0;
  const readiness = calculateReadiness(points, highContradictions);
  const shouldTrim = options?.trimQuotes === true;

  const confirmed = points
    .filter((p): p is ReviewPoint & { quote: string } => p.label === "confirmed" && Boolean(p.quote?.trim()))
    .map((p) => ({
      category: p.category,
      label: p.title,
      quote: shouldTrim ? trimQuote(p.quote) : p.quote,
    }));

  const outOfScope = points
    .filter((p): p is ReviewPoint & { label: "unclear" | "missing" } => p.label === "unclear" || p.label === "missing")
    .map((p) => ({
      category: p.category,
      label: p.title,
      status: p.label,
    }));

  const questions = openQuestions(points, language, options?.contradictions ?? [])
    .slice(0, 5)
    .map((q) => q.question);

  // Only include budgetText / deadlineText in proposalSummary if they are actually Confirmed
  let cleanSummary: SnapshotProposalSummary | undefined;
  if (proposalSummary) {
    const hasConfirmedBudget = points.some((p) => p.category === "Budget" && p.label === "confirmed" && p.quote);
    const hasConfirmedDeadline = points.some((p) => p.category === "Deadline" && p.label === "confirmed" && p.quote);
    cleanSummary = {
      version: Math.max(1, proposalSummary.version),
      budgetText: hasConfirmedBudget ? proposalSummary.budgetText : undefined,
      deadlineText: hasConfirmedDeadline ? proposalSummary.deadlineText : undefined,
      ...(proposalSummary.studio ? { studio: proposalSummary.studio } : {}),
    };
  }

  return {
    v: 1,
    generatedAt: options?.generatedAt ?? new Date().toISOString(),
    language,
    title: options?.title?.trim() || deriveClientTitle(points),
    readiness: {
      score: readiness.score,
      status: readiness.status,
      risk: readiness.risk,
    },
    confirmed,
    outOfScope,
    openQuestions: questions,
    ...(shouldTrim ? { trimmed: true } : {}),
    ...(cleanSummary ? { proposalSummary: cleanSummary } : {}),
  };
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(token: string): Uint8Array {
  if (!/^[A-Za-z0-9\-_]+$/.test(token)) {
    throw new Error("Invalid base64url characters");
  }
  const padded = token.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((token.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function gzipBytes(bytes: Uint8Array): Promise<Uint8Array> {
  const cs = new CompressionStream("gzip");
  const writer = cs.writable.getWriter();
  const readPromise = new Response(cs.readable).arrayBuffer();
  const writePromise = (async () => {
    await writer.write(bytes as unknown as BufferSource);
    await writer.close();
  })();
  const [buf] = await Promise.all([readPromise, writePromise]);
  return new Uint8Array(buf);
}

async function gunzipBytes(bytes: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream("gzip");
  const writer = ds.writable.getWriter();
  const readPromise = new Response(ds.readable).arrayBuffer();
  const writePromise = (async () => {
    await writer.write(bytes as unknown as BufferSource);
    await writer.close();
  })();
  const [buf] = await Promise.all([readPromise, writePromise]);
  return new Uint8Array(buf);
}

export async function encodeSnapshot(
  payload: SnapshotPayload,
  options?: { forcePlain?: boolean },
): Promise<string> {
  const json = JSON.stringify(payload);
  const utf8 = new TextEncoder().encode(json);

  if (!options?.forcePlain && typeof CompressionStream !== "undefined") {
    try {
      const compressed = await gzipBytes(utf8);
      return `g${bytesToBase64Url(compressed)}`;
    } catch {
      // Fallback to plain encoding if CompressionStream fails
    }
  }
  return `p${bytesToBase64Url(utf8)}`;
}

export function buildSnapshotUrl(origin: string, encodedToken: string): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  return `${cleanOrigin}/#s=${encodedToken}`;
}

export function extractSnapshotToken(hash: string): string | null {
  if (!hash) return null;
  const cleaned = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!cleaned.startsWith("s=")) return null;
  return cleaned.slice(2);
}

function isValidPayloadShape(obj: unknown): obj is SnapshotPayload {
  if (!obj || typeof obj !== "object") return false;
  const p = obj as Record<string, unknown>;
  if (typeof p.title !== "string" || typeof p.generatedAt !== "string") return false;
  if (p.language !== "en" && p.language !== "hi" && p.language !== "kn") return false;
  if (!p.readiness || typeof p.readiness !== "object") return false;
  const r = p.readiness as Record<string, unknown>;
  if (typeof r.score !== "number" || typeof r.status !== "string" || typeof r.risk !== "string") return false;
  if (!Array.isArray(p.confirmed) || !Array.isArray(p.outOfScope) || !Array.isArray(p.openQuestions)) return false;
  return true;
}

export async function decodeSnapshot(hashOrToken: string): Promise<SnapshotDecodeResult> {
  try {
    const raw = hashOrToken.startsWith("#") || hashOrToken.startsWith("s=")
      ? extractSnapshotToken(hashOrToken)
      : hashOrToken;

    if (!raw || raw.length < 2) {
      return {
        ok: false,
        error: "This link looks incomplete or damaged. Ask the sender to copy it again, or open BriefReady to create your own brief.",
      };
    }

    const marker = raw[0];
    const encoded = raw.slice(1);
    if (marker !== "g" && marker !== "p") {
      return {
        ok: false,
        error: "This link looks incomplete or damaged. Ask the sender to copy it again, or open BriefReady to create your own brief.",
      };
    }

    const bytes = base64UrlToBytes(encoded);
    let plainBytes: Uint8Array;
    if (marker === "g") {
      if (typeof DecompressionStream === "undefined") {
        return {
          ok: false,
          error: "This browser cannot decompress this link. Ask the sender for the Proposal PDF instead.",
        };
      }
      plainBytes = await gunzipBytes(bytes);
    } else {
      plainBytes = bytes;
    }

    const json = new TextDecoder().decode(plainBytes);
    const parsed: unknown = JSON.parse(json);

    if (parsed && typeof parsed === "object" && (parsed as Record<string, unknown>).v !== 1) {
      return {
        ok: false,
        unsupportedVersion: true,
        error: "This link may be from a newer or unsupported version of BriefReady. Ask the sender for the Proposal PDF or open BriefReady to create your own brief.",
      };
    }

    if (!isValidPayloadShape(parsed)) {
      return {
        ok: false,
        error: "This link looks incomplete or damaged. Ask the sender to copy it again, or open BriefReady to create your own brief.",
      };
    }

    return { ok: true, payload: parsed };
  } catch {
    return {
      ok: false,
      error: "This link looks incomplete or damaged. Ask the sender to copy it again, or open BriefReady to create your own brief.",
    };
  }
}
