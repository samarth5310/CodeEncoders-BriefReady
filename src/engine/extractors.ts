import type { Label } from "../types";
import { maskRanges } from "./normalize";

export interface RawPoint {
  category: string;
  title: string;
  label: Label;
  quote?: string;
  reason?: string;
}

export type ServiceKind = "web" | "app" | "design" | "social" | "content" | "video" | "generic";

interface Span {
  index: number;
  length: number;
  quote: string;
}

function spans(original: string, lower: string, re: RegExp): Span[] {
  const flags = re.flags.includes("g") ? re.flags : `${re.flags}g`;
  const rx = new RegExp(re.source, flags);
  const found: Span[] = [];
  let match: RegExpExecArray | null;
  while ((match = rx.exec(lower)) !== null) {
    found.push({
      index: match.index,
      length: match[0].length,
      quote: original.slice(match.index, match.index + match[0].length),
    });
    if (match[0].length === 0) rx.lastIndex += 1;
  }
  return found;
}

function firstSpan(original: string, lower: string, res: RegExp[]): Span | undefined {
  for (const re of res) {
    const found = spans(original, lower, re);
    if (found.length > 0) return found[0];
  }
  return undefined;
}

function titleCase(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

const DELIVERABLES: Array<{ re: RegExp; title: string; kind: ServiceKind }> = [
  { re: /\b(online store|e-?commerce (?:store|website)|webshop|web shop)\b/i, title: "E-commerce store", kind: "web" },
  { re: /\bweb ?app\b/i, title: "Web app", kind: "app" },
  { re: /\b(mobile app|ios app|android app)\b/i, title: "Mobile app", kind: "app" },
  { re: /\blanding page\b/i, title: "Landing page", kind: "web" },
  { re: /\b(website|web site)\b/i, title: "Website", kind: "web" },
  { re: /\bportfolio\b/i, title: "Portfolio", kind: "web" },
  { re: /\bdashboard\b/i, title: "Dashboard", kind: "web" },
  { re: /\blogo\b/i, title: "Logo", kind: "design" },
  { re: /\bposter\b/i, title: "Poster", kind: "design" },
  { re: /\b(social media(?: posts?)?|instagram(?: posts?| reels?)?|reels?)\b/i, title: "Social media content", kind: "social" },
  { re: /\bvideo\b/i, title: "Video", kind: "video" },
  { re: /\b(blog articles?|articles?)\b/i, title: "Blog articles", kind: "content" },
  { re: /\bapp\b/i, title: "App", kind: "app" },
];

const PAGE_NAMES = [
  "home",
  "about",
  "services",
  "service",
  "contact",
  "blog",
  "gallery",
  "pricing",
  "faq",
  "booking",
  "portfolio",
  "shop",
  "menu",
  "reviews",
  "testimonials",
  "team",
  "careers",
  "checkout",
  "cart",
  "account",
  "events",
  "products",
  "news",
];

const FEATURES: Array<{ re: RegExp; title: string }> = [
  { re: /\b(contact|enquiry|inquiry|contact us)\s+(us\s+)?forms?\b/i, title: "Contact form" },
  { re: /\b(booking (?:system|form|feature)|bookings?|reservations?)\b/i, title: "Booking" },
  { re: /\b(online payments?|payment gateways?|payments?|checkout|accept cards?)\b/i, title: "Online payment" },
  { re: /\b(log ?in|login|sign ?up|user accounts?|register(?:ation)?)\b/i, title: "Login / signup" },
  { re: /\b(?:photo\s*gallery|image\s*gallery|gallery)\b/i, title: "Gallery" },
  { re: /\b(?:digital\s+menu|online\s+menu|menu\s+(?:display|section)|menu)\b/i, title: "Menu" },
  { re: /\bblog\b/i, title: "Blog" },
  { re: /\bsearch\b/i, title: "Search" },
  { re: /\bwhatsapp\s+(?:order(?:ing)?\s+)?(?:button|chat|integration|order(?:ing)?|link)\b/i, title: "WhatsApp order button" },
  { re: /\b(live chat|chat)\b/i, title: "Chat" },
  { re: /\b(google\s+maps?(?:\s+location)?|location\s+map|map)\b/i, title: "Google Maps location" },
  { re: /\b(newsletter|mailing list)\b/i, title: "Newsletter" },
  { re: /\b(admin (?:panel|dashboard)|cms)\b/i, title: "Admin panel" },
  { re: /\b(file )?uploads?\b/i, title: "File upload" },
  { re: /\b(?:(?:order|live)\s+)?tracking\b/i, title: "Tracking" },
  { re: /\b(?:online\s+order(?:ing)?|food\s+order(?:ing)?|order\s+online|ordering)\b/i, title: "Online ordering" },
  { re: /\b(?:home\s+delivery|food\s+delivery|delivery)\b/i, title: "Delivery" },
  { re: /\b(?:takeaway|take-away|take\s+away|pickup)\b/i, title: "Takeaway" },
];

const MONTHS =
  "january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec";

const DATE_PATTERNS: RegExp[] = [
  new RegExp(`\\b\\d{1,2}(?:st|nd|rd|th)?\\s+(?:of\\s+)?(?:${MONTHS})\\b`, "i"),
  new RegExp(`\\b(?:${MONTHS})\\s+\\d{1,2}(?:st|nd|rd|th)?\\b`, "i"),
  /\b\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?\b/,
  /\b(?:(?:by|before|until|on|this|next)\s+)?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i,
  /\b(?:by|before|until)\s+(?:this\s+|next\s+)?(?:weekend|end of (?:the )?(?:week|month))\b/i,
  /\b\d+\s+(?:days?|weeks?|months?)\s+(?:from now|from today)\b/i,
];

const RELATIVE_DATE_PATTERNS: RegExp[] = [
  /\b(?:by\s+)?tomorrow\b/i,
  /\b(?:by\s+)?next\s+(?:week|month)\b/i,
  /\b(?:in|within)\s+(?:a|\d+)\s+(?:days?|weeks?|months?)\b/i,
];

const BUDGET_AMOUNT = String.raw`\d[\d,]*(?:\.\d+)?(?:\s?(?:k|lakh|lac|crore|thousand))?`;
const BUDGET_CURRENCY = String.raw`(?:\u20b9|rs\.?|inr|\$|usd|rupees?|dollars?)`;

const BUDGET_PATTERNS: RegExp[] = [
  new RegExp(
    `\\bbudget\\s+(?:is\\s+)?(?:(?:around|about|approx\\.?|approximately)\\s+)?(?:${BUDGET_CURRENCY}\\s*)?${BUDGET_AMOUNT}(?:\\s?${BUDGET_CURRENCY})?(?:\\s?(?:-|to)\\s?(?:${BUDGET_CURRENCY}\\s*)?${BUDGET_AMOUNT}(?:\\s?${BUDGET_CURRENCY})?)?`,
    "i",
  ),
  new RegExp(
    `(?:(?:around|about|approx\\.?|approximately)\\s+)?${BUDGET_CURRENCY}\\s*${BUDGET_AMOUNT}(?:\\s?(?:-|to)\\s?(?:${BUDGET_CURRENCY}\\s*)?${BUDGET_AMOUNT})?`,
    "i",
  ),
  new RegExp(`\\b${BUDGET_AMOUNT}\\s*${BUDGET_CURRENCY}\\b`, "i"),
  /\b\d{3,}\s?(?:-|to)\s?\d{3,}\b/i,
];

const PROVIDE_PATTERNS: RegExp[] = [
  /\b(?:i|we)(?:'ll| will| shall| am going to| are going to)?\s+(?:be\s+)?(?:provide|supply|send|share|give|write|arrange)\b[^.;\n]*/i,
  /\b(?:i|we)\s+(?:have|already have|got)\s+(?:some\s+|my\s+|our\s+|the\s+)?(?:photos?|images?|pictures?|logo|content|text|copy)[^.;\n]*/i,
  /\b(?:photos?|images?|pictures?)\s+of\s+(?:my|our)\s+[a-z][a-z\s]{1,30}\b/i,
  /\b(?:photos?|images?|pictures?|content|text|copy)\s+(?:are\s+ready|ready|available|from\s+(?:my|our)\s+side)\b/i,
  /\b(?:content|text|copy|photos?|images?|logo|domain|hosting)\s+(?:from|on)\s+your\s+side\b/i,
  /\byou(?:'ll| will| should| need to)\s+(?:write|provide|create|supply|arrange)\b[^.;\n]*/i,
];

const TECHNICAL_HAVE =
  /\b(?:(?:i|we)\s+(?:already\s+)?(?:have|own|got|will\s+(?:provide|arrange)|provide)\b[^.;\n]*?\b(domain(?:\s+name)?\s+(?:and|&)\s+hosting|hosting\s+(?:and|&)\s+domain(?:\s+name)?)|\b(domain(?:\s+name)?\s+(?:and|&)\s+hosting|hosting\s+(?:and|&)\s+domain(?:\s+name)?)\s+(?:is\s+|are\s+)?(?:included|provided|ready|available|sorted))\b/i;
const LOCATION_PATTERN = /\bin\s+([A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,})?)\b/g;
const LOCATION_STOP = new Set([
  "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December",
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
  "Home", "About", "Services", "Contact", "Gallery", "Blog", "Shop", "Menu",
  "English", "Hindi", "Kannada", "Android", "App", "Website", "Web",
]);
const REVISION_NUMBER =
  /\b(\d+|one|two|three|four|five|six)\s+(?:rounds? of\s+)?(?:revisions?|changes|edits)\b/i;
const REVISION_MENTION = /\brevisions?\b/i;
const HANDOVER = /\b(handover|hand over|source files|final files|design files|all files)\b/i;
const APPROVAL =
  /\b(?:final\s+approval(?:\s+(?:by|from)\s+[^.;,\n]+)?|approved\s+by\s+[^.;,\n]+|approval\s+(?:by|from)\s+[^.;,\n]+|sign[\s-]?off(?:\s+(?:by|from)\s+[^.;,\n]+)?|[A-Z][a-z]+\s+will\s+approve|(?:i|we)(?:'ll|\s+will)\s+approve)\b/i;
const COMPARISON = /\b(?:like|similar to|same as)\s+([A-Z][A-Za-z0-9&.'-]*)/g;
const COMPARISON_STOP = new Set(["Home", "About", "This", "That", "A", "An", "The", "I", "We", "You"]);

export interface Extraction {
  points: RawPoint[];
  kind: ServiceKind;
}

function parseBudgetPart(raw: string): number | null {
  const cleaned = raw.replace(/,/g, "").trim();
  const numMatch = /\d+(?:\.\d+)?/.exec(cleaned);
  if (!numMatch) return null;
  let val = Number(numMatch[0]);
  if (!Number.isFinite(val)) return null;
  if (/\b(?:k|thousand)\b/i.test(cleaned) || /\d\s*k\b/i.test(cleaned)) val *= 1000;
  else if (/\b(?:lakh|lac)\b/i.test(cleaned)) val *= 100000;
  else if (/\bcrore\b/i.test(cleaned)) val *= 10000000;
  return Math.round(val);
}

export function formatNormalizedBudget(rawQuote: string): string {
  const isUsd = /(?:\$|usd|dollars?)/i.test(rawQuote);
  const symbol = isUsd ? "$" : "₹";
  const partRx = /\d[\d,]*(?:\.\d+)?(?:\s?(?:k|lakh|lac|crore|thousand))?/gi;
  const parts: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = partRx.exec(rawQuote)) !== null) {
    const val = parseBudgetPart(m[0]);
    if (val !== null) {
      parts.push(`${symbol}${val.toLocaleString(isUsd ? "en-US" : "en-IN")}`);
    }
  }
  if (parts.length === 0) return rawQuote.trim();
  const isApprox = /\b(?:around|about|approx\.?|approximately)\b/i.test(rawQuote);
  if (parts.length >= 2) return `${isApprox ? "around " : ""}${parts[0]} - ${parts[1]}${isApprox ? " (approx.)" : ""}`;
  return `${isApprox ? "around " : ""}${parts[0]}${isApprox ? " (approx.)" : ""}`;
}

function detectKind(titles: string[]): ServiceKind {
  for (const [index, entry] of DELIVERABLES.entries()) {
    if (titles.includes(entry.title)) return DELIVERABLES[index].kind;
  }
  return "generic";
}

const FUTURE_WISH_AFTER = /^\s*(?:later|maybe|eventually|in\s+(?:the\s+)?future|phase\s*2|next\s+phase|down\s+the\s+line)\b/i;
const FUTURE_WISH_BEFORE = /\b(?:maybe|might|possibly|later|eventually|future|phase\s*2|optional(?:ly)?)\b[^.;\n]{0,45}$/i;

function spansOverlap(a: [number, number], b: [number, number]): boolean {
  return a[0] < b[1] && b[0] < a[1];
}

function futureWishQuote(original: string, lower: string, span: Span): string | null {
  const afterSlice = lower.slice(span.index + span.length);
  const afterMatch = FUTURE_WISH_AFTER.exec(afterSlice);
  if (afterMatch) {
    return original.slice(span.index, span.index + span.length + afterMatch[0].length).trim();
  }
  const beforeSlice = lower.slice(Math.max(0, span.index - 45), span.index);
  const beforeMatch = FUTURE_WISH_BEFORE.exec(beforeSlice);
  if (beforeMatch) {
    const start = Math.max(0, span.index - 45) + beforeMatch.index;
    return original.slice(start, span.index + span.length).trim();
  }
  return null;
}

const NEGATED_BEFORE =
  /\b(?:no|not|without|skip|drop|remove|cancel|exclude|avoid|don'?t\s+(?:need|want|include)|do\s+not\s+(?:need|want|include)|leave\s+out|hold\s+off\s+on)\b[^.;,\n]{0,40}$/i;
const NEGATED_AFTER =
  /^\s*(?:is\s+|are\s+)?(?:not\s+needed|not\s+required|too\s+much\s+for\s+now|can\s+wait|dropped|skipped|removed|excluded)\b/i;

function negatedQuoteFor(original: string, lower: string, span: Span): string | null {
  const beforeStart = Math.max(0, span.index - 40);
  const beforeSlice = lower.slice(beforeStart, span.index);
  const beforeMatch = NEGATED_BEFORE.exec(beforeSlice);
  if (beforeMatch) {
    const start = beforeStart + beforeMatch.index;
    return original.slice(start, span.index + span.length).trim();
  }
  const afterSlice = lower.slice(span.index + span.length, span.index + span.length + 40);
  const afterMatch = NEGATED_AFTER.exec(afterSlice);
  if (afterMatch) {
    return original.slice(span.index, span.index + span.length + afterMatch[0].length).trim();
  }
  return null;
}

export function extractNegatedFeatures(original: string): Array<{ title: string; quote: string }> {
  const lower = original.toLowerCase();
  const negated: Array<{ title: string; quote: string }> = [];
  for (const feature of FEATURES) {
    const found = firstSpan(original, lower, [feature.re]);
    if (!found) continue;
    const negQuote = negatedQuoteFor(original, lower, found);
    if (negQuote) {
      negated.push({ title: feature.title, quote: negQuote });
    }
  }
  return negated;
}

export function extractNegatedPages(original: string): Array<{ page: string; quote: string }> {
  const lower = original.toLowerCase();
  const negated: Array<{ page: string; quote: string }> = [];
  for (const name of PAGE_NAMES) {
    const found = firstSpan(original, lower, [new RegExp(`\\b${name}\\b`, "i")]);
    if (!found) continue;
    const negQuote = negatedQuoteFor(original, lower, found);
    if (negQuote) {
      negated.push({ page: titleCase(name), quote: negQuote });
    }
  }
  return negated;
}

/** Deterministic extraction: every point carries a quote copied from the original, or nothing. */
export function extractPoints(original: string): Extraction {
  const lower = original.toLowerCase();
  const points: RawPoint[] = [];

  // 1. Deliverable (skip overlapping spans so "mobile app" does not also emit "app")
  const deliverableTitles: string[] = [];
  const usedDeliverableSpans: Array<[number, number]> = [];
  for (const entry of DELIVERABLES) {
    if (deliverableTitles.includes(entry.title)) continue;
    const found = firstSpan(original, lower, [entry.re]);
    if (!found) continue;
    const spanRange: [number, number] = [found.index, found.index + found.length];
    if (usedDeliverableSpans.some((seen) => spansOverlap(seen, spanRange))) continue;
    usedDeliverableSpans.push(spanRange);

    const negQuote = negatedQuoteFor(original, lower, found);
    if (negQuote) {
      points.push({
        category: "Scope",
        title: `Excluded / deferred (${entry.title})`,
        label: "unclear",
        quote: negQuote,
        reason: "Explicitly excluded or deferred by the client, not confirmed.",
      });
      continue;
    }
    const wishQuote = futureWishQuote(original, lower, found);
    if (wishQuote) {
      points.push({
        category: "Scope",
        title: `Future / optional deliverable (${entry.title})`,
        label: "unclear",
        quote: wishQuote,
        reason: "Mentioned as a future or optional item, not confirmed for this phase.",
      });
      continue;
    }
    if (deliverableTitles.length >= 2) continue;
    deliverableTitles.push(entry.title);
    points.push({
      category: "Deliverable",
      title: entry.title,
      label: "confirmed",
      quote: found.quote,
    });
  }

  const kind = detectKind(deliverableTitles);

  // 2. Pages / screens (named list, or a bare number)
  const masked: string[] = [];
  const nameSpans: Span[] = [];
  for (const name of PAGE_NAMES) {
    const found = spans(original, lower, new RegExp(`\\b${name}\\b`, "i"));
    if (found.length > 0 && !negatedQuoteFor(original, lower, found[0])) {
      nameSpans.push(found[0]);
    }
  }
  nameSpans.sort((a, b) => a.index - b.index);
  const uniqueNames: string[] = [];
  const uniqueSpans: Span[] = [];
  for (const span of nameSpans) {
    const word = lower.slice(span.index, span.index + span.length);
    if (uniqueNames.includes(word)) continue;
    uniqueNames.push(word);
    uniqueSpans.push(span);
  }

  const statedPages = firstSpan(original, lower, [/\b(\d+)[-\s]?pages?\b/i]);
  const namedList =
    uniqueSpans.length >= 3 || (uniqueSpans.length === 2 && /\bpages?\b/i.test(lower));

  if (namedList) {
    const first = uniqueSpans[0];
    const last = uniqueSpans[uniqueSpans.length - 1];
    const quote = original.slice(first.index, last.index + last.length);
    // Mask only the matched page names themselves so features mentioned between them (e.g. "online ordering") remain extractable.
    masked.push(
      maskRanges(
        lower,
        uniqueSpans.map((span) => [span.index, span.index + span.length]),
      ),
    );
    const stated = statedPages ? Number(/\(?(\d+)\)?/.exec(statedPages.quote)?.[1] ?? NaN) : NaN;
    const reason = Number.isFinite(stated)
      ? stated === uniqueSpans.length
        ? undefined
        : `The request states ${stated} pages but names ${uniqueSpans.length}.`
      : undefined;
    points.push({
      category: "Pages",
      title: `Pages - ${uniqueNames.map(titleCase).join(", ")}`,
      label: "confirmed",
      quote,
      reason,
    });
  } else if (statedPages) {
    points.push({
      category: "Pages",
      title: `Number of pages: ${/\d+/.exec(statedPages.quote)?.[0] ?? ""}`,
      label: "unclear",
      quote: statedPages.quote,
      reason: "The number of pages is stated, but not which pages - the page list is needed before quoting.",
    });
  }

  // 3. Features (never read page names as features; flag future/optional wishes as Unclear)
  const featureText = masked.length > 0 ? masked[0] : lower;
  for (const feature of FEATURES) {
    const found = firstSpan(original, featureText, [feature.re]);
    if (!found) continue;
    const negQuote = negatedQuoteFor(original, lower, found);
    if (negQuote) {
      points.push({
        category: "Scope",
        title: `Excluded / deferred (${feature.title})`,
        label: "unclear",
        quote: negQuote,
        reason: "Explicitly excluded or deferred by the client, not confirmed.",
      });
      continue;
    }
    const wishQuote = futureWishQuote(original, lower, found);
    if (wishQuote) {
      points.push({
        category: "Scope",
        title: `Future / optional feature (${feature.title})`,
        label: "unclear",
        quote: wishQuote,
        reason: "Mentioned as a future or optional feature, not confirmed for this phase.",
      });
      continue;
    }
    if (points.some((point) => point.category === "Features" && point.title === feature.title)) continue;
    points.push({
      category: "Features",
      title: feature.title,
      label: "confirmed",
      quote: found.quote,
    });
  }

  // 4. Dates / duration
  const date = firstSpan(original, lower, DATE_PATTERNS);
  if (date) {
    const before = lower.slice(Math.max(0, date.index - 6), date.index);
    const isBy = /\b(by|before|until)\s*$/.test(before);
    const hasMonth = new RegExp(`\\b(?:${MONTHS})\\b`, "i").test(date.quote);
    const hasYear = /\b20\d{2}\b/.test(date.quote);
    const yearNote = hasMonth && !hasYear ? " (year to be confirmed)" : "";
    points.push({
      category: "Deadline",
      title: `${isBy ? "Live by" : "Due"} ${date.quote}${yearNote}`,
      label: "confirmed",
      quote: date.quote,
    });
  } else {
    const relDate = firstSpan(original, lower, RELATIVE_DATE_PATTERNS);
    if (relDate) {
      points.push({
        category: "Deadline",
        title: "Delivery date",
        label: "unclear",
        quote: relDate.quote,
        reason: "relative date, no exact date",
      });
    }
  }

  // 5. Responsibilities (who provides what)
  const provided = firstSpan(original, lower, PROVIDE_PATTERNS);
  if (provided) {
    const quoteLower = provided.quote.toLowerCase();
    const assets: string[] = [];
    if (/text|copy|content|writ/.test(quoteLower)) assets.push("text");
    if (/photos?|images?|pictures?|pics?/.test(quoteLower)) assets.push("photos");
    if (/logo/.test(quoteLower)) assets.push("logo");
    if (/domain/.test(quoteLower)) assets.push("domain");
    if (/hosting|server/.test(quoteLower)) assets.push("hosting");
    const fromClient = !/^you\b/i.test(provided.quote.trim());
    points.push({
      category: "Content",
      title: `${fromClient ? "Client" : "Freelancer"} (${assets.length > 0 ? assets.join(", ") : "supplies the content"})`,
      label: "confirmed",
      quote: provided.quote,
      reason: "Who provides what is stated in the request.",
    });
  }

  // 6. Budget
  const budget = firstSpan(original, lower, BUDGET_PATTERNS);
  if (budget) {
    const quote = budget.quote.trim();
    points.push({
      category: "Budget",
      title: formatNormalizedBudget(quote),
      label: "confirmed",
      quote,
    });
  }

  // 7. Revisions and definition of done
  const revision = firstSpan(original, lower, [REVISION_NUMBER]);
  if (revision) {
    points.push({
      category: "Revisions",
      title: `Revisions: ${revision.quote}`,
      label: "confirmed",
      quote: revision.quote,
    });
  } else {
    const revisionMention = firstSpan(original, lower, [REVISION_MENTION]);
    if (revisionMention) {
      points.push({
        category: "Revisions",
        title: "Number of revision rounds",
        label: "unclear",
        quote: revisionMention.quote,
        reason: "Revisions are mentioned but no number is given - ask how many rounds are included.",
      });
    }
  }

  const handover = firstSpan(original, lower, [HANDOVER]);
  if (handover) {
    points.push({
      category: "Definition of done",
      title: `Handover: ${handover.quote}`,
      label: "confirmed",
      quote: handover.quote,
    });
  }
  const approval = firstSpan(original, lower, [APPROVAL]);
  if (approval) {
    const useDefinitionOfDone = kind !== "social" && kind !== "content" && !handover;
    points.push({
      category: useDefinitionOfDone ? "Definition of done" : "Approval",
      title: `Approval: ${approval.quote}`,
      label: "confirmed",
      quote: approval.quote,
      reason: "Who signs off is stated in the request.",
    });
  }

  // 8. Domain & hosting (Technical)
  const techMatch = TECHNICAL_HAVE.exec(original);
  const techQuote = techMatch?.[1] ?? techMatch?.[2];
  if (techQuote) {
    points.push({
      category: "Technical",
      title: "Domain & hosting",
      label: "confirmed",
      quote: techQuote,
    });
  }

  // 9. Location (e.g. "in Bagalkot")
  const locationRx = new RegExp(LOCATION_PATTERN.source, "g");
  let locMatch: RegExpExecArray | null;
  while ((locMatch = locationRx.exec(original)) !== null) {
    const place = locMatch[1];
    if (!place || LOCATION_STOP.has(place)) continue;
    if (points.some((point) => point.category === "Location" && point.quote === place)) continue;
    points.push({
      category: "Location",
      title: `Location: ${place}`,
      label: "confirmed",
      quote: place,
    });
  }

  // 10. "like WhatsApp" is a comparison, never a specification
  const comparisons: Span[] = [];
  const comparisonRx = new RegExp(COMPARISON.source, "g");
  let comparison: RegExpExecArray | null;
  while ((comparison = comparisonRx.exec(original)) !== null) {
    if (COMPARISON_STOP.has(comparison[1])) continue;
    comparisons.push({
      index: comparison.index,
      length: comparison[0].length,
      quote: original.slice(comparison.index, comparison.index + comparison[0].length),
    });
  }
  for (const span of comparisons) {
    const brand = span.quote.replace(/^(like|similar to|same as)\s+/i, "");
    points.push({
      category: "Scope",
      title: `A reference to ${brand} is not a specification`,
      label: "unclear",
      quote: span.quote,
      reason: `A comparison to ${brand} is not a specification. No feature is confirmed from it - ask which ${brand} features are needed and which can be left out.`,
    });
  }

  return { points, kind };
}
