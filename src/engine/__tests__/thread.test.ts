import { describe, expect, it } from "vitest";
import { analyseThread, formatThreadDiff, isMultiTurnThread, parseThread } from "../thread";

describe("Thread + Contradiction Engine", () => {
  it("parses WhatsApp timestamps and speaker lines into ordered turns", () => {
    const raw = [
      "12/10/2026, 10:15 am - Client: Build an app for food delivery in Bagalkot, budget 50000",
      "12/10/2026, 11:02 am - Me: Please confirm the launch date.",
      "12/10/2026, 2:40 pm - Client: Actually budget is 30000 only and deliver by 15 March",
    ].join("\n");

    const messages = parseThread(raw);
    expect(messages).toHaveLength(3);
    expect(messages[0]?.speaker).toBe("Client");
    expect(messages[0]?.timestamp).toContain("10:15 am");
    expect(messages[1]?.role).toBe("freelancer");
    expect(isMultiTurnThread(raw)).toBe(true);
  });

  it("returns isMultiTurnThread=false for a normal single client request", () => {
    expect(isMultiTurnThread("Build a modern website quickly with contact form")).toBe(false);
  });

  it("detects budget cut, deadline conflict, added features, and scope-vs-budget squeeze", () => {
    const raw = [
      "Client: Build an app for food delivery in Bagalkot with login, budget 50000, need it by tomorrow",
      "Me: Please confirm the exact launch date and payment requirement.",
      "Client: Actually budget is 30000 only, deliver by 15 March, and add payment and order tracking too.",
    ].join("\n");

    const thread = analyseThread(raw);
    expect(thread.isThread).toBe(true);
    expect(thread.versions).toHaveLength(3);

    const budgetCon = thread.contradictions.find((c) => c.category === "Budget");
    expect(budgetCon).toBeDefined();
    expect(budgetCon?.severity).toBe("high");
    expect(budgetCon?.summary).toContain("50,000");
    expect(budgetCon?.summary).toContain("30,000");

    const deadlineCon = thread.contradictions.find((c) => c.category === "Deadline");
    expect(deadlineCon).toBeDefined();
    expect(deadlineCon?.severity).toBe("high");

    const squeezeCon = thread.contradictions.find((c) => c.category === "Scope vs Budget");
    expect(squeezeCon).toBeDefined();
    expect(squeezeCon?.severity).toBe("high");

    // Final resolved points keep exact quotes (no quote, no Confirmed)
    const confirmedBudget = thread.finalPoints.find((p) => p.category === "Budget");
    expect(confirmedBudget?.label).toBe("confirmed");
    expect(confirmedBudget?.quote).toContain("30000");
  });

  it("formats a versioned brief diff with timeline and contradictions", () => {
    const raw = [
      "Client: Need a website, budget 50000, by tomorrow",
      "Client: Make budget 30000 and add booking",
    ].join("\n");

    const thread = analyseThread(raw);
    const diff = formatThreadDiff(thread);

    expect(diff).toContain("THREAD TIMELINE (2 messages)");
    expect(diff).toContain("v1 · Client");
    expect(diff).toContain("v2 · Client");
    expect(diff).toContain("CONTRADICTIONS DETECTED");
    expect(diff).toContain("[HIGH]");
  });

  it("removes confirmed features when a later turn negates them and turns HIGH contradictions into open questions", async () => {
    const { openQuestions, detectRedFlags } = await import("../insights");
    const raw = [
      "Client: Build a website quickly with booking and payment, budget 50000",
      "Client: Drop booking, budget 30000, deliver by Friday",
    ].join("\n");

    const thread = analyseThread(raw);
    const confirmedFeatures = thread.finalPoints.filter((p) => p.category === "Features" && p.label === "confirmed").map((p) => p.title);
    expect(confirmedFeatures).not.toContain("Booking");
    expect(thread.diffs.some((d) => d.kind === "removed" && d.category === "Features")).toBe(true);

    // Stale "quickly" red flag is cleared once Deadline is confirmed ("by Friday")
    const flags = detectRedFlags(raw, thread.finalPoints);
    expect(flags.some((f) => f.rule.phrase === "quickly")).toBe(false);

    // Both Booking withdrawal and HIGH Budget contradiction become explicit P0 questions
    const questions = openQuestions(thread.finalPoints, "en", thread.contradictions);
    expect(questions.some((q) => q.priority === "P0" && /Confirm final budget/i.test(q.question))).toBe(true);
    expect(questions.some((q) => q.priority === "P0" && /Booking was added then withdrawn/i.test(q.question))).toBe(true);
  });
});
