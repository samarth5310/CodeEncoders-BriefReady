import { useEffect, useMemo, useState } from "react";
import type { ReviewPoint } from "./types";
import { buildWorkspaceBackup, parseWorkspaceBackup } from "./engine/backup";
import { analyse, createPoint } from "./engine/classify";
import { importClientReply, type ReplyImportResult } from "./engine/reply";
import {
  buildProposalData,
  PROFILE_STORAGE_KEY,
  proposalContentSignature,
  type FreelancerProfile,
} from "./engine/proposal";
import {
  buildSnapshotPayload,
  buildSnapshotUrl,
  decodeSnapshot,
  encodeSnapshot,
  extractSnapshotToken,
  type SnapshotPayload,
} from "./engine/snapshot";
import { analyseThread, isMultiTurnThread, type ThreadAnalysis } from "./engine/thread";
import { SnapshotPage } from "./pages/SnapshotPage";
import {
  formatChecklistGroups,
  generateBrief,
  generateChecklistGroups,
  generateQuestions,
} from "./engine/generate";
import type { OutputLang } from "./i18n/brief";
import { splitClauses } from "./engine/normalize";
import {
  calculateReadiness,
  detectRedFlags,
  generateAskEmail,
  generateAskMessage,
  HISTORY_KEY,
  HISTORY_MAX,
  openQuestions,
  scopeRisk,
  type HistoryEntry,
} from "./engine/insights";
import { PrintReport } from "./components/PrintReport";
import { HistoryPage } from "./pages/HistoryPage";
import { NewBriefPage } from "./pages/NewBriefPage";
import { ReviewPage } from "./pages/ReviewPage";
import { BriefPage } from "./pages/BriefPage";
import { AskClientPage } from "./pages/AskClientPage";
import { Stepper, type Page } from "./ui/Stepper";
import { ThemeToggle, useTheme } from "./ui/ThemeToggle";
import { Toast } from "./ui/Toast";
import { BrandLogo, BrandMark } from "./ui/BrandLogo";

const NAV: Array<{ page: Page; label: string }> = [
  { page: "new", label: "New Brief" },
  { page: "review", label: "Review" },
  { page: "brief", label: "Brief" },
  { page: "ask", label: "Ask Client" },
  { page: "history", label: "My Briefs" },
];

const TOO_SHORT = "Paste the full client message - a few words are not enough to review.";

function loadHistory(): HistoryEntry[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is HistoryEntry =>
          typeof entry === "object" &&
          entry !== null &&
          typeof (entry as HistoryEntry).request === "string" &&
          Array.isArray((entry as HistoryEntry).points),
      )
      .slice(0, HISTORY_MAX);
  } catch {
    return [];
  }
}

function persistHistory(entries: HistoryEntry[]) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
  } catch {
    // Storage blocked or full - history is a convenience, never required.
  }
}

function loadProfile(): FreelancerProfile | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null && typeof (parsed as FreelancerProfile).name === "string") {
      return parsed as FreelancerProfile;
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [snapshotToken, setSnapshotToken] = useState<string | null>(() =>
    typeof window !== "undefined" ? extractSnapshotToken(window.location.hash) : null,
  );
  const [snapshotPayload, setSnapshotPayload] = useState<SnapshotPayload | null>(null);
  const [snapshotError, setSnapshotError] = useState<string | null>(null);
  const [snapshotLoading, setSnapshotLoading] = useState<boolean>(snapshotToken !== null);
  const [theme, toggleTheme] = useTheme();
  const [page, setPage] = useState<Page>("new");
  const [rawText, setRawText] = useState("");
  const [analysis, setAnalysis] = useState<{ originalText: string } | null>(null);
  const [points, setPoints] = useState<ReviewPoint[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [profile, setProfile] = useState<FreelancerProfile | null>(() => loadProfile());
  const [proposalVersion, setProposalVersion] = useState<number>(0);
  const [lastProposalSig, setLastProposalSig] = useState<string | null>(null);
  const [lastProposalMeta, setLastProposalMeta] = useState<{ version: number; date: string; language: OutputLang } | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [briefDraft, setBriefDraft] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [included, setIncluded] = useState<Record<string, boolean>>({});
  const [savedAt, setSavedAt] = useState(new Date().toISOString());
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [outputLang, setOutputLang] = useState<OutputLang>("en");
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replySummary, setReplySummary] = useState<ReplyImportResult | null>(null);
  const [replyUndo, setReplyUndo] = useState<{
    points: ReviewPoint[];
    replyText: string;
    briefDraft: string | null;
  } | null>(null);
  const [threadAnalysis, setThreadAnalysis] = useState<ThreadAnalysis | null>(null);

  useEffect(() => {
    if (snapshotToken === null) {
      persistHistory(history);
    }
  }, [history, snapshotToken]);

  useEffect(() => {
    const onHashChange = () => {
      setSnapshotToken(extractSnapshotToken(window.location.hash));
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (snapshotToken === null) {
      setSnapshotPayload(null);
      setSnapshotError(null);
      setSnapshotLoading(false);
      return;
    }
    let cancelled = false;
    setSnapshotLoading(true);
    void decodeSnapshot(snapshotToken).then((res) => {
      if (cancelled) return;
      if (res.ok) {
        setSnapshotPayload(res.payload);
        setSnapshotError(null);
      } else {
        setSnapshotPayload(null);
        setSnapshotError(res.error);
      }
      setSnapshotLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [snapshotToken]);

  const originalText = analysis?.originalText ?? "";
  const hasAnalysis = analysis !== null;
  const clauses = useMemo(() => {
    const reqClauses = splitClauses(originalText);
    const repClauses = splitClauses(replyText);
    return Array.from(new Set([...reqClauses, ...repClauses]));
  }, [originalText, replyText]);
  const generatedBrief = useMemo(() => generateBrief(points, outputLang), [points, outputLang]);
  const checklistGroups = useMemo(() => generateChecklistGroups(points, outputLang), [points, outputLang]);
  const filteredChecklistGroups = useMemo(
    () =>
      checklistGroups.map((group, index) =>
        index === 0
          ? { ...group, items: group.items.filter((item) => included[item.text] ?? true) }
          : group,
      ),
    [checklistGroups, included],
  );
  const checklistText = useMemo(() => formatChecklistGroups(filteredChecklistGroups), [filteredChecklistGroups]);
  const contradictions = threadAnalysis?.contradictions ?? [];
  const highContradictionsCount = contradictions.filter((c) => c.severity === "high").length;
  const questions = useMemo(() => generateQuestions(points, outputLang), [points, outputLang]);
  const askMessage = useMemo(
    () => generateAskMessage(points, outputLang, contradictions),
    [points, outputLang, contradictions],
  );
  const askEmail = useMemo(
    () => generateAskEmail(points, outputLang, contradictions),
    [points, outputLang, contradictions],
  );
  const asks = useMemo(
    () => openQuestions(points, outputLang, contradictions),
    [points, outputLang, contradictions],
  );
  const flags = useMemo(() => detectRedFlags(originalText, points), [originalText, points]);
  const toConfirm = useMemo(
    () => points.filter((point) => point.label === "missing" || point.label === "unclear"),
    [points],
  );
  const brief = briefDraft ?? generatedBrief;
  const readiness = useMemo(
    () => calculateReadiness(points, highContradictionsCount),
    [points, highContradictionsCount],
  );
  const score = readiness.score;
  const risk = useMemo(
    () => scopeRisk(points, highContradictionsCount),
    [points, highContradictionsCount],
  );

  const go = (next: Page) => {
    if (next !== "new" && next !== "history" && !hasAnalysis) {
      setPage("new");
      return;
    }
    setPage(next);
    window.scrollTo({ top: 0 });
  };

  const startAnalysis = (value: string) => {
    if (value.trim().length < 10) {
      setError(TOO_SHORT);
      return;
    }
    const isThread = isMultiTurnThread(value);
    const thread = isThread ? analyseThread(value) : null;
    const resultPoints = thread ? thread.finalPoints : analyse(value).points;
    setAnalysis({ originalText: value.trim() });
    setPoints(resultPoints);
    setThreadAnalysis(thread);
    setRawText(value);
    setError(null);
    setJustAddedId(null);
    setIncluded({});
    setBriefDraft(null);
    setCopyFailed(null);
    setReplyText("");
    setReplySummary(null);
    setProposalVersion(0);
    setLastProposalSig(null);
    setLastProposalMeta(null);
    const now = new Date().toISOString();
    const entryId = `${Date.now()}`;
    setSavedAt(now);
    setActiveHistoryId(entryId);
    // Save on Analyse only, one row per raw text: re-analysing moves it to the top.
    setHistory((current) => {
      const next = [
        { id: entryId, savedAt: now, request: value.trim(), points: resultPoints, briefDraft: null },
        ...current.filter((entry) => entry.request !== value.trim()),
      ].slice(0, HISTORY_MAX);
      persistHistory(next);
      return next;
    });
    setPage("review");
    window.scrollTo({ top: 0 });
  };

  const syncActiveHistory = (
    nextPoints: ReviewPoint[],
    nextBriefDraft: string | null,
    nextReplyText = replyText,
    nextProposalVersion = proposalVersion,
  ) => {
    setHistory((current) => {
      const next = current.map((entry) =>
        entry.id === activeHistoryId || entry.request === originalText
          ? {
              ...entry,
              points: nextPoints,
              briefDraft: nextBriefDraft,
              replyText: nextReplyText,
              proposalVersion: nextProposalVersion,
            }
          : entry,
      );
      persistHistory(next);
      return next;
    });
  };

  const startNew = () => {
    setRawText("");
    setAnalysis(null);
    setPoints([]);
    setError(null);
    setJustAddedId(null);
    setIncluded({});
    setBriefDraft(null);
    setReplyText("");
    setReplySummary(null);
    setReplyUndo(null);
    setThreadAnalysis(null);
    setProposalVersion(0);
    setLastProposalSig(null);
    setLastProposalMeta(null);
    setActiveHistoryId(null);
    setOutputLang("en");
    setPage("new");
    window.scrollTo({ top: 0 });
  };

  const handleImportReply = (reply: string, goToReview = false, customPoints?: ReviewPoint[]) => {
    const combinedReply = replyText ? `${replyText}\n${reply}` : reply;
    const result = importClientReply(points, reply, originalText, replyText);
    const nextPoints = customPoints ?? result.points;
    setReplyUndo({
      points: points.map((p) => ({ ...p })),
      replyText,
      briefDraft,
    });
    setPoints(nextPoints);
    setReplyText(combinedReply);
    setReplySummary({ ...result, points: nextPoints, after: calculateReadiness(nextPoints, highContradictionsCount) });
    setBriefDraft(null);
    setJustAddedId(null);
    syncActiveHistory(nextPoints, null, combinedReply);
    if (goToReview) go("review");
  };

  const handleUndoReply = () => {
    if (!replyUndo) return;
    setPoints(replyUndo.points);
    setReplyText(replyUndo.replyText);
    setBriefDraft(replyUndo.briefDraft);
    setReplySummary(null);
    setReplyUndo(null);
    syncActiveHistory(replyUndo.points, replyUndo.briefDraft, replyUndo.replyText);
    showToast("Last reply undone");
  };

  const handleUpdate = (next: ReviewPoint) => {
    const updated = points.map((point) => (point.id === next.id ? { ...next, userEdited: true } : point));
    setPoints(updated);
    syncActiveHistory(updated, briefDraft);
    setJustAddedId(null);
  };

  const handleDelete = (id: string) => {
    const updated = points.filter((point) => point.id !== id);
    setPoints(updated);
    syncActiveHistory(updated, briefDraft);
    setJustAddedId(null);
  };

  const handleAdd = () => {
    const point = createPoint();
    const updated = [...points, point];
    setPoints(updated);
    syncActiveHistory(updated, briefDraft);
    setJustAddedId(point.id);
  };

  const handleEditBrief = (value: string) => {
    setBriefDraft(value);
    syncActiveHistory(points, value);
  };

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast((current) => (current === message ? null : current)), 2600);
  };

  const handleCopy = async (value: string, key: string) => {
    const labelMap: Record<string, string> = {
      brief: "Brief copied to clipboard",
      all: "All content copied to clipboard",
      snapshot: "Snapshot link copied",
      diff: "Thread diff copied",
      whatsapp: "WhatsApp message copied",
      email: "Email message copied",
    };
    const markCopied = () => {
      setCopied(key);
      setCopyFailed(null);
      showToast(labelMap[key] ?? "Copied to clipboard");
      window.setTimeout(() => setCopied((current) => (current === key ? null : current)), 2000);
    };

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(value);
        markCopied();
        return;
      }
    } catch {
      // Fallback below for restricted clipboard contexts
    }

    try {
      const area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      if (ok) {
        markCopied();
        return;
      }
    } catch {
      // Both clipboard paths failed
    }

    setCopied(null);
    setCopyFailed(key);
  };

  const openHistoryEntry = (entry: HistoryEntry) => {
    setAnalysis({ originalText: entry.request });
    setPoints(entry.points.map((point) => ({ ...point })));
    setRawText(entry.request);
    setSavedAt(entry.savedAt);
    setActiveHistoryId(entry.id);
    setJustAddedId(null);
    setIncluded({});
    setBriefDraft(entry.briefDraft ?? null);
    setReplyText(entry.replyText ?? "");
    setReplySummary(null);
    setReplyUndo(null);
    setProposalVersion(entry.proposalVersion ?? 0);
    setThreadAnalysis(isMultiTurnThread(entry.request) ? analyseThread(entry.request) : null);
    setPage("review");
    window.scrollTo({ top: 0 });
  };

  const allText = `${brief}\n\n${checklistText}\n\n${askEmail}`;

  const pdfData = {
    lang: outputLang,
    request: originalText,
    date: new Date(savedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }),
    score,
    scoreLabel: readiness.status,
    risk,
    criticalGapsCount: readiness.criticalGaps.length,
    flags,
    points,
    brief,
    checklist: filteredChecklistGroups,
    questions: asks,
  };

  const handleDownloadPdf = async () => {
    const { exportBriefPdf } = await import("./engine/exportPdf");
    await exportBriefPdf(pdfData);
  };

  const handleSaveProfile = (next: FreelancerProfile | null) => {
    const cleaned =
      next && (next.name.trim() || next.tagline?.trim() || next.contact?.trim() || next.logoDataUrl?.trim())
        ? {
            name: next.name.trim(),
            tagline: next.tagline?.trim() || undefined,
            contact: next.contact?.trim() || undefined,
            logoDataUrl: next.logoDataUrl?.trim() || undefined,
          }
        : null;
    setProfile(cleaned);
    if (typeof localStorage !== "undefined") {
      try {
        if (cleaned) localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(cleaned));
        else localStorage.removeItem(PROFILE_STORAGE_KEY);
      } catch {
        // Ignore storage failure
      }
    }
  };

  const previewProposalData = useMemo(() => {
    const sig = proposalContentSignature(points, profile);
    const ver =
      proposalVersion === 0 ? 1 : lastProposalSig && sig !== lastProposalSig ? proposalVersion + 1 : proposalVersion;
    const data = buildProposalData(points, profile, outputLang, ver);
    data.openQuestions = asks.slice(0, 5).map((q) => q.question);
    return data;
  }, [points, profile, outputLang, proposalVersion, lastProposalSig, asks]);

  const handleGenerateProposalPdf = async () => {
    const sig = proposalContentSignature(points, profile);
    const nextVersion =
      proposalVersion === 0 ? 1 : lastProposalSig && sig !== lastProposalSig ? proposalVersion + 1 : proposalVersion;
    const proposalData = buildProposalData(points, profile, outputLang, nextVersion);
    proposalData.openQuestions = asks.slice(0, 5).map((q) => q.question);
    const dateLabel = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    setProposalVersion(nextVersion);
    setLastProposalSig(sig);
    setLastProposalMeta({ version: nextVersion, date: dateLabel, language: outputLang });
    syncActiveHistory(points, briefDraft, replyText, nextVersion);
    const { exportProposalPdf } = await import("./engine/exportProposalPdf");
    await exportProposalPdf(proposalData);
    showToast(`Proposal PDF v${nextVersion} downloaded`);
  };

  const handleExportBackup = () => {
    const backup = buildWorkspaceBackup(history, profile);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `briefready-backup-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Workspace backup exported (.json)");
  };

  const handleImportBackup = (rawJson: string): { ok: true; count: number } | { ok: false; error: string } => {
    const parsed = parseWorkspaceBackup(rawJson);
    if (!parsed.ok) return parsed;
    setHistory(parsed.backup.history);
    persistHistory(parsed.backup.history);
    if (parsed.backup.profile) {
      handleSaveProfile(parsed.backup.profile);
    }
    showToast(`Imported ${parsed.backup.history.length} brief(s) from backup`);
    return { ok: true, count: parsed.backup.history.length };
  };

  const handleBuildSnapshotLink = async (trimQuotes = false): Promise<string> => {
    const sig = proposalContentSignature(points, profile);
    const activeVer =
      proposalVersion > 0 ? proposalVersion : lastProposalSig && sig === lastProposalSig ? 1 : 0;
    const proposalData = activeVer > 0 ? buildProposalData(points, profile, outputLang, activeVer) : null;
    const origin = typeof window !== "undefined" ? window.location.origin : "https://briefready-ochre.vercel.app";

    const studioBase = profile
      ? {
          name: profile.name || undefined,
          tagline: profile.tagline || undefined,
          contact: profile.contact || undefined,
        }
      : undefined;

    const buildWithStudio = async (studio?: {
      name?: string;
      tagline?: string;
      contact?: string;
      logoDataUrl?: string;
      logoOmittedForLength?: boolean;
    }) => {
      const summary =
        proposalData || studio
          ? {
              version: proposalData?.version ?? 1,
              budgetText: proposalData?.budget?.amountText,
              deadlineText: proposalData?.deadline?.dateText,
              ...(studio ? { studio } : {}),
            }
          : undefined;
      const payload = buildSnapshotPayload(points, outputLang, summary, {
        trimQuotes,
        contradictions,
      });
      const token = await encodeSnapshot(payload);
      return buildSnapshotUrl(origin, token);
    };

    // Always embed uploaded logo inside the snapshot header so clients see branding on SnapshotPage too.
    // (When trimmed quotes are requested for a shorter link, omit the logo to keep the URL compact.)
    if (!trimQuotes && profile?.logoDataUrl && studioBase) {
      return buildWithStudio({ ...studioBase, logoDataUrl: profile.logoDataUrl });
    }

    if (trimQuotes && profile?.logoDataUrl && studioBase) {
      return buildWithStudio({ ...studioBase, logoOmittedForLength: true });
    }

    return buildWithStudio(studioBase);
  };

  const exitSnapshotMode = () => {
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    setSnapshotToken(null);
    setSnapshotPayload(null);
    setSnapshotError(null);
  };

  if (snapshotToken !== null) {
    if (snapshotLoading) {
      return (
        <div className="page min-h-dvh flex items-center justify-center px-4 text-body text-muted">
          Loading snapshot...
        </div>
      );
    }
    return <SnapshotPage payload={snapshotPayload} error={snapshotError} onExitToApp={exitSnapshotMode} />;
  }

  return (
    <div className="page min-h-dvh flex flex-col">
      <header className="masthead no-print">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-5 md:px-8 md:py-6">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <div className="shrink-0">
              <p className="leading-none">
                <BrandLogo />
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => setShowWhatsNew((open) => !open)}
                aria-expanded={showWhatsNew}
                className="masthead-link px-1 sm:px-2"
              >
                What&apos;s new in Round 3
              </button>
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
            </div>
          </div>

          <div className="mt-4 border-t pt-3 masthead-rule sm:mt-5">
            <nav aria-label="Pages">
              <ul className="flex flex-wrap gap-x-4 gap-y-2 sm:gap-x-6">
                {NAV.map((item) => {
                  const active = page === item.page;
                  const disabled = item.page !== "new" && item.page !== "history" && !hasAnalysis;
                  return (
                    <li key={item.page}>
                      <button
                        type="button"
                        aria-current={active ? "page" : undefined}
                        disabled={disabled}
                        onClick={() => (item.page === "new" ? startNew() : go(item.page))}
                        className={`masthead-link ${active ? "masthead-link-active" : ""} ${
                          disabled ? "cursor-not-allowed opacity-40" : ""
                        }`}
                      >
                        {item.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <div className="no-print border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <Stepper page={page} hasAnalysis={hasAnalysis} onStep={go} />
        </div>
      </div>

      <main id="content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 md:px-8 md:py-12">
        {showWhatsNew ? (
          <section aria-label="What changed in Round 3" className="mb-8 border border-black bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <h2 className="text-h2">What&apos;s new in Round 3</h2>
              <button
                type="button"
                onClick={() => setShowWhatsNew(false)}
                className="btn-quiet"
              >
                Close
              </button>
            </div>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-small text-ink">
              <li>
                <strong>1. Close the Loop &mdash; Import Client Answers:</strong> Paste a client&apos;s reply on Review or Ask Client to preview &amp; apply updates with exact quotes, update the Readiness Score live, and regenerate the brief.
              </li>
              <li>
                <strong>2. Thread + Contradiction Engine:</strong> Paste a multi-message WhatsApp thread to track versioned scope changes, withdrawals (e.g. dropped pages/features), and HIGH/MEDIUM contradictions turned into P0 client questions.
              </li>
              <li>
                <strong>3. Scope-Locked Proposal PDF + Snapshot Link:</strong> Generate a versioned, scope-locked Proposal PDF (with optional studio logo &amp; sign-off block) and share a zero-backend read-only <code>#s=</code> snapshot link in EN / हिन्दी / ಕನ್ನಡ.
              </li>
            </ul>
          </section>
        ) : null}

        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12">
            {page === "new" ? (
              <NewBriefPage
                text={rawText}
                error={error}
                onChange={(value) => {
                  setRawText(value);
                  if (error) setError(null);
                }}
                onClear={() => {
                  setRawText("");
                  setError(null);
                }}
                onAnalyse={() => startAnalysis(rawText)}
                onRunDemo={(demoText) => startAnalysis(demoText)}
                onHome={() => go("history")}
              />
            ) : null}

            {page === "review" ? (
              <ReviewPage
                originalText={originalText}
                points={points}
                clauses={clauses}
                flags={flags}
                justAddedId={justAddedId}
                replyText={replyText}
                replySummary={replySummary}
                threadAnalysis={threadAnalysis}
                onImportReply={(reply, customPoints) => handleImportReply(reply, false, customPoints)}
                canUndoReply={replyUndo !== null}
                onUndoReply={handleUndoReply}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
                onAdd={handleAdd}
                onDownloadPdf={() => void handleDownloadPdf()}
                onBack={() => go("new")}
                onContinue={() => go("brief")}
              />
            ) : null}

            {page === "brief" ? (
              <BriefPage
                brief={brief}
                onEditBrief={handleEditBrief}
                checklist={checklistGroups}
                toConfirm={toConfirm}
                included={included}
                onToggle={(key) => setIncluded((current) => ({ ...current, [key]: !(current[key] ?? true) }))}
                copied={copied}
                copyFailed={copyFailed}
                onCopy={(value, key) => void handleCopy(value, key)}
                allText={allText}
                threadAnalysis={threadAnalysis}
                lang={outputLang}
                onChangeLang={setOutputLang}
                onDownloadPdf={() => void handleDownloadPdf()}
                proposalVersion={proposalVersion}
                lastProposalMeta={lastProposalMeta}
                previewProposalData={previewProposalData}
                profile={profile}
                onSaveProfile={handleSaveProfile}
                onGenerateProposalPdf={() => void handleGenerateProposalPdf()}
                onBuildSnapshotLink={handleBuildSnapshotLink}
                onBack={() => go("review")}
                onContinue={() => go("ask")}
              />
            ) : null}

            {page === "ask" ? (
              <AskClientPage
                message={askMessage}
                email={askEmail}
                questions={asks}
                pdfData={pdfData}
                lang={outputLang}
                onChangeLang={setOutputLang}
                copied={copied}
                copyFailed={copyFailed}
                onCopy={(value, key) => void handleCopy(value, key)}
                onImportReply={(reply) => handleImportReply(reply, true)}
                onBack={() => go("brief")}
                onStartNew={startNew}
              />
            ) : null}

            {page === "history" ? (
              <HistoryPage
                entries={history}
                onOpen={openHistoryEntry}
                onDelete={(id) => setHistory((current) => current.filter((entry) => entry.id !== id))}
                onClearHistory={() => setHistory([])}
                onNewBrief={startNew}
                onExportBackup={handleExportBackup}
                onImportBackup={handleImportBackup}
              />
            ) : null}
          </div>
        </div>

        {page !== "history" ? (
          <div className="mt-16 grid grid-cols-12 gap-8 border-t border-line pt-4">
            <p className="col-span-12 text-small text-muted md:col-span-8">
              BriefReady never invents a requirement: no quote, no Confirmed.
            </p>
            {hasAnalysis ? (
              <p className="col-span-12 text-small tabular-nums text-muted md:col-span-4 md:text-right">
                {`Score ${score}/100 · ${readiness.status} · Risk ${risk.level}`}
              </p>
            ) : null}
          </div>
        ) : null}
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-4 md:px-8">
          <p className="inline-flex items-center gap-2 text-small text-muted">
            <BrandMark className="h-3.5 w-auto shrink-0" />
            <span>Workspace &middot; Team Axovent (Samarth Kulkarni &amp; Nagaraj Kamatagi)</span>
          </p>
          <p className="text-small text-muted">Briefs are saved in this browser only. No account, nothing leaves the page.</p>
        </div>
      </footer>

      {hasAnalysis ? (
        <PrintReport
          lang={outputLang}
          request={originalText}
          date={new Date(savedAt).toLocaleDateString()}
          score={score}
          scoreLabel={readiness.status}
          risk={risk}
          points={points}
          brief={brief}
          checklist={filteredChecklistGroups}
          questions={questions}
        />
      ) : null}
      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
