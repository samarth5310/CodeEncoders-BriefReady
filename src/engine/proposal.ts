import type { OutputLang } from "../i18n/brief";
import type { ReviewPoint } from "../types";
import { calculateReadiness } from "./insights";

export const PROFILE_STORAGE_KEY = "briefready_profile";

export interface FreelancerProfile {
  name: string;
  tagline?: string;
  contact?: string;
  logoDataUrl?: string;
}

export interface ProposalScopeItem {
  category: string;
  label: string;
  quote: string;
}

export interface ProposalOutOfScopeItem {
  category: string;
  label: string;
  status: "unclear" | "missing";
}

export interface ProposalData {
  version: number;
  generatedAt: string;
  language: OutputLang;
  clientTitle: string;
  profile: FreelancerProfile | null;
  scope: ProposalScopeItem[];
  outOfScope: ProposalOutOfScopeItem[];
  budget?: { amountText: string; quote: string };
  deadline?: { dateText: string; quote: string };
  content?: { text: string; quote: string };
  revisions?: { text: string; quote: string };
  approval?: { text: string; quote: string };
  readiness: { score: number; status: string; risk: string };
  openQuestions?: string[];
}

export function deriveClientTitle(points: ReviewPoint[]): string {
  const deliverables = points.filter((p) => p.category === "Deliverable" && p.label === "confirmed");
  if (deliverables.length > 0) {
    return deliverables.map((d) => d.title).join(" + ");
  }
  return "Project Scope";
}

export function slugifyProposalTitle(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "brief";
}

function normalizeProfile(profile: FreelancerProfile | null | undefined): FreelancerProfile | null {
  if (!profile) return null;
  const name = profile.name.trim();
  const tagline = profile.tagline?.trim() || undefined;
  const contact = profile.contact?.trim() || undefined;
  const logoDataUrl = profile.logoDataUrl?.trim() || undefined;
  if (!name && !tagline && !contact && !logoDataUrl) return null;
  return { name, tagline, contact, logoDataUrl };
}

export function proposalContentSignature(
  points: ReviewPoint[],
  profile: FreelancerProfile | null | undefined,
): string {
  const normProfile = normalizeProfile(profile);
  return JSON.stringify({
    profile: normProfile,
    points: points.map((p) => ({
      category: p.category,
      title: p.title,
      label: p.label,
      quote: p.quote ?? "",
    })),
  });
}

function confirmedByCategory(points: ReviewPoint[], category: string): ReviewPoint | undefined {
  return points.find((p) => p.category === category && p.label === "confirmed" && Boolean(p.quote?.trim()));
}

/**
 * Pure proposal builder:
 * - Scope and commercial terms include Confirmed points ONLY (with verbatim quote).
 * - Unclear and Missing points appear ONLY in outOfScope.
 */
export function buildProposalData(
  points: ReviewPoint[],
  profile: FreelancerProfile | null | undefined,
  language: OutputLang,
  version: number,
  generatedAt = new Date().toISOString(),
  clientTitle?: string,
): ProposalData {
  const readiness = calculateReadiness(points);

  const scope: ProposalScopeItem[] = points
    .filter((p): p is ReviewPoint & { quote: string } => p.label === "confirmed" && Boolean(p.quote?.trim()))
    .map((p) => ({
      category: p.category,
      label: p.title,
      quote: p.quote,
    }));

  const outOfScope: ProposalOutOfScopeItem[] = points
    .filter((p): p is ReviewPoint & { label: "unclear" | "missing" } => p.label === "unclear" || p.label === "missing")
    .map((p) => ({
      category: p.category,
      label: p.title,
      status: p.label,
    }));

  const budgetPoint = confirmedByCategory(points, "Budget");
  const deadlinePoint = confirmedByCategory(points, "Deadline");
  const contentPoint = confirmedByCategory(points, "Content");
  const revisionsPoint = confirmedByCategory(points, "Revisions");
  const approvalPoint = confirmedByCategory(points, "Approval") ?? confirmedByCategory(points, "Definition of done");

  return {
    version: Math.max(1, version),
    generatedAt,
    language,
    clientTitle: clientTitle?.trim() || deriveClientTitle(points),
    profile: normalizeProfile(profile),
    scope,
    outOfScope,
    budget: budgetPoint?.quote ? { amountText: budgetPoint.title, quote: budgetPoint.quote } : undefined,
    deadline: deadlinePoint?.quote ? { dateText: deadlinePoint.title, quote: deadlinePoint.quote } : undefined,
    content: contentPoint?.quote ? { text: contentPoint.title, quote: contentPoint.quote } : undefined,
    revisions: revisionsPoint?.quote ? { text: revisionsPoint.title, quote: revisionsPoint.quote } : undefined,
    approval: approvalPoint?.quote ? { text: approvalPoint.title, quote: approvalPoint.quote } : undefined,
    readiness: {
      score: readiness.score,
      status: readiness.status,
      risk: readiness.risk,
    },
  };
}
