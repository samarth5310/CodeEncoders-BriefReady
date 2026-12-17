import type { Label } from "../types";
import { quoteFrom } from "./normalize";

export interface VagueGroup {
  category: string;
  title: string;
  reason: string;
  terms: string[];
}

/** Terms that can never support a Confirmed label - flag on sight and quote the word. */
export const VAGUE_GROUPS: VagueGroup[] = [
  {
    category: "Style",
    title: "Visual style",
    reason: "No reference, style or example is given - ask for 1-2 examples they like.",
    terms: [
      "modern and premium looking",
      "modern and premium",
      "premium looking",
      "modern",
      "professional",
      "attractive",
      "premium",
      "sleek",
      "stylish",
      "elegant",
      "beautiful",
      "classy",
      "high-end",
      "nice looking",
    ],
  },
  {
    category: "Scope",
    title: "Scope",
    reason: "What is in and what is out is not stated - a vague word does not define the scope.",
    terms: ["simple", "easy", "basic", "minimal"],
  },
  {
    category: "Deadline",
    title: "Delivery date",
    reason: "No date or number of days is given - a date is needed to plan and quote.",
    terms: ["quickly", "asap", "as soon as possible", "urgent", "soon", "fast"],
  },
  {
    category: "Quality",
    title: "Quality standard",
    reason: "No test or standard is named - what will be checked, and on which devices?",
    terms: ["user-friendly", "user friendly", "good quality", "high quality", "responsive-ready", "good looking"],
  },
  {
    category: "Budget",
    title: "Budget",
    reason: "No amount or range is given.",
    terms: ["low budget", "cheap", "best price", "affordable", "budget-friendly", "low cost"],
  },
  {
    category: "Scope",
    title: "Open list",
    reason: "An open list - the full list is needed before quoting.",
    terms: ["etc", "and more", "similar", "like that", "and so on", "whatever"],
  },
];

export interface VagueHit {
  group: VagueGroup;
  quote: string;
  allQuotes: string[];
}

function escapeTerm(term: string): string {
  return term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function scanVagueTerms(original: string): VagueHit[] {
  const lower = original.toLowerCase();
  const hits: VagueHit[] = [];

  for (const group of VAGUE_GROUPS) {
    const terms = [...group.terms].sort((a, b) => b.length - a.length).map(escapeTerm);
    const rx = new RegExp(`\\b(?:${terms.join("|")})\\b`, "gi");
    const found: string[] = [];
    let match: RegExpExecArray | null;
    while ((match = rx.exec(lower)) !== null) {
      const quote = quoteFrom(original, match.index, match[0].length);
      if (!found.some((item) => item.toLowerCase() === quote.toLowerCase())) found.push(quote);
      if (match[0].length === 0) rx.lastIndex += 1;
    }
    if (found.length > 0) {
      hits.push({ group, quote: found[0], allQuotes: found });
    }
  }

  return hits;
}

export function vagueReason(hit: VagueHit): string {
  if (hit.allQuotes.length <= 1) return hit.group.reason;
  const others = hit.allQuotes.slice(1).map((quote) => `"${quote}"`).join(", ");
  return `${hit.group.reason} Also flagged: ${others}.`;
}

export function vagueLabel(): Label {
  return "unclear";
}
