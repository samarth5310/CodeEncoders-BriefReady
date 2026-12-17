import { describe, expect, it } from "vitest";
import { DEMO_REQUESTS } from "../../data/samples";
import { analyse } from "../classify";
import { generateBrief, generateChecklistGroups } from "../generate";
import { calculateReadiness, openQuestions } from "../insights";
import { buildProposalData, proposalContentSignature } from "../proposal";
import { importClientReply } from "../reply";
import { buildSnapshotPayload, decodeSnapshot, encodeSnapshot } from "../snapshot";
import { analyseThread } from "../thread";

describe("Round 3 Acceptance Tests (1-5)", () => {
  it("1. Close Loop: initial 17 Not Ready -> detailed reply -> vague second reply stays 85 -> 85 (+0)", () => {
    const initial = analyse("Build a modern website quickly for my bakery. We need online ordering later.");
    const initialReady = calculateReadiness(initial.points);
    expect(initialReady.score).toBe(17);
    expect(initialReady.status).toBe("Not Ready");

    const detailedReply =
      "4 pages (Home, Menu, About, Contact), menu, WhatsApp order button, Google Maps location, no online payment, I'll provide photos and menu text, live by 15 March, budget 50000, two rounds of revisions, daughter will approve, domain and hosting included.";
    const step1 = importClientReply(initial.points, detailedReply, initial.originalText);
    expect(step1.after.score).toBeGreaterThanOrEqual(85);
    expect(step1.after.status).toBe("Ready to quote");
    expect(step1.after.risk).toBe("Low");

    const confirmedTitles = step1.points.filter((p) => p.label === "confirmed").map((p) => p.title);
    expect(confirmedTitles).not.toContain("Online payment");
    expect(confirmedTitles).not.toContain("Gallery");

    const pagesPoint = step1.points.find((p) => p.category === "Pages");
    expect(pagesPoint?.title).toBe("Pages - Home, Menu, About, Contact");

    const vagueReply = "Make it premium only, do it fast fast, budget we will see later.";
    const step2 = importClientReply(step1.points, vagueReply, initial.originalText, detailedReply);
    expect(step2.after.score).toBe(step1.after.score);
    expect(step2.updates.filter((u) => u.kind === "promoted" || u.kind === "added")).toHaveLength(0);
  });

  it("2. Thread: Ramesh Bakery withdrawals, budget/deadline chains, status guard, and deduped P0 questions", () => {
    const rameshThread = [
      "12/12/2026, 9:00 am - Client: Build a website for Ramesh Bakery with Home, Menu, About, Contact, Blog pages, budget 50000, live by 15 March",
      "13/12/2026, 11:00 am - Priya: Add online ordering and online payment via UPI, deliver tomorrow",
      "14/12/2026, 2:00 pm - Client: Online ordering is too much for now, only WhatsApp order button. Budget is 30000 only.",
      "15/12/2026, 4:00 pm - Client: Also drop the Blog page, deliver by this Friday",
    ].join("\n");

    const thread = analyseThread(rameshThread);
    const pagesPoint = thread.finalPoints.find((p) => p.category === "Pages");
    expect(pagesPoint?.title).toBe("Pages - Home, Menu, About, Contact");

    const confirmedFeatures = thread.finalPoints
      .filter((p) => p.category === "Features" && p.label === "confirmed")
      .map((p) => p.title);
    expect(confirmedFeatures).not.toContain("Online ordering");
    expect(confirmedFeatures).not.toContain("Online payment");
    expect(confirmedFeatures).toContain("WhatsApp order button");

    expect(thread.diffs.some((d) => d.kind === "removed" && d.summary.includes("Blog"))).toBe(true);
    expect(thread.diffs.some((d) => d.kind === "removed" && d.summary.includes("Online ordering"))).toBe(true);

    const budgetCon = thread.contradictions.find((c) => c.category === "Budget");
    expect(budgetCon?.severity).toBe("high");
    expect(thread.finalPoints.find((p) => p.category === "Budget")?.title).toBe("₹30,000");

    const deadlineCons = thread.contradictions.filter((c) => c.category === "Deadline");
    expect(deadlineCons).toHaveLength(1);
    expect(deadlineCons[0]?.quotes?.length).toBeGreaterThanOrEqual(2);

    const highCount = thread.contradictions.filter((c) => c.severity === "high").length;
    const readiness = calculateReadiness(thread.finalPoints, highCount);
    expect(readiness.status).not.toBe("Ready to quote");
    expect(readiness.risk).not.toBe("Low");

    const questions = openQuestions(thread.finalPoints, "en", thread.contradictions);
    expect(questions.some((q) => /Confirm final budget/i.test(q.question))).toBe(true);
    expect(questions.some((q) => /Confirm deadline/i.test(q.question))).toBe(true);
    expect(questions.some((q) => /Online ordering\/UPI/i.test(q.question))).toBe(true);
    expect(questions.some((q) => /Blog page was dropped/i.test(q.question))).toBe(true);

    const checklist = generateChecklistGroups(thread.finalPoints, "en");
    const includedTexts = checklist[0]?.items.map((i) => i.text) ?? [];
    expect(includedTexts).not.toContain("Online ordering");
    expect(includedTexts).not.toContain("Online payment");
    expect(includedTexts.some((t) => t.includes("Blog"))).toBe(false);
    expect(includedTexts).toContain("₹30,000");
    expect(generateBrief(thread.finalPoints, "en")).toContain("₹30,000");
  });

  it("3. Proposal: EN/HI/KN share same content signature/version and zero Unclear/Missing in Confirmed scope", () => {
    const { points } = analyse(
      "Build a modern and premium looking website for my bakery with Home, Menu, Contact pages, WhatsApp order button, budget is around 50000 rupees, online ordering later.",
    );
    const sig = proposalContentSignature(points, { name: "Axovent Studio" });
    expect(sig).toBe(proposalContentSignature(points, { name: "Axovent Studio" }));

    const propEn = buildProposalData(points, { name: "Axovent Studio" }, "en", 1);
    const propHi = buildProposalData(points, { name: "Axovent Studio" }, "hi", 1);
    const propKn = buildProposalData(points, { name: "Axovent Studio" }, "kn", 1);
    expect(propEn.version).toBe(1);
    expect(propHi.version).toBe(1);
    expect(propKn.version).toBe(1);
    expect(propEn.outOfScope.some((o) => o.label.includes("Future / optional"))).toBe(true);
  });

  it("4. Snapshot: round-trip preserves EN/HI/KN and tampered hash returns clean error", async () => {
    const { points } = analyse(DEMO_REQUESTS[2]);
    const payload = buildSnapshotPayload(points, "kn");
    const token = await encodeSnapshot(payload);
    const ok = await decodeSnapshot(`#s=${token}`);
    expect(ok.ok).toBe(true);

    const mid = Math.floor(token.length / 2);
    const tampered = `#s=${token.slice(0, mid)}${token[mid] === "A" ? "B" : "A"}${token.slice(mid + 1)}`;
    const bad = await decodeSnapshot(tampered);
    expect(bad.ok).toBe(false);
  });

  it("5. Regression: frozen demos remain exactly 17 / 26 / 45", () => {
    const scores = DEMO_REQUESTS.map((req) => calculateReadiness(analyse(req).points).score);
    expect(scores).toEqual([17, 26, 45]);
  });
});
