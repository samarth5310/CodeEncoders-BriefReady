import { HISTORY_MAX, type HistoryEntry } from "./insights";
import type { FreelancerProfile } from "./proposal";

export interface WorkspaceBackup {
  app: "BriefReady";
  version: 1;
  exportedAt: string;
  history: HistoryEntry[];
  profile: FreelancerProfile | null;
}

export type BackupParseResult =
  | { ok: true; backup: WorkspaceBackup }
  | { ok: false; error: string };

export function buildWorkspaceBackup(
  history: HistoryEntry[],
  profile: FreelancerProfile | null,
  exportedAt = new Date().toISOString(),
): WorkspaceBackup {
  return {
    app: "BriefReady",
    version: 1,
    exportedAt,
    history: history.slice(0, HISTORY_MAX),
    profile,
  };
}

export function parseWorkspaceBackup(rawJson: string): BackupParseResult {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== "object") {
      return { ok: false, error: "Backup file is not valid JSON." };
    }
    const obj = parsed as Record<string, unknown>;
    if (obj.app !== "BriefReady" || obj.version !== 1 || !Array.isArray(obj.history)) {
      return { ok: false, error: "Not a valid BriefReady v1 backup file." };
    }

    const validHistory = obj.history
      .filter(
        (entry): entry is HistoryEntry =>
          typeof entry === "object" &&
          entry !== null &&
          typeof (entry as HistoryEntry).id === "string" &&
          typeof (entry as HistoryEntry).savedAt === "string" &&
          typeof (entry as HistoryEntry).request === "string" &&
          Array.isArray((entry as HistoryEntry).points),
      )
      .slice(0, HISTORY_MAX);

    let profile: FreelancerProfile | null = null;
    if (obj.profile && typeof obj.profile === "object") {
      const p = obj.profile as Record<string, unknown>;
      if (typeof p.name === "string") {
        profile = {
          name: p.name,
          tagline: typeof p.tagline === "string" ? p.tagline : undefined,
          contact: typeof p.contact === "string" ? p.contact : undefined,
          logoDataUrl: typeof p.logoDataUrl === "string" ? p.logoDataUrl : undefined,
        };
      }
    }

    return {
      ok: true,
      backup: {
        app: "BriefReady",
        version: 1,
        exportedAt: typeof obj.exportedAt === "string" ? obj.exportedAt : new Date().toISOString(),
        history: validHistory,
        profile,
      },
    };
  } catch {
    return { ok: false, error: "Could not read backup file — make sure it is a valid BriefReady .json export." };
  }
}
