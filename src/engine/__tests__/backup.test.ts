import { describe, expect, it } from "vitest";
import { analyse } from "../classify";
import { buildWorkspaceBackup, parseWorkspaceBackup } from "../backup";

describe("Workspace JSON backup", () => {
  it("exports and round-trips history and optional studio profile", () => {
    const req = "Build a website for Ramesh Bakery with Home, Menu, About, Contact pages";
    const { points } = analyse(req);
    const backup = buildWorkspaceBackup(
      [{ id: "h1", savedAt: "2026-12-19T12:00:00.000Z", request: req, points, proposalVersion: 2 }],
      { name: "Axovent Studio", tagline: "Scope First", contact: "+91 98765 43210" },
      "2026-12-19T12:00:00.000Z",
    );

    const json = JSON.stringify(backup);
    const parsed = parseWorkspaceBackup(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.backup).toEqual(backup);
    }
  });

  it("rejects invalid or wrong-version backup payloads cleanly", () => {
    expect(parseWorkspaceBackup("not json").ok).toBe(false);
    expect(parseWorkspaceBackup(JSON.stringify({ app: "Other", version: 1, history: [] })).ok).toBe(false);
    expect(parseWorkspaceBackup(JSON.stringify({ app: "BriefReady", version: 99, history: [] })).ok).toBe(false);
  });
});
