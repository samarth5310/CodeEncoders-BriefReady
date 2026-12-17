import { describe, expect, it } from "vitest";
import type { ReviewPoint } from "../../types";
import { SAMPLES } from "../../data/samples";
import { analyse, enforceCitations, quoteProblem, relabelPoint, QUOTE_REQUIRED_CONFIRMED } from "../classify";
import { generateBrief, generateChecklistText, generateQuestions } from "../generate";

const WORKED_EXAMPLE = "Build a modern website quickly";

function labels(points: ReviewPoint[]) {
  return {
    confirmed: points.filter((point) => point.label === "confirmed"),
    unclear: points.filter((point) => point.label === "unclear"),
    missing: points.filter((point) => point.label === "missing"),
  };
}

describe("worked example", () => {
  const { points, originalText } = analyse(WORKED_EXAMPLE);
  const grouped = labels(points);

  it("returns exactly 1 Confirmed, 2 Unclear and at least 4 Missing", () => {
    expect(grouped.confirmed).toHaveLength(1);
    expect(grouped.unclear).toHaveLength(2);
    expect(grouped.missing.length).toBeGreaterThanOrEqual(4);
  });

  it("confirms only the website, quoted from the request", () => {
    expect(grouped.confirmed[0].category).toBe("Deliverable");
    expect(grouped.confirmed[0].quote).toBe("website");
    expect(originalText.includes(grouped.confirmed[0].quote ?? "")).toBe(true);
  });

  it("flags 'modern' for style and 'quickly' for the deadline", () => {
    const quotes = grouped.unclear.map((point) => point.quote);
    expect(quotes).toContain("modern");
    expect(quotes).toContain("quickly");
  });

  it("lists the missing decisions in checklist priority order", () => {
    const categories = grouped.missing.map((point) => point.category);
    expect(categories).toContain("Pages");
    expect(categories).toContain("Features");
    expect(categories).toContain("Content");
    expect(categories).toContain("Budget");
    expect(categories).not.toContain("Deadline");
    expect(categories.indexOf("Pages")).toBeLessThan(categories.indexOf("Budget"));
  });

  it("keeps the brief mostly 'To Be Confirmed'", () => {
    const brief = generateBrief(points);
    expect(brief).toContain("PROJECT BRIEF - Website");
    expect(brief).toContain('[quote: "website"]');
    expect(brief).toContain("Budget: To Be Confirmed");
    expect(brief).toContain('Deadline: To Be Confirmed — mentioned as "quickly", no exact date given.');
    expect(brief).toContain("Content provided by: To Be Confirmed");
  });

  it("never confirms a feature from the word website alone", () => {
    expect(grouped.confirmed.every((point) => point.category === "Deliverable")).toBe(true);
  });
});

describe("citation rule", () => {
  it("downgrades a Confirmed point whose quote is not in the request", () => {
    const points: ReviewPoint[] = [
      { id: "a", category: "Budget", title: "50,000", label: "confirmed", quote: "50,000" },
    ];
    const [point] = enforceCitations(points, "Build a website, budget open");
    expect(point.label).toBe("missing");
    expect(point.quote).toBeUndefined();
  });

  it("strips quotes from Missing points", () => {
    const points: ReviewPoint[] = [
      { id: "a", category: "Pages", title: "Pages", label: "missing", quote: "website" },
    ];
    const [point] = enforceCitations(points, "Build a website");
    expect(point.label).toBe("missing");
    expect(point.quote).toBeUndefined();
  });

  it("blocks relabelling a quoteless point to Confirmed", () => {
    const point: ReviewPoint = { id: "a", category: "Pages", title: "Pages", label: "missing" };
    const result = relabelPoint(point, "confirmed", "Build a website");
    expect(result.error).toBe(QUOTE_REQUIRED_CONFIRMED);
    expect(result.point.label).toBe("missing");
  });

  it("blocks a quote that is not an exact substring, including near-misses", () => {
    expect(quoteProblem("confirmed", "website.", "Build a modern website quickly")).not.toBeNull();
    expect(quoteProblem("confirmed", "website", "Build a modern website quickly")).toBeNull();
  });
});

describe("the five samples", () => {
  it("ships exactly five samples", () => {
    expect(SAMPLES).toHaveLength(5);
  });

  for (const sample of SAMPLES) {
    describe(sample.label, () => {
      const { points, originalText } = analyse(sample.text);

      it("quotes are exact substrings for every Confirmed and Unclear point", () => {
        for (const point of points) {
          if (point.label === "confirmed" || point.label === "unclear") {
            expect(point.quote, `${point.category}: ${point.title}`).toBeTruthy();
            expect(originalText.includes(point.quote ?? "")).toBe(true);
          } else {
            expect(point.quote).toBeUndefined();
          }
        }
      });

      it("brief, checklist and questions are built from the points only", () => {
        const brief = generateBrief(points);
        for (const point of points.filter((item) => item.label === "confirmed")) {
          expect(brief).toContain(`[quote: "${point.quote}"]`);
        }
        for (const point of points.filter((item) => item.label !== "confirmed")) {
          expect(brief).toContain(point.title);
        }
        expect(generateChecklistText(points).length).toBeGreaterThan(0);
        expect(generateQuestions(points).length).toBeGreaterThan(0);
      });
    });
  }

  it("sample 2 confirms pages, form, content owner and date, and leaves budget, revisions and done missing", () => {
    const { points } = analyse(SAMPLES[1].text);
    const grouped = labels(points);
    const confirmedCategories = grouped.confirmed.map((point) => point.category);
    expect(confirmedCategories).toContain("Pages");
    expect(confirmedCategories).toContain("Features");
    expect(confirmedCategories).toContain("Content");
    expect(confirmedCategories).toContain("Deadline");

    const missingCategories = grouped.missing.map((point) => point.category);
    expect(missingCategories).toContain("Budget");
    expect(missingCategories).toContain("Revisions");
    expect(missingCategories).toContain("Definition of done");
    expect(grouped.unclear).toHaveLength(0);

    const pages = grouped.confirmed.find((point) => point.category === "Pages");
    expect(pages?.quote).toContain("Home");
    expect(pages?.quote).toContain("Contact");

    const brief = generateBrief(points);
    expect(brief).toContain("Deadline: Live by 20 January");
    expect(brief).toContain("Content provided by: Client (text, photos)");
  });

  it("sample 3 confirms the logo and flags premium, attractive and low budget", () => {
    const { points } = analyse(SAMPLES[2].text);
    const grouped = labels(points);
    expect(grouped.confirmed.map((point) => point.title)).toEqual(["Logo"]);
    const unclearQuotes = grouped.unclear.map((point) => point.quote);
    expect(unclearQuotes).toContain("premium");
    expect(grouped.unclear.some((point) => point.title === "Visual style" && /attractive/.test(point.reason ?? ""))).toBe(true);
    expect(unclearQuotes).toContain("low budget");
    const missingCategories = grouped.missing.map((point) => point.category);
    expect(missingCategories).toContain("Files");
    expect(missingCategories).toContain("Usage");
    expect(missingCategories).toContain("Deadline");
    expect(missingCategories).toContain("Revisions");
    expect(missingCategories).not.toContain("Pages");
  });

  it("sample 4 flags good quality and etc., and misses duration, filming, approval and topics", () => {
    const { points } = analyse(SAMPLES[3].text);
    const grouped = labels(points);
    const unclearQuotes = grouped.unclear.map((point) => point.quote);
    expect(unclearQuotes).toContain("good quality");
    expect(unclearQuotes).toContain("etc");
    const missingCategories = grouped.missing.map((point) => point.category);
    expect(missingCategories).toContain("Duration");
    expect(missingCategories).toContain("Footage");
    expect(missingCategories).toContain("Approval");
    expect(missingCategories).toContain("Topics");
  });

  it("sample 5 confirms no feature from 'like WhatsApp'", () => {
    const { points } = analyse(SAMPLES[4].text);
    const grouped = labels(points);
    expect(grouped.confirmed.every((point) => point.category !== "Features")).toBe(true);
    expect(grouped.unclear.map((point) => point.quote)).toContain("simple");
    expect(grouped.unclear.map((point) => point.quote)).toContain("ASAP");
    expect(points.some((point) => point.quote === "like WhatsApp" && point.label === "unclear")).toBe(true);
    const missingCategories = grouped.missing.map((point) => point.category);
    expect(missingCategories).toContain("Features");
    expect(missingCategories).toContain("Platform");
  });
});

describe("generators read the corrected points only", () => {
  const { points, originalText } = analyse(SAMPLES[1].text);

  it("drops a deleted point from every output", () => {
    const pages = points.find((point) => point.category === "Pages");
    expect(pages).toBeTruthy();
    const without = points.filter((point) => point.id !== pages?.id);
    expect(generateBrief(without)).not.toContain("Pages - Home");
    expect(generateChecklistText(without)).not.toContain("Pages - Home");
    // A deleted point must not come back as a new question.
    expect(generateQuestions(without)).not.toContain("How many pages do you need");
  });

  it("regenerates after a relabel, including the new open question", () => {
    const deadline = points.find((point) => point.category === "Deadline");
    expect(deadline?.label).toBe("confirmed");
    const relabelled = relabelPoint(deadline as ReviewPoint, "missing", originalText);
    expect(relabelled.error).toBeUndefined();
    const updated = points.map((point) => (point.id === relabelled.point.id ? relabelled.point : point));
    expect(generateBrief(updated)).toContain("Deadline: To Be Confirmed");
    expect(generateQuestions(updated)).toContain("By what date do you need this finished?");
  });

  it("never states an unconfirmed fact in the confirmed block", () => {
    const brief = generateBrief(points);
    const confirmedBlock = brief.split("Still to be confirmed:")[0];
    const factLines = confirmedBlock.split("\n").filter((line) => line.startsWith("- "));
    expect(factLines.length).toBeGreaterThan(0);
    for (const line of factLines) {
      const match = /\[quote: "(.*)"\]$/.exec(line);
      expect(match, line).not.toBeNull();
      expect(originalText.includes(match?.[1] ?? "")).toBe(true);
    }
  });

  it("caps the questions at 7 and reports the balance", () => {
    const long = analyse(
      "Build a modern website quickly. Post daily on Instagram too, good quality, low budget, ASAP, something simple etc.",
    );
    const questions = generateQuestions(long.points);
    const numbered = questions.split("\n").filter((line) => /^\d+\. /.test(line));
    expect(numbered).toHaveLength(7);
    expect(questions).toMatch(/\+ \d+ more points? to confirm/);
  });

  it("says No open questions when every point is confirmed", () => {
    const resolved: ReviewPoint[] = [
      { id: "a", category: "Deliverable", title: "Website", label: "confirmed", quote: "website" },
    ];
    expect(generateQuestions(resolved)).toBe("No open questions.");
  });

  it("never lists a Missing point as a deliverable", () => {
    const checklist = generateChecklistText(points);
    const missingTitles = points.filter((point) => point.label === "missing").map((point) => point.title);
    expect(missingTitles.length).toBeGreaterThan(0);
    for (const title of missingTitles) {
      expect(checklist).not.toContain(`[ ] ${title}`);
    }
  });
});

describe("no invented requirements", () => {
  it("produces no Confirmed point for text that states nothing", () => {
    const { points } = analyse("I need something for my business");
    expect(points.filter((point) => point.label === "confirmed")).toHaveLength(0);
    expect(generateBrief(points)).toContain("PROJECT BRIEF - To Be Confirmed");
  });

  it("keeps every quote inside the original across all samples", () => {
    for (const sample of SAMPLES) {
      const { points, originalText } = analyse(sample.text);
      for (const point of points) {
        if (point.quote) expect(originalText.includes(point.quote)).toBe(true);
      }
    }
  });
});

describe("extractor improvements and empty guard", () => {
  it("returns empty points for empty or whitespace-only input", () => {
    expect(analyse("").points).toEqual([]);
    expect(analyse("   \n\t ").points).toEqual([]);
  });

  it("extracts bare and prefixed numeric budgets as Confirmed", () => {
    for (const phrase of ["budget 50000", "budget 50,000", "budget Rs 50000", "budget INR 50000", "budget is 50000"]) {
      const { points } = analyse(`Build a website, ${phrase}`);
      const budget = points.find((point) => point.category === "Budget");
      expect(budget?.label, phrase).toBe("confirmed");
      expect(budget?.quote, phrase).toBe(phrase);
    }
  });

  it("flags relative dates as Unclear Deadline with reason", () => {
    for (const phrase of ["by tomorrow", "tomorrow", "by next week", "in 2 days", "in a week"]) {
      const { points } = analyse(`Build a website, need it ${phrase}`);
      const deadline = points.find((point) => point.category === "Deadline");
      expect(deadline?.label, phrase).toBe("unclear");
      expect(deadline?.quote, phrase).toBe(phrase);
      expect(deadline?.reason, phrase).toBe("relative date, no exact date");
    }
  });

  it("extracts tracking variants as a Confirmed Feature", () => {
    for (const phrase of ["tracking", "order tracking", "live tracking"]) {
      const { points } = analyse(`Build an app with ${phrase}`);
      const feature = points.find((point) => point.category === "Features" && point.title === "Tracking");
      expect(feature?.label, phrase).toBe("confirmed");
      expect(feature?.quote, phrase).toBe(phrase);
    }
  });

  it("handles food delivery app in Bagalkot with tracking and budget 50000", () => {
    const { points } = analyse(
      "Build an app for food delivery in Bagalkot with login, payment and tracking, budget 50000",
    );
    const budget = points.find((point) => point.category === "Budget");
    expect(budget?.label).toBe("confirmed");
    expect(budget?.quote).toBe("budget 50000");
    expect(points.some((point) => point.category === "Features" && point.title === "Tracking")).toBe(true);
  });

  it("handles bakery logo with 'by tomorrow' as Unclear Deadline", () => {
    const { points } = analyse("Need a logo for my bakery, make it premium and cheap, need it by tomorrow");
    const deadline = points.find((point) => point.category === "Deadline");
    expect(deadline?.label).toBe("unclear");
    expect(deadline?.quote).toBe("by tomorrow");
  });

  it("extracts full numeric budgets (never 'rs,'), domain & hosting, Bagalkot location, and deduplicates Delivery date", () => {
    const text =
      "Build a website for my bakery in Bagalkot. My budget is around 50000 rupees. I already have a domain name and hosting. Need it fast, maybe next month.";
    const { points } = analyse(text);

    const budget = points.find((point) => point.category === "Budget");
    expect(budget?.label).toBe("confirmed");
    expect(budget?.title).toBe("₹50,000");
    expect(budget?.quote).toContain("50000");
    expect(budget?.quote?.toLowerCase()).not.toBe("rs,");

    const tech = points.find((point) => point.category === "Technical");
    expect(tech?.label).toBe("confirmed");
    expect(tech?.quote).toBe("domain name and hosting");

    const location = points.find((point) => point.category === "Location");
    expect(location?.label).toBe("confirmed");
    expect(location?.quote).toBe("Bagalkot");

    const deliveryDates = points.filter((point) => point.category === "Deadline" && point.title === "Delivery date");
    expect(deliveryDates).toHaveLength(1);
    expect(deliveryDates[0].label).toBe("unclear");
  });

  it("treats 'mobile app later' as a single future/optional Unclear item, not Confirmed or duplicated as App", () => {
    const { points } = analyse("Build a website for my bakery, maybe a mobile app later, maybe online payment later, and Instagram posts later");
    const confirmed = points.filter((point) => point.label === "confirmed");
    expect(confirmed.map((point) => point.title)).toEqual(["Website"]);
    const futureWishes = points.filter((point) => point.category === "Scope" && point.label === "unclear");
    expect(futureWishes.some((point) => point.title === "Future / optional deliverable (Mobile app)")).toBe(true);
    expect(futureWishes.some((point) => point.title === "Future / optional deliverable (App)")).toBe(false);
    expect(futureWishes.some((point) => point.title === "Future / optional feature (Online payment)")).toBe(true);
    expect(futureWishes.some((point) => point.title === "Future / optional deliverable (Social media content)")).toBe(true);
  });

  it("extracts 'online ordering', delivery, takeaway, menu, gallery/photos, contact form, WhatsApp button, and 'photos of my cakes' Content", () => {
    const { points } = analyse(
      "Build a bakery website with Home, Menu, online ordering, Contact pages, plus digital menu, gallery, delivery, takeaway, contact form and a WhatsApp button. I have photos of my cakes.",
    );
    const features = points
      .filter((point) => point.category === "Features" && point.label === "confirmed")
      .map((point) => point.title);
    expect(features).toContain("Online ordering");
    expect(features).toContain("Delivery");
    expect(features).toContain("Takeaway");
    expect(features).toContain("Menu");
    expect(features).toContain("Gallery / photos");
    expect(features).toContain("Contact form");
    expect(features).toContain("WhatsApp button");

    const content = points.find((point) => point.category === "Content");
    expect(content?.label).toBe("confirmed");
    expect(content?.quote).toContain("photos of my cakes");
  });

  it("confirms 'domain and hosting included' as Technical and 'final approval' as Definition of done", () => {
    const { points } = analyse("Build a bakery website, domain and hosting included, final approval by me");
    const tech = points.find((point) => point.category === "Technical");
    expect(tech?.label).toBe("confirmed");
    expect(tech?.quote).toBe("domain and hosting");

    const done = points.find((point) => point.category === "Definition of done");
    expect(done?.label).toBe("confirmed");
    expect(done?.quote).toContain("final approval");
  });
});
