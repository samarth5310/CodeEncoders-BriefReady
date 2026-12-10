import type { ReviewPoint } from "../types";
import {
  BRIEF_I18N,
  mentionedDateNote,
  translateCategory,
  translatePointTitle,
  translatedQuestionFor,
  type OutputLang,
} from "../i18n/brief";
import { categoryPriority } from "./checklist";

const DELIVERABLE_CATEGORIES = ["Deliverable", "Pages", "Features"];

/** A fact may only reach the brief when it is Confirmed AND carries a quote. */
function isCitableConfirmedPoint(point: ReviewPoint): boolean {
  return point.label === "confirmed" && typeof point.quote === "string" && point.quote.length > 0;
}

function byPriority(a: ReviewPoint, b: ReviewPoint): number {
  return categoryPriority(a.category) - categoryPriority(b.category);
}

/** Avoids lines like "Budget: Budget - To Be Confirmed", while keeping translated category labels in hi/kn. */
function labelledLine(category: string, title: string, lang: OutputLang): string {
  const localCategory = translateCategory(category, lang);
  const localTitle = translatePointTitle(title, lang);
  const firstWord = category.split(" ")[0].toLowerCase();
  if (lang === "en" && title.toLowerCase().startsWith(firstWord)) {
    return localTitle;
  }
  if (localTitle.toLowerCase().startsWith(localCategory.toLowerCase())) {
    return localTitle;
  }
  return `${localCategory}: ${localTitle}`;
}

export function generateBrief(points: ReviewPoint[], lang: OutputLang = "en"): string {
  const t = BRIEF_I18N[lang];
  const confirmed = points.filter(isCitableConfirmedPoint).sort(byPriority);
  const open = points.filter((point) => !isCitableConfirmedPoint(point)).sort(byPriority);
  const deliverable = confirmed.find((point) => point.category === "Deliverable");

  const lines: string[] = [];
  lines.push(`${t.projectBrief} - ${deliverable ? translatePointTitle(deliverable.title, lang) : t.toBeConfirmed}`);
  lines.push("");
  lines.push(t.confirmedFromRequest);
  if (confirmed.length > 0) {
    for (const point of confirmed) {
      lines.push(`- ${labelledLine(point.category, point.title, lang)} [quote: "${point.quote}"]`);
    }
  } else {
    lines.push(`- ${t.nothingConfirmedYet}`);
  }

  lines.push("");
  lines.push(t.stillToBeConfirmed);
  if (open.length > 0) {
    for (const point of open) {
      lines.push(`- ${labelledLine(point.category, point.title, lang)} - ${t.toBeConfirmed}`);
    }
  } else {
    lines.push(`- ${t.allPointsConfirmed}`);
  }

  const summaryFor = (category: string): string => {
    const point = confirmed.find((item) => item.category === category);
    if (point) return translatePointTitle(point.title, lang);
    if (category === "Deadline") {
      const unclearDeadline = open.find((item) => item.category === "Deadline" && item.label === "unclear" && item.quote);
      if (unclearDeadline?.quote) return mentionedDateNote(unclearDeadline.quote, lang);
    }
    return t.toBeConfirmed;
  };

  lines.push("");
  lines.push(`${t.contentProvidedBy}: ${summaryFor("Content")}`);
  lines.push(`${t.deadlineLabel}: ${summaryFor("Deadline")}`);
  lines.push(`${t.budgetLabel}: ${summaryFor("Budget")}`);

  return lines.join("\n");
}

export interface ChecklistItem {
  text: string;
  quote?: string;
  note?: string;
}

export interface ChecklistGroup {
  title: string;
  items: ChecklistItem[];
  empty: string;
}

export function generateChecklistGroups(points: ReviewPoint[], lang: OutputLang = "en"): ChecklistGroup[] {
  const t = BRIEF_I18N[lang];
  const confirmed = points
    .filter((point) => isCitableConfirmedPoint(point) && DELIVERABLE_CATEGORIES.includes(point.category))
    .sort(byPriority)
    .map((point) => ({ text: translatePointTitle(point.title, lang), quote: point.quote }));

  const unclear = points
    .filter((point) => point.label === "unclear" && DELIVERABLE_CATEGORIES.includes(point.category))
    .sort(byPriority)
    .map((point) => ({ text: translatePointTitle(point.title, lang), quote: point.quote, note: "not yet agreed" }));

  return [
    {
      title: t.confirmedDeliverables,
      items: confirmed,
      empty: t.nothingConfirmedDeliverable,
    },
    {
      title: t.ifConfirmedNotAgreed,
      items: unclear,
      empty: t.nothingWaitingHere,
    },
  ];
}

export function formatChecklistGroups(groups: ChecklistGroup[]): string {
  const lines: string[] = ["DELIVERABLES CHECKLIST", ""];

  for (const group of groups) {
    lines.push(`${group.title}:`);
    if (group.items.length === 0) {
      lines.push(`- ${group.empty}`);
    } else {
      for (const item of group.items) {
        const quote = item.quote ? ` [quote: "${item.quote}"]` : "";
        const note = item.note ? ` (${item.note})` : "";
        lines.push(`[ ] ${item.text}${note}${quote}`);
      }
    }
    lines.push("");
  }

  return lines.join("\n").trimEnd();
}

export function generateChecklistText(points: ReviewPoint[]): string {
  return formatChecklistGroups(generateChecklistGroups(points));
}

const QUESTION_MAX = 7;

/** One question per open point, plain language, one decision each. */
export function questionFor(point: ReviewPoint, lang: OutputLang = "en"): string {
  const localized = translatedQuestionFor(point, lang);
  if (localized) return localized;

  const quote = point.quote ? `"${point.quote}"` : "";

  switch (point.category) {
    case "Pages":
      return "How many pages do you need, and which ones (for example Home, About, Services, Contact)?";
    case "Features":
      return quote
        ? `Which features are needed? You mentioned ${quote} - which features should be included, and which can be left out?`
        : "Which features do you need (for example a contact form, booking, payments or login), and which are out of scope?";
    case "Platform":
      return "Should this run on iOS, Android, both - or as a web app?";
    case "Content":
      return "Who will provide the text and images - you, or will those come from my side?";
    case "Topics":
      return "What should the posts cover, and how often should they go out?";
    case "Footage":
      return "Who will film and provide the footage - or should filming be part of this job?";
    case "Duration":
      return "How long should the posting continue? A start and end date is enough.";
    case "Deadline":
      return quote
        ? `By what date do you need it live? (${quote} - a date helps me plan and quote accurately.)`
        : "By what date do you need this finished?";
    case "Budget":
      return quote
        ? `What budget range have you set? (${quote} - a number or range lets me match the scope to it.)`
        : "What budget or price range have you set for this?";
    case "Revisions":
      return "How many rounds of revisions are included, and what counts as an extra round?";
    case "Approval":
      return "Who approves each piece of work before it goes live?";
    case "Definition of done":
      return "What does 'done' include - final files, access and handover - and who gives the final sign-off?";
    case "Technical":
      return "Do you already have a domain, hosting and logo/brand files, or should I arrange them?";
    case "Files":
      return "Which file formats do you need (for example SVG, PNG, PDF or print-ready), and where will it be printed or used?";
    case "Usage":
      return "Where will it be used - signage, packaging, social media or website? That decides the formats and the licence.";
    case "Style":
      return quote
        ? `What style are you drawn to? (${quote} - please share 1-2 examples you like.)`
        : "What style are you drawn to? Please share 1-2 examples you like.";
    case "Scope":
      return point.title === "Open list"
        ? `${quote || "The list"} is open-ended - please send the full list, so the scope and the price match it.`
        : `${quote || "That word"} does not define the scope on its own - which features are in, and which are out?`;
    case "Quality":
      return quote
        ? `What will the work be checked against? (${quote} - which devices, browsers or standards should it meet?)`
        : "What will the work be checked against, and on which devices?";
    default:
      return `Can you confirm: ${point.title.toLowerCase()}?`;
  }
}

export function generateQuestions(points: ReviewPoint[], lang: OutputLang = "en"): string {
  const open = points
    .filter((point) => point.label === "unclear" || point.label === "missing")
    .sort((a, b) => {
      const byPriority = categoryPriority(a.category) - categoryPriority(b.category);
      if (byPriority !== 0) return byPriority;
      return 0;
    });

  if (open.length === 0) return "No open questions.";

  const kept = open.slice(0, QUESTION_MAX);
  const lines = kept.map((point, index) => `${index + 1}. ${questionFor(point, lang)}`);

  const remaining = open.length - kept.length;
  if (remaining > 0) {
    lines.push("");
    lines.push(`+ ${remaining} more point${remaining === 1 ? "" : "s"} to confirm - see the full brief.`);
  }

  return lines.join("\n");
}
