import { describe, expect, it } from "vitest";
import { analyse } from "../classify";
import { buildBriefPdfBlob } from "../exportPdf";
import { generateBrief, generateChecklistGroups } from "../generate";
import {
  BRIEF_I18N,
  translateReason,
  translateRiskLevel,
  translateScoreLabel,
  type OutputLang,
} from "../../i18n/brief";
import {
  calculateReadiness,
  CATEGORY_PRIORITY_LEVEL,
  detectRedFlags,
  generateAskEmail,
  generateAskMessage,
  openQuestions,
  questionPriority,
  readinessLabel,
  readinessScore,
  scopeRisk,
} from "../insights";
import type { ReviewPoint } from "../../types";

const WORKED = "Build a modern website quickly";
const LOGO = "Need a logo for my bakery, make it premium and cheap, need it by tomorrow";
const APP =
  "Build an app for food delivery in Bagalkot with login, payment and tracking, budget 50000";

const points = (text: string): ReviewPoint[] => analyse(text).points;
const missing = (list: ReviewPoint[]) => list.filter((point) => point.label === "missing").length;
const unclear = (list: ReviewPoint[]) => list.filter((point) => point.label === "unclear").length;

describe("readiness score (weighted evidence-based)", () => {
  it("1. worked example: weights [3,3,2,2,2,2,1,1] with [3C,3U,2M] => earned 9.5, total 16, score 59, Not Ready", () => {
    const sample: ReviewPoint[] = [
      { id: "1", category: "Deliverable", title: "Website", label: "confirmed", quote: "website" }, // 3 * 1 = 3
      { id: "2", category: "Features", title: "Form", label: "confirmed", quote: "form" }, // 3 * 1 = 3
      { id: "3", category: "Content", title: "Client", label: "confirmed", quote: "text" }, // 2 * 1 = 2
      { id: "4", category: "Deadline", title: "Date", label: "unclear", quote: "soon" }, // 2 * 0.25 = 0.5
      { id: "5", category: "Technical", title: "Hosting", label: "unclear", quote: "server" }, // 2 * 0.25 = 0.5
      { id: "6", category: "Revisions", title: "Revs", label: "unclear", quote: "revisions" }, // 2 * 0.25 = 0.5
      { id: "7", category: "Style", title: "Style", label: "missing" }, // 1 * 0 = 0
      { id: "8", category: "Location", title: "Location", label: "missing" }, // 1 * 0 = 0
    ];
    const res = calculateReadiness(sample);
    expect(res.earnedWeight).toBe(9.5);
    expect(res.totalWeight).toBe(16);
    expect(res.score).toBe(59);
    expect(res.status).toBe("Not Ready");
  });

  it("2. cap test: 13 Confirmed, 2 Unclear, 3 Missing scores below 100; 100 only when all Confirmed", () => {
    const partial: ReviewPoint[] = [
      ...Array.from({ length: 13 }, (_, i) => ({
        id: `c${i}`,
        category: "Features",
        title: `F${i}`,
        label: "confirmed" as const,
        quote: "x",
      })),
      ...Array.from({ length: 2 }, (_, i) => ({
        id: `u${i}`,
        category: "Style",
        title: `U${i}`,
        label: "unclear" as const,
        quote: "y",
      })),
      ...Array.from({ length: 3 }, (_, i) => ({
        id: `m${i}`,
        category: "Technical",
        title: `M${i}`,
        label: "missing" as const,
      })),
    ];
    expect(readinessScore(partial)).toBeLessThan(100);
    const allConfirmed = partial.map((p) => ({ ...p, label: "confirmed" as const, quote: p.quote ?? "x" }));
    expect(readinessScore(allConfirmed)).toBe(100);
  });

  it("3. critical-gap test: weighted score >= 90 with 1 Critical Missing => Not Ready, Risk High", () => {
    const list: ReviewPoint[] = [
      { id: "d", category: "Deliverable", title: "Website", label: "confirmed", quote: "website" }, // 3
      { id: "f", category: "Features", title: "Form", label: "confirmed", quote: "form" }, // 3
      { id: "c", category: "Content", title: "Client", label: "confirmed", quote: "text" }, // 2
      { id: "dl", category: "Deadline", title: "Date", label: "confirmed", quote: "20 Jan" }, // 2
      { id: "t", category: "Technical", title: "Hosting", label: "confirmed", quote: "hosting" }, // 2
      { id: "r", category: "Revisions", title: "2", label: "confirmed", quote: "2 revisions" }, // 2
      { id: "a", category: "Approval", title: "Client", label: "confirmed", quote: "approval" }, // 2
      { id: "p", category: "Pages", title: "5", label: "confirmed", quote: "5 pages" }, // 2
      { id: "dd", category: "Definition of done", title: "Handover", label: "confirmed", quote: "handover" }, // 2
      { id: "pl", category: "Platform", title: "Web", label: "confirmed", quote: "web" }, // 2
      { id: "fi", category: "Files", title: "PDF", label: "confirmed", quote: "pdf" }, // 2
      { id: "u", category: "Usage", title: "Web", label: "confirmed", quote: "web" }, // 2
      { id: "tp", category: "Topics", title: "Bakery", label: "confirmed", quote: "bakery" }, // 2
      { id: "b", category: "Budget", title: "Budget", label: "missing" }, // Critical Missing (28 / 31 = 90)
    ];
    const res = calculateReadiness(list);
    expect(res.score).toBeGreaterThanOrEqual(90);
    expect(res.status).toBe("Not Ready");
    expect(res.risk).toBe("High");
    expect(res.status).not.toBe("Ready to quote");
  });

  it("4. critical-unclear test: no Critical Missing, 1 Critical Unclear, score >= 85 => Needs Clarification, Risk Medium", () => {
    const list: ReviewPoint[] = [
      { id: "d", category: "Deliverable", title: "Website", label: "confirmed", quote: "website" }, // 3
      { id: "f", category: "Features", title: "Form", label: "confirmed", quote: "form" }, // 3
      { id: "c", category: "Content", title: "Client", label: "confirmed", quote: "text" }, // 2
      { id: "dl", category: "Deadline", title: "Date", label: "confirmed", quote: "20 Jan" }, // 2
      { id: "t", category: "Technical", title: "Hosting", label: "confirmed", quote: "hosting" }, // 2
      { id: "r", category: "Revisions", title: "2", label: "confirmed", quote: "2 revisions" }, // 2
      { id: "a", category: "Approval", title: "Client", label: "confirmed", quote: "approval" }, // 2
      { id: "p", category: "Pages", title: "5", label: "confirmed", quote: "5 pages" }, // 2
      { id: "b", category: "Budget", title: "Budget", label: "unclear", quote: "cheap" }, // 18.75 / 21 = 89
    ];
    const res = calculateReadiness(list);
    expect(res.score).toBeGreaterThanOrEqual(85);
    expect(res.status).toBe("Needs Clarification");
    expect(res.risk).toBe("Medium");
  });

  it("aggregates Features per category (weight 3 once) and publishes all category weights", () => {
    const appPoints = points(APP); // 4 confirmed Features points must count as weight 3 once, not 12
    const res = calculateReadiness(appPoints);
    expect(res.totalWeight).toBe(22);
    expect(res.earnedWeight).toBe(10);
    expect(res.score).toBe(45);

    for (const cat of ["Platform", "Scope", "Files", "Usage", "Audience", "Duration", "Topics", "Format"]) {
      expect(CATEGORY_PRIORITY_LEVEL[cat], cat).toBeDefined();
    }
  });

  it("5. ready test: all Critical Confirmed, score >= 85 => Ready to quote, Risk Low", () => {
    const list: ReviewPoint[] = [
      { id: "1", category: "Deliverable", title: "Website", label: "confirmed", quote: "website" },
      { id: "2", category: "Features", title: "Form", label: "confirmed", quote: "form" },
      { id: "3", category: "Budget", title: "₹50,000", label: "confirmed", quote: "50000" },
      { id: "4", category: "Style", title: "Style", label: "missing" }, // optional missing: 9 / 10 = 90
    ];
    const res = calculateReadiness(list);
    expect(res.score).toBe(90);
    expect(res.status).toBe("Ready to quote");
    expect(res.risk).toBe("Low");
  });

  it("6. deletion test: deleting a Missing point raises score; deleting a Confirmed point lowers it", () => {
    const list = points(WORKED);
    const before = readinessScore(list);
    const missingPoint = list.find((p) => p.label === "missing");
    const afterDeleteMissing = readinessScore(list.filter((p) => p.id !== missingPoint?.id));
    expect(afterDeleteMissing).toBeGreaterThan(before);

    const confirmedPoint = list.find((p) => p.label === "confirmed");
    const afterDeleteConfirmed = readinessScore(list.filter((p) => p.id !== confirmedPoint?.id));
    expect(afterDeleteConfirmed).toBeLessThan(before);
  });

  it("returns 0 for empty points and maps threshold labels", () => {
    expect(readinessScore([])).toBe(0);
    expect(readinessLabel(85)).toBe("Ready to quote");
    expect(readinessLabel(84)).toBe("Needs Clarification");
    expect(readinessLabel(65)).toBe("Needs Clarification");
    expect(readinessLabel(64)).toBe("Not Ready");
    expect(readinessLabel(0)).toBe("Not Ready");
  });
});

describe("scope creep risk", () => {
  it("is High for the worked example", () => {
    const risk = scopeRisk(points(WORKED));
    expect(risk.level).toBe("High");
    expect(risk.reason).toContain("High risk:");
  });

  it("is Low when all points are confirmed", () => {
    const confirmedOnly: ReviewPoint[] = [
      { id: "a", category: "Deliverable", title: "Website", label: "confirmed", quote: "website" },
    ];
    expect(scopeRisk(confirmedOnly).level).toBe("Low");
    expect(scopeRisk(confirmedOnly).reason).toBe("Low risk: nothing is missing or vague.");
  });
});

describe("red flags", () => {
  it("flags 'quickly' in the worked example, quoted exactly", () => {
    const flags = detectRedFlags(WORKED);
    expect(flags.map((flag) => flag.quote)).toContain("quickly");
    expect(flags[0].rule.why.length).toBeGreaterThan(0);
  });

  it("matches case-insensitively and quotes the original casing", () => {
    const flags = detectRedFlags("Make it FAST - ASAP please, do it fast");
    expect(flags.map((flag) => flag.quote)).toContain("ASAP");
    expect(flags.map((flag) => flag.rule.phrase)).toContain("do it fast");
  });

  it("covers every required phrase", () => {
    const text =
      "asap quickly urgent cheap low budget no budget unlimited revisions exposure free do it fast as soon as possible";
    const phrases = detectRedFlags(text).map((flag) => flag.rule.phrase);
    for (const phrase of [
      "asap",
      "quickly",
      "urgent",
      "cheap",
      "low budget",
      "no budget",
      "unlimited revisions",
      "exposure",
      "free",
      "do it fast",
      "as soon as possible",
    ]) {
      expect(phrases).toContain(phrase);
    }
  });

  it("does not flag clean text", () => {
    expect(detectRedFlags("I need a 5-page website by 20 January, budget Rs. 40,000")).toHaveLength(0);
    expect(detectRedFlags("")).toHaveLength(0);
  });
});

describe("ask-back generator", () => {
  it("opens with the agreed greeting and numbers five questions at most", () => {
    const message = generateAskMessage(points(WORKED));
    expect(message.startsWith("Hi! Thanks for the request. Before I share a quote, could you please confirm:")).toBe(
      true,
    );
    expect(message.split("\n").filter((line) => /^\d+\. /.test(line))).toHaveLength(5);
  });

  it("orders P0 (must ask before quoting) first", () => {
    const open = openQuestions(points(WORKED));
    expect(open[0].priority).toBe("P0");
    expect(open.map((item) => item.priority)).toEqual([...open.map((item) => item.priority)].sort());
    expect(questionPriority("Pages")).toBe("P0");
    expect(questionPriority("Budget")).toBe("P0");
    expect(questionPriority("Revisions")).toBe("P1");
  });

  it("only asks about Missing and Unclear points", () => {
    const message = generateAskMessage(points(WORKED));
    expect(message).not.toContain("Website");
    expect(message).toContain("By what date do you need it live?");
  });

  it("builds the email with the agreed subject", () => {
    const email = generateAskEmail(points(WORKED));
    expect(email.startsWith("Subject: Quick questions before I share your quote")).toBe(true);
  });

  it("invents nothing when everything is confirmed", () => {
    const resolved: ReviewPoint[] = [
      { id: "a", category: "Deliverable", title: "Website", label: "confirmed", quote: "website" },
    ];
    expect(generateAskMessage(resolved)).toBe("No open questions - every point is confirmed.");
    expect(generateAskEmail(resolved)).toBe("No open questions - every point is confirmed.");
  });
});

describe("demo requests", () => {
  it("each produces a different score and risk", () => {
    const results = [WORKED, LOGO, APP].map((text) => {
      const list = points(text);
      return {
        score: readinessScore(list),
        risk: scopeRisk(list).level,
        flags: detectRedFlags(text).length,
      };
    });
    const scores = results.map((result) => result.score);
    expect(new Set(scores).size).toBe(3);
    expect(results.every((result) => typeof result.risk === "string")).toBe(true);
    expect(results[2].score).toBeGreaterThan(results[1].score);
    expect(results[1].score).toBeGreaterThan(results[0].score);
    expect(results[0].flags).toBe(1);
    expect(results[1].flags).toBe(1);
    expect(results[2].flags).toBe(0);
  });

  it("7. demo freeze test: running all 3 demos twice returns identical scores (17, 26, 45)", () => {
    const first = [WORKED, LOGO, APP].map((text) => readinessScore(points(text)));
    const second = [WORKED, LOGO, APP].map((text) => readinessScore(points(text)));
    expect(first).toEqual([17, 26, 45]);
    expect(second).toEqual(first);
  });

  it("keeps the worked example at 1 Confirmed, 2 Unclear and 4+ Missing", () => {
    const list = points(WORKED);
    expect(list.filter((point) => point.label === "confirmed")).toHaveLength(1);
    expect(unclear(list)).toBe(2);
    expect(missing(list)).toBeGreaterThanOrEqual(4);
  });

  it("never confirms a point without a quote from the request", () => {
    for (const text of [WORKED, LOGO, APP]) {
      for (const point of points(text)) {
        if (point.label === "confirmed" || point.label === "unclear") {
          expect(point.quote && text.includes(point.quote)).toBeTruthy();
        }
      }
    }
  });

  it("flags the logo demo's red flags", () => {
    const quotes = detectRedFlags(LOGO).map((flag) => flag.quote.toLowerCase());
    expect(quotes).toContain("cheap");
  });
});

describe("branded PDF export", () => {
  for (const lang of ["en", "hi", "kn"] as OutputLang[]) {
    it(`builds a non-empty React-PDF Blob for ${lang} without throwing`, async () => {
      const analysis = analyse(APP);
      const score = readinessScore(analysis.points);
      const blob = await buildBriefPdfBlob({
        lang,
        request: analysis.originalText,
        date: "2026-12-10",
        score,
        scoreLabel: readinessLabel(score),
        risk: scopeRisk(analysis.points),
        flags: detectRedFlags(analysis.originalText),
        points: analysis.points,
        brief: generateBrief(analysis.points),
        checklist: generateChecklistGroups(analysis.points),
        questions: openQuestions(analysis.points, lang),
      });
      expect(blob.size).toBeGreaterThan(1000);
      expect(blob.type).toBe("application/pdf");
    });
  }
});

describe("brief i18n dictionary and multi-language WhatsApp output", () => {
  for (const lang of ["en", "hi", "kn"] as OutputLang[]) {
    it(`provides non-empty labels for Confirmed, Unclear, Missing and To Be Confirmed in ${lang}`, () => {
      const dict = BRIEF_I18N[lang];
      expect(dict.confirmed.length).toBeGreaterThan(0);
      expect(dict.unclear.length).toBeGreaterThan(0);
      expect(dict.missing.length).toBeGreaterThan(0);
      expect(dict.toBeConfirmed.length).toBeGreaterThan(0);
      expect(dict.suggestedBrief.length).toBeGreaterThan(0);
      expect(dict.deliverablesChecklist.length).toBeGreaterThan(0);
      expect(dict.questionsForClient.length).toBeGreaterThan(0);
    });
  }

  it("generates Hindi and Kannada WhatsApp messages and switches cleanly back to English", () => {
    const list = points(WORKED);
    const hiMsg = generateAskMessage(list, "hi");
    expect(hiMsg).toContain(BRIEF_I18N.hi.whatsappGreeting);
    expect(hiMsg).toContain("इस प्रोजेक्ट की समय सीमा क्या है?");
    expect(hiMsg).toContain('"quickly"');

    const knMsg = generateAskMessage(list, "kn");
    expect(knMsg).toContain(BRIEF_I18N.kn.whatsappGreeting);
    expect(knMsg).toContain("ಈ ಯೋಜನೆಯ ಗಡುವು ಯಾವುದು?");

    const enMsg = generateAskMessage(list, "en");
    expect(enMsg).toContain(BRIEF_I18N.en.whatsappGreeting);
    expect(enMsg).not.toContain("नमस्ते");
    expect(enMsg).not.toContain("ನಮಸ್ಕಾರ");
  });

  it("translates Suggested Brief and point labels in hi and kn while preserving original quotes", () => {
    const list = points(WORKED);
    const hiBrief = generateBrief(list, "hi");
    expect(hiBrief).toContain("पुष्टि");
    expect(hiBrief).toContain("प्रोजेक्ट ब्रीफ - वेबसाइट");
    expect(hiBrief).toContain("डिलीवरेबल: वेबसाइट");
    expect(hiBrief).toContain("पेजों की संख्या और सूची");
    expect(hiBrief).toContain('[quote: "website"]');

    const knBrief = generateBrief(list, "kn");
    expect(knBrief).toContain("ಪ್ರಾಜೆಕ್ಟ್ ಬ್ರೀಫ್ - ವೆಬ್‌ಸೈಟ್");
    expect(knBrief).toContain("ಡೆಲಿವರಬಲ್: ವೆಬ್‌ಸೈಟ್");
    expect(knBrief).toContain("ಪುಟಗಳ ಸಂಖ್ಯೆ ಮತ್ತು ಪಟ್ಟಿ");
    expect(knBrief).toContain("ದೃಢೀಕರಿಸಬೇಕಾಗಿದೆ");
    expect(knBrief).toContain('[quote: "website"]');

    const budgetList = points("Build a website, budget is around 50000 rupees");
    expect(budgetList.find((p) => p.category === "Budget")?.title).toBe("around ₹50,000 (approx.)");
    expect(generateBrief(budgetList, "en")).toContain('Budget: around ₹50,000 (approx.) [quote: "budget is around 50000 rupees"]');
    expect(generateBrief(budgetList, "hi")).toContain('बजट: लगभग ₹50,000 (अनुमानित) [quote: "budget is around 50000 rupees"]');
    expect(generateBrief(budgetList, "kn")).toContain('ಬಜೆಟ್: ಸುಮಾರು ₹50,000 (ಅಂದಾಜು) [quote: "budget is around 50000 rupees"]');

    const enBrief = generateBrief(list, "en");
    expect(enBrief).toContain("PROJECT BRIEF - Website");
    expect(enBrief).toContain('Deadline: To Be Confirmed — mentioned as "quickly", no exact date given.');

    expect(translateScoreLabel("Not Ready", "hi")).toBe("तैयार नहीं");
    expect(translateScoreLabel("Not Ready", "kn")).toBe("ಸಿದ್ಧವಾಗಿಲ್ಲ");
    expect(translateScoreLabel("Needs Clarification", "hi")).toBe("स्पष्टीकरण आवश्यक है");
    expect(translateScoreLabel("Needs Clarification", "kn")).toBe("ಸ್ಪಷ್ಟೀಕರಣ ಬೇಕಾಗಿದೆ");
    expect(translateRiskLevel("High", "hi")).toBe("उच्च");
    expect(translateRiskLevel("High", "kn")).toBe("ಹೆಚ್ಚು");
    expect(translateReason("No amount or range is given.", "hi")).toBe("कोई राशि या बजट रेंज नहीं दी गई है।");
    expect(translateReason("No amount or range is given.", "kn")).toBe("ಯಾವುದೇ ಮೊತ್ತ ಅಥವಾ ಬಜೆಟ್ ವ್ಯಾಪ್ತಿ ನೀಡಿಲ್ಲ.");
  });
});
