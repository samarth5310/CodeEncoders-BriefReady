import type { ServiceKind } from "./extractors";

export interface Decision {
  category: string;
  title: string;
  reason: string;
  kinds: ServiceKind[];
}

const ALL: ServiceKind[] = ["web", "app", "design", "social", "content", "video", "generic"];

/** The 8 standard decisions, plus the extra ones that only apply to a given deliverable type. */
export const DECISIONS: Decision[] = [
  {
    category: "Pages",
    title: "Number and list of pages",
    reason: "Not mentioned in the request - which pages are needed, and how many?",
    kinds: ["web"],
  },
  {
    category: "Features",
    title: "Features and functionality",
    reason: "Not mentioned in the request - which features are in, and which are out?",
    kinds: ["web", "app", "generic"],
  },
  {
    category: "Platform",
    title: "Platform - iOS, Android or web",
    reason: "Not mentioned in the request - the platform decides the build.",
    kinds: ["app"],
  },
  {
    category: "Content",
    title: "Who provides text and images",
    reason: "Not mentioned in the request.",
    kinds: ["web", "app", "content", "generic"],
  },
  {
    category: "Topics",
    title: "What the posts should cover",
    reason: "Not mentioned in the request - topics and posting frequency are needed.",
    kinds: ["social", "content"],
  },
  {
    category: "Footage",
    title: "Who films and provides the footage",
    reason: "Not mentioned in the request - filming and editing ownership is undecided.",
    kinds: ["social", "video"],
  },
  {
    category: "Duration",
    title: "How long the work continues",
    reason: "Not mentioned in the request - a start and an end date are needed.",
    kinds: ["social"],
  },
  {
    category: "Deadline",
    title: "A real delivery date",
    reason: "Not mentioned in the request - a date is needed to plan and quote.",
    kinds: ALL,
  },
  {
    category: "Budget",
    title: "Budget or price basis",
    reason: "Not mentioned in the request - no amount or range is given.",
    kinds: ALL,
  },
  {
    category: "Revisions",
    title: "Number of revision rounds",
    reason: "Not mentioned in the request - how many rounds are included is undecided.",
    kinds: ALL,
  },
  {
    category: "Approval",
    title: "Who approves each piece of work",
    reason: "Not mentioned in the request - approval before publishing is undecided.",
    kinds: ["social", "content"],
  },
  {
    category: "Definition of done",
    title: "Approval and what handover includes",
    reason: "Not mentioned in the request - what counts as finished, and what is handed over?",
    kinds: ALL,
  },
  {
    category: "Technical",
    title: "Domain, hosting and brand files",
    reason: "Not mentioned in the request.",
    kinds: ["web", "app", "generic"],
  },
  {
    category: "Files",
    title: "Deliverable file formats",
    reason: "Not mentioned in the request - which formats, and print-ready files?",
    kinds: ["design", "video"],
  },
  {
    category: "Usage",
    title: "Where the work will be used",
    reason: "Not mentioned in the request - usage decides the formats and the licence.",
    kinds: ["design", "video"],
  },
];

const CATEGORY_ORDER: Record<string, number> = {
  Deliverable: 0,
  Pages: 1,
  Features: 2,
  Platform: 3,
  Content: 4,
  Topics: 5,
  Footage: 6,
  Duration: 7,
  Deadline: 8,
  Budget: 9,
  Revisions: 10,
  Approval: 11,
  "Definition of done": 12,
  Technical: 13,
  Files: 14,
  Usage: 15,
  Style: 16,
  Scope: 16,
  Quality: 17,
};

export const LABEL_ORDER: Record<string, number> = { confirmed: 0, unclear: 1, missing: 2 };

export function categoryPriority(category: string): number {
  return CATEGORY_ORDER[category] ?? 20;
}

/** Decisions the deliverable type makes irrelevant are skipped, not guessed at. */
export function decisionsFor(kind: ServiceKind): Decision[] {
  return DECISIONS.filter((decision) => decision.kinds.includes(kind));
}
