import { describe, expect, it, vi } from "vitest";
import { analyse } from "../classify";
import { buildProposalPdfBlob } from "../exportProposalPdf";
import { buildProposalData } from "../proposal";
import {
  buildSnapshotPayload,
  buildSnapshotUrl,
  decodeSnapshot,
  encodeSnapshot,
  SNAPSHOT_MAX_URL_LENGTH,
  type SnapshotPayload,
} from "../snapshot";

const BAKERY_BRIEF_TEXT =
  "I need a 5-page website for my bakery in Bagalkot — Home, Menu, Shop, Contact, Gallery — with online ordering, contact form, and WhatsApp button. I'll provide photos of my cakes and text. My budget is around 50000 rupees, domain and hosting included, 2 rounds of revisions, final approval by me, need it next month, maybe a mobile app later.";

describe("Proposal Builder & Snapshot Codec (Improvement 3)", () => {
  it("snapshot codec round-trips a payload including Hindi/Kannada strings and ₹ amounts", async () => {
    const payload: SnapshotPayload = {
      v: 1,
      generatedAt: "2026-12-18T00:00:00.000Z",
      language: "kn",
      title: "Website",
      readiness: { score: 82, status: "Needs Clarification", risk: "Medium" },
      confirmed: [
        { category: "Budget", label: "₹50,000", quote: "budget is around 50000 rupees" },
        { category: "Location", label: "Bagalkot — ಬಾಗಲಕೋಟೆ / बाग़लकोट", quote: "Bagalkot" },
      ],
      outOfScope: [{ category: "Deadline", label: "Delivery date", status: "unclear" }],
      openQuestions: ["When does the project need to be delivered?"],
      proposalSummary: { version: 1, budgetText: "₹50,000" },
    };

    const token = await encodeSnapshot(payload);
    expect(token.startsWith("g") || token.startsWith("p")).toBe(true);

    const decoded = await decodeSnapshot(`#s=${token}`);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.payload).toEqual(payload);
    }
  });

  it("snapshot codec handles plain (uncompressed) fallback", async () => {
    const payload: SnapshotPayload = {
      v: 1,
      generatedAt: "2026-12-18T00:00:00.000Z",
      language: "hi",
      title: "Bakery Website",
      readiness: { score: 82, status: "Needs Clarification", risk: "Medium" },
      confirmed: [{ category: "Budget", label: "₹50,000", quote: "budget 50000" }],
      outOfScope: [],
      openQuestions: [],
    };

    const token = await encodeSnapshot(payload, { forcePlain: true });
    expect(token.startsWith("p")).toBe(true);

    const decoded = await decodeSnapshot(token);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.payload).toEqual(payload);
    }
  });

  it("snapshot codec compresses and decompresses large payloads without deadlocking", async () => {
    const payload: SnapshotPayload = {
      v: 1,
      generatedAt: "2026-12-19T00:00:00.000Z",
      language: "en",
      title: "Large Brief",
      readiness: { score: 82, status: "Needs Clarification", risk: "Medium" },
      confirmed: [
        { category: "Scope", label: "Big quote", quote: "x".repeat(40000) },
      ],
      outOfScope: [],
      openQuestions: [],
    };
    const token = await encodeSnapshot(payload);
    const decoded = await decodeSnapshot(`#s=${token}`);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.payload.confirmed[0]?.quote.length).toBe(40000);
    }
  });

  it("corrupt hash returns an error, does not throw", async () => {
    const truncated = await decodeSnapshot("#s=gH4sIAAAAAAAAA");
    expect(truncated.ok).toBe(false);

    const badB64 = await decodeSnapshot("#s=p!@#$$%");
    expect(badB64.ok).toBe(false);

    const nonJsonToken = `p${btoa("not json at all").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")}`;
    const nonJson = await decodeSnapshot(`#s=${nonJsonToken}`);
    expect(nonJson.ok).toBe(false);

    const v2Json = JSON.stringify({
      v: 2,
      generatedAt: "2026-12-18T00:00:00.000Z",
      language: "en",
      title: "Test",
      readiness: { score: 50, status: "Not Ready", risk: "High" },
      confirmed: [],
      outOfScope: [],
      openQuestions: [],
    });
    const v2Token = `p${btoa(v2Json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")}`;
    const v2Result = await decodeSnapshot(`#s=${v2Token}`);
    expect(v2Result.ok).toBe(false);
    if (!v2Result.ok) {
      expect(v2Result.unsupportedVersion).toBe(true);
    }
  });

  it("proposal contains only Confirmed points in scope", () => {
    const { points } = analyse(BAKERY_BRIEF_TEXT);
    const proposal = buildProposalData(points, { name: "Axovent Studio" }, "en", 1);

    const confirmedCount = points.filter((p) => p.label === "confirmed").length;
    expect(proposal.scope).toHaveLength(confirmedCount);

    const scopeAndCommercial = JSON.stringify({
      scope: proposal.scope,
      budget: proposal.budget,
      deadline: proposal.deadline,
      content: proposal.content,
      revisions: proposal.revisions,
      approval: proposal.approval,
    });

    for (const item of proposal.outOfScope) {
      expect(scopeAndCommercial).not.toContain(item.label);
    }
  });

  it("out-of-scope lock is complete", () => {
    const { points } = analyse(BAKERY_BRIEF_TEXT);
    const proposal = buildProposalData(points, null, "en", 1);
    const openCount = points.filter((p) => p.label === "unclear" || p.label === "missing").length;

    expect(proposal.outOfScope).toHaveLength(openCount);
    for (const openPoint of points.filter((p) => p.label === "unclear" || p.label === "missing")) {
      expect(proposal.outOfScope.some((o) => o.label === openPoint.title && o.status === openPoint.label)).toBe(true);
    }

    // Brief with zero Unclear/Missing yields empty outOfScope list
    const allConfirmedPoints = points.filter((p) => p.label === "confirmed");
    const cleanProposal = buildProposalData(allConfirmedPoints, null, "en", 1);
    expect(cleanProposal.outOfScope).toEqual([]);
  });

  it("commercial terms appear only when Confirmed", () => {
    const { points } = analyse(BAKERY_BRIEF_TEXT);
    const withBudget = buildProposalData(points, null, "en", 1);
    expect(withBudget.budget?.amountText).toBe("around ₹50,000 (approx.)");
    expect(withBudget.budget?.quote).toContain("50000");
    // Deadline in bakery brief is "next month" (Unclear), so deadline must be omitted
    expect(withBudget.deadline).toBeUndefined();

    // Variant where budget is Missing
    const noBudgetPoints = points.map((p) =>
      p.category === "Budget" ? { ...p, label: "missing" as const, quote: undefined } : p,
    );
    const withoutBudget = buildProposalData(noBudgetPoints, null, "en", 1);
    expect(withoutBudget.budget).toBeUndefined();
  });

  it("snapshot payload is minimal and decoding writes nothing to localStorage", async () => {
    const { points } = analyse(BAKERY_BRIEF_TEXT);
    const payload = buildSnapshotPayload(points, "en", { version: 1, budgetText: "₹50,000" });

    const serialized = JSON.stringify(payload);
    expect(serialized).not.toContain("briefready_history");
    expect(serialized).not.toContain("briefready_theme");
    expect(payload).not.toHaveProperty("originalText");
    expect(payload).not.toHaveProperty("request");

    const setItemSpy = vi.fn();
    const origLocalStorage = globalThis.localStorage;
    Object.defineProperty(globalThis, "localStorage", {
      value: { setItem: setItemSpy, getItem: vi.fn(), removeItem: vi.fn() },
      configurable: true,
    });

    try {
      const token = await encodeSnapshot(payload);
      const url = buildSnapshotUrl("https://briefready-ochre.vercel.app", token);
      // Verify bakery snapshot URL stays comfortably under 8000 chars
      expect(url.length).toBeLessThan(SNAPSHOT_MAX_URL_LENGTH);

      const decoded = await decodeSnapshot(`#s=${token}`);
      expect(decoded.ok).toBe(true);
      expect(setItemSpy).not.toHaveBeenCalled();
    } finally {
      Object.defineProperty(globalThis, "localStorage", {
        value: origLocalStorage,
        configurable: true,
      });
    }
  });

  it("builds Proposal PDF blobs in EN, HI, and KN without throwing", async () => {
    const { points } = analyse(BAKERY_BRIEF_TEXT);
    for (const lang of ["en", "hi", "kn"] as const) {
      const proposal = buildProposalData(points, { name: "Axovent Studio", tagline: "Scope First" }, lang, 1);
      const blob = await buildProposalPdfBlob(proposal);
      expect(blob.size).toBeGreaterThan(1000);
    }
  });
});
