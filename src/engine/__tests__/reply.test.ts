import { describe, expect, it } from "vitest";
import { analyse, enforceCitations } from "../classify";
import { generateBrief } from "../generate";
import { generateAskMessage, openQuestions } from "../insights";
import { importClientReply } from "../reply";
import type { ReviewPoint } from "../../types";

describe("importClientReply (Close the Loop)", () => {
  it("promotes answered categories to confirmed with reply quotes and leaves unanswered missing", () => {
    const request = "Build a modern website quickly";
    const initial = analyse(request);
    const reply =
      "We need 5 pages: Home, Menu, About, Gallery, Contact. Budget is ₹45,000 and we need it by 25 January. We will provide all text and photos, domain and hosting are ready, and 2 rounds of revisions are fine.";

    const result = importClientReply(initial.points, reply, initial.originalText);

    expect(result.after.score).toBeGreaterThan(result.before.score);
    expect(result.promotedIds.length).toBeGreaterThanOrEqual(4);

    const budget = result.points.find((p) => p.category === "Budget");
    expect(budget?.label).toBe("confirmed");
    expect(budget?.quoteSource).toBe("reply");
    expect(budget?.quote).toContain("45,000");

    const deadline = result.points.find((p) => p.category === "Deadline");
    expect(deadline?.label).toBe("confirmed");
    expect(deadline?.quoteSource).toBe("reply");
    expect(deadline?.quote).toMatch(/25 January/i);

    const pages = result.points.find((p) => p.category === "Pages");
    expect(pages?.label).toBe("confirmed");
    expect(pages?.quoteSource).toBe("reply");

    const revisions = result.points.find((p) => p.category === "Revisions");
    expect(revisions?.label).toBe("confirmed");
    expect(revisions?.quoteSource).toBe("reply");

    // Unanswered category remains missing — never invented
    const done = result.points.find((p) => p.category === "Definition of done");
    expect(done?.label).toBe("missing");
  });

  it("keeps vague replies as unclear instead of promoting to confirmed", () => {
    const request = "Need a logo for my bakery";
    const initial = analyse(request);
    const reply = "Make it cheap and deliver it soon please.";

    const result = importClientReply(initial.points, reply, initial.originalText);

    const budget = result.points.find((p) => p.category === "Budget");
    const deadline = result.points.find((p) => p.category === "Deadline");

    expect(budget?.label).not.toBe("confirmed");
    expect(deadline?.label).toBe("unclear");
    expect(deadline?.quoteSource).toBe("reply");
  });

  it("enforces citations against replyText when quoteSource is reply", () => {
    const request = "Build a website";
    const reply = "Budget is 50000 rupees.";
    const fabricated: ReviewPoint[] = [
      {
        id: "r1",
        category: "Budget",
        title: "Budget: ₹50,000",
        quote: "Budget is 50000 rupees",
        quoteSource: "reply",
        label: "confirmed",
        reason: "",
      },
      {
        id: "r2",
        category: "Deadline",
        title: "Delivery date: 15 March",
        quote: "Deliver by 15 March",
        quoteSource: "reply",
        label: "confirmed",
        reason: "",
      },
    ];

    const checked = enforceCitations(fabricated, request, reply);
    expect(checked).toHaveLength(2);
    expect(checked[0]?.id).toBe("r1");
    expect(checked[0]?.label).toBe("confirmed");
    expect(checked[1]?.id).toBe("r2");
    expect(checked[1]?.label).toBe("missing");
    expect(checked[1]?.quote).toBeUndefined();
  });

  it("updates regenerated brief and shrinks open WhatsApp questions after reply import", () => {
    const request = "Build a modern website quickly";
    const initial = analyse(request);
    const beforeOpen = openQuestions(initial.points, "en");

    const reply = "Budget is ₹40,000, deadline is 20 Feb, 4 pages (Home, About, Menu, Contact).";
    const result = importClientReply(initial.points, reply, initial.originalText);

    const brief = generateBrief(result.points, "en");
    const afterOpen = openQuestions(result.points, "en");
    const afterAsk = generateAskMessage(result.points, "en");

    expect(brief).toContain("Confirmed from your request:");
    expect(brief).toContain("40,000");
    expect(brief).toContain("20 Feb");
    expect(afterOpen.length).toBeLessThan(beforeOpen.length);
    expect(afterAsk).not.toMatch(/budget or price range/i);
    expect(afterAsk).not.toMatch(/target delivery date/i);
  });

  it("handles negation/removal ('No order tracking', 'too much for now') without confirming", () => {
    const initial = analyse("Build a food delivery app with login, payment and tracking, budget 50000");
    const reply = "No order tracking, and payment is too much for now. Deliver by Friday. Final approval by me.";
    const result = importClientReply(initial.points, reply, initial.originalText);

    const confirmedTitles = result.points.filter((p) => p.label === "confirmed").map((p) => p.title);
    expect(confirmedTitles).not.toContain("Tracking");
    expect(confirmedTitles).not.toContain("Online payment");
    expect(result.removedIds.length).toBeGreaterThanOrEqual(2);

    const deadline = result.points.find((p) => p.category === "Deadline");
    expect(deadline?.label).toBe("confirmed");
    expect(deadline?.quote).toMatch(/Friday/i);

    const approval = result.points.find((p) => p.category === "Approval" || p.category === "Definition of done");
    expect(approval?.label).toBe("confirmed");
    expect(approval?.quote).toMatch(/final approval by me/i);
  });

  it("merges a second reply without wiping earlier reply points and deduplicates Deadline", () => {
    const initial = analyse("Build a modern website quickly");
    const firstReply = "Budget is 50000";
    const first = importClientReply(initial.points, firstReply, initial.originalText);
    const second = importClientReply(first.points, "Deliver by 25 January", initial.originalText, firstReply);

    const budget = second.points.find((p) => p.category === "Budget");
    const deadlines = second.points.filter((p) => p.category === "Deadline");
    expect(budget?.label).toBe("confirmed");
    expect(deadlines).toHaveLength(1);
    expect(deadlines[0]?.label).toBe("confirmed");
  });
});
