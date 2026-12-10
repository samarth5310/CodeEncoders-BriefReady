import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import App from "../../App";
import { PrintReport } from "../PrintReport";
import { NewBriefPage } from "../../pages/NewBriefPage";
import { ReviewPage } from "../../pages/ReviewPage";
import { BriefPage } from "../../pages/BriefPage";
import {
  AskClientPage,
  buildWhatsAppUrl,
  cleanIndianMobile,
  isValidIndianMobile,
  shareBriefPdfAction,
} from "../../pages/AskClientPage";
import { HistoryPage } from "../../pages/HistoryPage";
import { PointCard } from "../../ui/PointCard";
import { ScoreRing, RiskBadge } from "../../ui/ScoreRing";
import { Button, PrimaryButton, SecondaryButton } from "../../ui/Button";
import { Pill, EmptyState } from "../../ui/Card";
import { Stepper } from "../../ui/Stepper";
import { ThemeToggle } from "../../ui/ThemeToggle";
import { analyse } from "../../engine/classify";
import { generateBrief, generateChecklistGroups, generateQuestions } from "../../engine/generate";
import {
  detectRedFlags,
  generateAskEmail,
  generateAskMessage,
  openQuestions,
  readinessLabel,
  readinessScore,
  scopeRisk,
} from "../../engine/insights";
import type { HistoryEntry } from "../../engine/insights";

const render = (element: Parameters<typeof renderToString>[0]) =>
  renderToString(element).replace(/<!-- -->/g, "");

const noop = () => undefined;
const WORKED = "Build a modern website quickly";
const { points, originalText } = analyse(WORKED);
const brief = generateBrief(points);

describe("app shell", () => {
  const html = render(createElement(App));

  it("opens on New Brief only", () => {
    expect(html).toContain("New Brief");
    expect(html).toContain("Paste a vague client request. Get an honest brief.");
    expect(html).toContain("0/5000 characters");
    expect(html).toContain("Analyse my request");
    expect(html).not.toContain("Suggested Brief");
    expect(html).not.toContain("Red Flags");
  });

  it("renders the sidebar nav, workspace label and the 4-step stepper", () => {
    for (const label of ["Review", "Brief", "Ask Client", "My Briefs", "Workspace"]) {
      expect(html).toContain(label);
    }
    expect(html).toContain('aria-label="Brief progress"');
    for (const step of ["Paste", "Review", "Send"]) {
      expect(html).toContain(step);
    }
    expect(html).toContain('aria-current="step"');
  });
});

describe("NewBriefPage", () => {
  const html = render(
    createElement(NewBriefPage, {
      text: "",
      error: null,
      onChange: noop,
      onClear: noop,
      onAnalyse: noop,
      onRunDemo: noop,
      onHome: noop,
    }),
  );

  it("has the four sample chips and the clear button, no review content", () => {
    for (const label of ["Website", "SaaS", "Landing", "E-commerce"]) {
      expect(html).toContain(label);
    }
    expect(html).toContain("Clear");
    expect(html).not.toContain("Brief readiness");
    expect(html).not.toContain("No quote, no Confirmed.");
    expect(html).not.toContain("Relabel");
    expect(html).toContain("0/5000 characters");
    expect(html).toContain("Run Demo 1");
    expect(html).toContain("min-h-[240px]");
  });
});

describe("ReviewPage", () => {
  const html = render(
    createElement(ReviewPage, {
      originalText,
      points,
      clauses: [originalText],
      flags: detectRedFlags(originalText),
      justAddedId: null,
      onUpdate: noop,
      onDelete: noop,
      onAdd: noop,
      onDownloadPdf: noop,
      onBack: noop,
      onContinue: noop,
    }),
  );

  it("shows score under 35, High risk, 1 / 2 / 4+ counts", () => {
    expect(readinessScore(points)).toBeLessThan(35);
    expect(html).toContain('aria-valuenow="17"');
    expect(html).toContain("Not Ready");
    expect(html).toContain("2 critical decisions unresolved");
    expect(html).toContain("High");
    const confirmed = points.filter((point) => point.label === "confirmed").length;
    const unclear = points.filter((point) => point.label === "unclear").length;
    const missing = points.filter((point) => point.label === "missing").length;
    expect([confirmed, unclear]).toEqual([1, 2]);
    expect(missing).toBeGreaterThanOrEqual(4);
    expect(html).toContain(`>${confirmed}<`);
    expect(html).toContain(`>${unclear}<`);
    expect(html).toContain(`>${missing}<`);
  });

  it("shows the red flags, the grouped points and the footer actions", () => {
    expect(html).toContain("Red Flags");
    expect(html).toContain("\u201cquickly\u201d");
    expect(html).toContain("\u201cwebsite\u201d");
    expect(html).toContain("+ Add a point");
    expect(html).toContain("Download PDF");
    expect(html).toContain("Continue to Brief");
    expect(html).not.toContain("Suggested Brief");
  });

  it("shows an empty state with no analysis", () => {
    const empty = render(
      createElement(ReviewPage, {
        originalText: "",
        points: [],
        clauses: [],
        flags: [],
        justAddedId: null,
        onUpdate: noop,
        onDelete: noop,
        onAdd: noop,
        onDownloadPdf: noop,
        onBack: noop,
        onContinue: noop,
      }),
    );
    expect(empty).toContain("Paste a request first");
    expect(empty).toContain("Go to New Brief");
  });
});

describe("BriefPage", () => {
  const html = render(
    createElement(BriefPage, {
      brief,
      onEditBrief: noop,
      checklist: generateChecklistGroups(points),
      toConfirm: points.filter((point) => point.label === "missing"),
      included: {},
      onToggle: noop,
      copied: null,
      copyFailed: null,
      onCopy: noop,
      allText: brief,
      onDownloadPdf: noop,
      onBack: noop,
      onContinue: noop,
    }),
  );

  it("shows the brief, both lists and the three buttons", () => {
    expect(html).toContain("Suggested Brief");
    expect(html).toContain("To Be Confirmed");
    expect(html).toContain("Included");
    expect(html).toContain("Not Included Until Confirmed");
    expect(html).toContain("Anything in Not Included is out of scope for the quote.");
    expect(html).toContain("Copy Brief");
    expect(html).toContain("Copy All");
    expect(html).toContain("Download PDF");
    expect(html).toContain("Continue to Ask Client");
    expect(html).not.toContain("Red Flags");

    const copiedHtml = render(
      createElement(BriefPage, {
        brief,
        onEditBrief: noop,
        checklist: generateChecklistGroups(points),
        toConfirm: points.filter((point) => point.label === "missing"),
        included: {},
        onToggle: noop,
        copied: "brief",
        copyFailed: null,
        onCopy: noop,
        allText: brief,
        onDownloadPdf: noop,
        onBack: noop,
        onContinue: noop,
      }),
    );
    expect(copiedHtml).toContain("Copied to clipboard.");
  });
});

describe("AskClientPage", () => {
  it("shows the WhatsApp preview, P0 first and no invented questions", () => {
    const asks = openQuestions(points);
    const pdfData = {
      request: originalText,
      date: "2026-12-10",
      score: readinessScore(points),
      scoreLabel: readinessLabel(readinessScore(points)),
      risk: scopeRisk(points),
      flags: detectRedFlags(originalText),
      points,
      brief,
      checklist: generateChecklistGroups(points),
      questions: asks,
    };
    const html = render(
      createElement(AskClientPage, {
        message: generateAskMessage(points),
        email: generateAskEmail(points),
        questions: asks,
        pdfData,
        copied: null,
        copyFailed: null,
        onCopy: noop,
        onBack: noop,
        onStartNew: noop,
      }),
    );
    expect(html).toContain("WhatsApp message preview");
    expect(html).toContain("Email preview");
    expect(html).toContain("Client WhatsApp number");
    expect(html).toContain("+91");
    expect(html).toContain("Open in WhatsApp");
    expect(html).toContain("Share Brief PDF");
    expect(html).toContain("Opens WhatsApp Web / App with the message ready. You press Send.");
    expect(html).toContain("P0");
    expect(asks[0].priority).toBe("P0");
    expect(html).toContain("Copy for WhatsApp");
    expect(html).toContain("Copy for Email");
    expect(html).toContain("Start New Brief");
    expect(html).not.toContain("Suggested Brief");
  });

  it("cleans Indian mobile numbers and builds wa.me URLs consistently", () => {
    const msg = generateAskMessage(points);
    const expected = buildWhatsAppUrl("9876543210", msg);
    expect(expected).toMatch(/^https:\/\/wa\.me\/919876543210\?text=Hi!%20Thanks/);
    expect(buildWhatsAppUrl("09876543210", msg)).toBe(expected);
    expect(buildWhatsAppUrl("+91 98765 43210", msg)).toBe(expected);
    expect(buildWhatsAppUrl("98765-43210", msg)).toBe(expected);
    expect(cleanIndianMobile("+91 98765 43210")).toBe("9876543210");
  });

  it("rejects invalid or empty mobile numbers", () => {
    const msg = generateAskMessage(points);
    for (const bad of ["12345", "98765", "", "5876543210"]) {
      expect(isValidIndianMobile(bad)).toBe(false);
      expect(buildWhatsAppUrl(bad, msg)).toBeNull();
    }
  });

  it("shares PDF file via Web Share API when supported, and falls back to download + wa.me on desktop", async () => {
    const asks = openQuestions(points);
    const pdfData = {
      request: originalText,
      date: "2026-12-10",
      score: readinessScore(points),
      scoreLabel: readinessLabel(readinessScore(points)),
      risk: scopeRisk(points),
      flags: detectRedFlags(originalText),
      points,
      brief,
      checklist: generateChecklistGroups(points),
      questions: asks,
    };

    const shareMock = vi.fn().mockResolvedValue(undefined);
    const canShareMock = vi.fn().mockReturnValue(true);
    vi.stubGlobal("navigator", { canShare: canShareMock, share: shareMock });

    const mobileResult = await shareBriefPdfAction(pdfData, "9876543210");
    expect(mobileResult.mode).toBe("shared");
    expect(shareMock).toHaveBeenCalledTimes(1);
    const shareArg = shareMock.mock.calls[0][0] as { files: File[] };
    expect(shareArg.files[0].name).toBe("BriefReady-Brief.pdf");

    vi.unstubAllGlobals();

    const openMock = vi.fn();
    vi.stubGlobal("navigator", {});
    vi.stubGlobal("window", { open: openMock });
    // jsPDF.save() touches document in browser; stub minimal anchor click if needed
    vi.stubGlobal("document", {
      createElement: () => ({ click: noop, setAttribute: noop, style: {} }),
      body: { appendChild: noop, removeChild: noop },
    });

    const desktopResult = await shareBriefPdfAction(pdfData, "+91 98765 43210");
    expect(desktopResult.mode).toBe("downloaded");
    expect(openMock).toHaveBeenCalledWith(
      expect.stringMatching(/^https:\/\/wa\.me\/919876543210\?text=/),
      "_blank",
      "noopener,noreferrer",
    );

    vi.unstubAllGlobals();
  });

  it("renders PrintReport in Kannada with localized headings while keeping original English quotes", () => {
    const html = render(
      createElement(PrintReport, {
        lang: "kn",
        request: originalText,
        date: "2026-12-10",
        score: readinessScore(points),
        scoreLabel: readinessLabel(readinessScore(points)),
        risk: scopeRisk(points),
        points,
        brief,
        checklist: generateChecklistGroups(points),
        questions: generateQuestions(points, "kn"),
      }),
    );
    expect(html).toContain("Brief (ಕನ್ನಡ)");
    expect(html).toContain("ದೃಢಪಟ್ಟಿದೆ");
    expect(html).toContain("ಅಸ್ಪಷ್ಟ");
    expect(html).toContain("ಲಭ್ಯವಿಲ್ಲ");
    expect(html).toContain("ಸೂಚಿಸಿದ ಬ್ರೀಫ್");
    expect(html).toContain("ಡೆಲಿವರಬಲ್ಸ್ ಪರಿಶೀಲನಾ ಪಟ್ಟಿ");
    expect(html).toContain("ಕ್ಲೈಂಟ್‌ಗಾಗಿ ಪ್ರಶ್ನೆಗಳು");
    expect(html).toContain("Build a modern website quickly");
    expect(html).toContain("&quot;website&quot;");
    expect(html).toContain("&quot;quickly&quot;");

    const enHtml = render(
      createElement(PrintReport, {
        lang: "en",
        request: originalText,
        date: "2026-12-10",
        score: readinessScore(points),
        scoreLabel: readinessLabel(readinessScore(points)),
        risk: scopeRisk(points),
        points,
        brief,
        checklist: generateChecklistGroups(points),
        questions: generateQuestions(points, "en"),
      }),
    );
    expect(enHtml).toContain("Brief (English)");
    expect(enHtml).toContain("Confirmed (1)");
  });

  it("builds a Hindi wa.me URL when Hindi language message is selected", () => {
    const hiMsg = generateAskMessage(points, "hi");
    const url = buildWhatsAppUrl("9876543210", hiMsg);
    expect(url).toContain("https://wa.me/919876543210?text=");
    expect(decodeURIComponent(url ?? "")).toContain("इस प्रोजेक्ट की समय सीमा क्या है?");
  });
});

describe("HistoryPage", () => {
  const entry: HistoryEntry = {
    id: "1",
    savedAt: new Date().toISOString(),
    request: `${WORKED} and a much longer tail so the row preview has to be shortened by the page itself`,
    points,
  };

  it("lists score, risk, date and Open / Delete", () => {
    const html = render(createElement(HistoryPage, { entries: [entry], onOpen: noop, onDelete: noop, onClearHistory: noop, onNewBrief: noop }));
    expect(html).toContain("My Briefs");
    expect(html).toContain("Score 17/100");
    expect(html).toContain("Risk High");
    expect(html).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    expect(html).toContain("Open");
    expect(html).toContain("Delete");
    expect(html).toContain("Clear History");
    expect(html).toContain(`>${entry.request.slice(0, 60)}...<`);
  });

  it("shows an empty state when there is no history", () => {
    const html = render(createElement(HistoryPage, { entries: [], onOpen: noop, onDelete: noop, onClearHistory: noop, onNewBrief: noop }));
    expect(html).toContain("No briefs yet");
    expect(html).toContain("Paste a request");
  });
});

describe("design-system components", () => {
  it("renders each button variant from the single button style", () => {
    expect(render(createElement(PrimaryButton, { onClick: noop, children: "Go" }))).toContain("btn-primary");
    expect(render(createElement(SecondaryButton, { onClick: noop, children: "Back" }))).toContain("btn-secondary");
    expect(render(createElement(Button, { variant: "success", children: "Copy for WhatsApp" }))).toContain("btn-success");
    expect(render(createElement(Button, { variant: "quiet", children: "Next" }))).toContain("btn-quiet");
    expect(
      render(createElement(PrimaryButton, { disabled: true, onClick: noop, children: "Continue to Brief" })),
    ).toContain("disabled");
  });
  it("wraps the app in a themed page surface, not a hard-coded colour", () => {
    const html = render(createElement(App));
    expect(html).toContain('class="page min-h-dvh flex flex-col"');
    expect(html).toContain('class="masthead no-print"');
    expect(html).not.toContain("background:var(--white)");
  });

  it("offers a dark mode toggle with an accessible name", () => {
    const html = render(createElement(App));
    expect(html).toContain("Current: Light mode (click for Dark)");
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain("What&#x27;s new in Round 2");
    expect(render(createElement(ThemeToggle, { theme: "dark", onToggle: noop }))).toContain(
      "Current: Dark mode (click for Light)",
    );
  });

  it("renders the score ring, risk badge, pill and empty state", () => {
    const score = readinessScore(points);
    expect(render(createElement(ScoreRing, { score, label: readinessLabel(score) }))).toContain('role="progressbar"');
    expect(render(createElement(RiskBadge, { level: scopeRisk(points).level, reason: scopeRisk(points).reason }))).toContain("High");
    const pill = render(createElement(Pill, { label: "missing", count: 3 }));
    expect(pill).toContain("Missing");
    expect(pill).toContain("3");
    expect(render(createElement(EmptyState, { title: "Nothing here", body: "Body text" }))).toContain("Nothing here");
  });

  it("marks completed stepper steps and locks future ones without an analysis", () => {
    const html = render(createElement(Stepper, { page: "brief", hasAnalysis: true, onStep: noop }));
    expect(html).toContain("\u2713");
    expect(html).toContain('aria-current="step"');
    const locked = render(createElement(Stepper, { page: "new", hasAnalysis: false, onStep: noop }));
    expect(locked).toContain("disabled");
  });

  it("renders a point card with quote, label and the relabel controls", () => {
    const html = render(
      createElement(PointCard, { point: points[0], originalText, clauses: [originalText], onChange: noop, onDelete: noop }),
    );
    expect(html).toContain("Relabel unclear");
    expect(html).toContain("chip chip-active\">Relabel confirmed");
    expect(html).toContain("Edit");
    expect(html).toContain("Delete");
  });

  it("keeps the generator honest", () => {
    expect(brief).toContain('Deliverable: Website [quote: "website"]');
    expect(brief).toContain("Budget: To Be Confirmed");
    expect(generateQuestions(points)).toContain("1. How many pages do you need");
  });
});
