export interface NormalizedText {
  original: string;
  lower: string;
  clauses: string[];
}

/**
 * The original string is never mutated: it is the only valid source of quotes.
 * `lower` is a same-length copy used for matching only.
 */
export function normalize(text: string): NormalizedText {
  return {
    original: text,
    lower: text.toLowerCase(),
    clauses: splitClauses(text),
  };
}

export function splitClauses(text: string): string[] {
  return text
    .split(/[.,;:!?\n\r]+|\s+and\s+/i)
    .map((clause) => clause.replace(/^[\s\-\u2013\u2014]+|[\s\-\u2013\u2014]+$/g, "").trim())
    .filter((clause) => clause.length > 1);
}

/** Copies the matched span out of the original text, keeping its original casing. */
export function quoteFrom(original: string, index: number, length: number): string {
  return original.slice(index, index + length);
}

/** Rule 2 of the product: a quote is only valid if it is an exact substring. */
export function isExactQuote(original: string, quote?: string): boolean {
  if (!quote) return false;
  return original.includes(quote);
}

/** Blanks spans (same length, spaces) so later extractors cannot re-read them. */
export function maskRanges(text: string, ranges: Array<[number, number]>): string {
  let out = text;
  for (const [start, end] of ranges) {
    if (end <= start) continue;
    out = out.slice(0, start) + " ".repeat(end - start) + out.slice(end);
  }
  return out;
}
