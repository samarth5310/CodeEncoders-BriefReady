import { useState } from "react";
import type { PdfReportData } from "../engine/exportPdf";
import type { OpenQuestion } from "../engine/insights";
import { BRIEF_I18N, OUTPUT_LANGUAGES, type OutputLang } from "../i18n/brief";
import { PageHeader } from "../ui/Card";
import { Button, PrimaryButton, SecondaryButton } from "../ui/Button";
import { PageActions } from "../ui/Stepper";

interface AskClientPageProps {
  message: string;
  email: string;
  questions: OpenQuestion[];
  pdfData?: PdfReportData;
  lang?: OutputLang;
  onChangeLang?: (lang: OutputLang) => void;
  onImportReply?: (reply: string) => void;
  copied: string | null;
  copyFailed: string | null;
  onCopy: (value: string, key: string) => void;
  onBack: () => void;
  onStartNew: () => void;
}

const PRIORITY_TEXT: Record<string, string> = {
  P0: "Must ask before quoting",
  P1: "Ask before starting",
  P2: "Nice to settle early",
};

const INDIAN_MOBILE_RE = /^[6-9]\d{9}$/;
const WA_MAX_CHARS = 900;
const MOBILE_ERROR = "Enter a valid 10-digit Indian mobile number";
const PDF_WA_TEXT = "Hi! I have attached the brief PDF, please check it.";

export function cleanIndianMobile(raw: string): string {
  let cleaned = raw.replace(/[\s-]+/g, "");
  if (cleaned.startsWith("+91")) {
    cleaned = cleaned.slice(3);
  } else if (cleaned.startsWith("91") && cleaned.length > 10) {
    cleaned = cleaned.slice(2);
  }
  cleaned = cleaned.replace(/^0+/, "");
  return cleaned.replace(/\D/g, "");
}

export function isValidIndianMobile(raw: string): boolean {
  return INDIAN_MOBILE_RE.test(cleanIndianMobile(raw));
}

export function trimWhatsAppMessage(message: string, maxChars = WA_MAX_CHARS): string {
  if (message.length <= maxChars) return message;
  return `${message.slice(0, maxChars - 3).trimEnd()}...`;
}

export function buildWhatsAppUrl(rawNumber: string, message: string): string | null {
  const cleanNumber = cleanIndianMobile(rawNumber);
  if (!INDIAN_MOBILE_RE.test(cleanNumber)) return null;
  const text = trimWhatsAppMessage(message);
  return `https://wa.me/91${cleanNumber}?text=${encodeURIComponent(text)}`;
}

export async function shareBriefPdfAction(
  pdfData: PdfReportData,
  rawNumber: string,
): Promise<{ mode: "shared" | "downloaded" | "cancelled" }> {
  const { buildBriefPdfBlob, downloadPdfBlob } = await import("../engine/exportPdf");
  const blob = await buildBriefPdfBlob(pdfData);
  const file = new File([blob], "BriefReady-Brief.pdf", { type: "application/pdf" });

  if (typeof navigator !== "undefined" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: "BriefReady Brief",
        text: "Your brief from BriefReady",
      });
      return { mode: "shared" };
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return { mode: "cancelled" };
      }
      // Fall through to desktop download + wa.me if share failed
    }
  }

  downloadPdfBlob(blob, "BriefReady-Brief.pdf");
  const cleanNumber = cleanIndianMobile(rawNumber);
  const waUrl = INDIAN_MOBILE_RE.test(cleanNumber)
    ? `https://wa.me/91${cleanNumber}?text=${encodeURIComponent(PDF_WA_TEXT)}`
    : `https://wa.me/?text=${encodeURIComponent(PDF_WA_TEXT)}`;
  window.open(waUrl, "_blank", "noopener,noreferrer");
  return { mode: "downloaded" };
}

function WhatsAppIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor">
      <path d="M12.04 2a9.94 9.94 0 0 0-8.48 15.16L2 22l4.98-1.52A9.94 9.94 0 1 0 12.04 2Zm5.78 14.08c-.24.68-1.4 1.3-1.95 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.02-1.3-4.99-4.35-5.14-4.55-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.6-.38.8-.38h.58c.18 0 .43-.07.67.51.24.58.84 2.04.91 2.19.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.45.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.01 2.1 1.33 2.4 1.48.3.15.48.13.66-.08.18-.21.75-.88.95-1.18.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.08.12.08.7-.16 1.38Z" />
    </svg>
  );
}

export function AskClientPage({
  message,
  email,
  questions,
  pdfData,
  lang = "en",
  onChangeLang,
  onImportReply,
  copied,
  copyFailed,
  onCopy,
  onBack,
  onStartNew,
}: AskClientPageProps) {
  const [phoneInput, setPhoneInput] = useState("");
  const [touched, setTouched] = useState(false);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const t = BRIEF_I18N[lang];
  const top = questions.slice(0, 5);

  const cleanNumber = cleanIndianMobile(phoneInput);
  const validNumber = INDIAN_MOBILE_RE.test(cleanNumber);
  const showNumberError = (touched || phoneInput.length > 0) && !validNumber;
  const whatsAppUrl = buildWhatsAppUrl(phoneInput, message);

  const handleOpenWhatsApp = () => {
    setTouched(true);
    if (!whatsAppUrl) return;
    window.open(whatsAppUrl, "_blank", "noopener,noreferrer");
  };

  const handleSharePdf = async () => {
    if (!pdfData) return;
    setPdfNotice(null);
    const result = await shareBriefPdfAction(pdfData, phoneInput);
    if (result.mode === "downloaded") {
      setPdfNotice(t.pdfAttachNote);
    }
  };

  const subtitle =
    top.length === 0
      ? "Every point is confirmed - no open questions right now."
      : top.length === 1
        ? "The 1 question that matters, ready to paste into WhatsApp or an email."
        : top.length < 5
          ? `The ${top.length} questions that matter, ready to paste into WhatsApp or an email.`
          : "The five questions that matter, ready to paste into WhatsApp or an email.";

  return (
    <div>
      <PageHeader
        title="Ask Client"
        subtitle={subtitle}
        actions={
          onChangeLang ? (
            <div role="group" aria-label="Output language" className="flex flex-wrap gap-1.5">
              {OUTPUT_LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  aria-pressed={lang === item.code}
                  onClick={() => onChangeLang(item.code)}
                  className={`min-h-[40px] px-3 text-small font-medium ${
                    lang === item.code ? "chip chip-active" : "chip"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          ) : null
        }
      />

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-12 md:col-span-6">
          <h2 className="border-t border-black pt-4 text-h2">WhatsApp message preview</h2>
          <p className="mt-2 text-small text-muted">P0 questions first. No invented questions.</p>
          {top.length === 0 ? (
            <p className="mt-3 text-body text-muted">{t.noOpenQuestions}</p>
          ) : (
            <ol className="mt-4 divide-y divide-line border-y border-line">
              {top.map((item, index) => (
                <li key={`${item.priority}-${index}`} className="flex items-start gap-3 py-2 text-body text-ink">
                  <span
                    className={`mt-0.5 shrink-0 border px-1.5 text-small font-medium ${
                      item.priority === "P0"
                        ? "border-badline text-bad"
                        : item.priority === "P1"
                          ? "border-warnline text-warn"
                          : "border-line text-muted"
                    }`}
                    title={PRIORITY_TEXT[item.priority]}
                  >
                    {item.priority}
                  </span>
                  <span>
                    <span className="tabular-nums text-muted">{String(index + 1).padStart(2, "0")} </span>
                    {item.question}
                  </span>
                </li>
              ))}
            </ol>
          )}
          <pre className="mt-4 overflow-x-auto whitespace-pre-wrap break-words border border-line bg-page p-4 text-small text-ink">
            {message}
          </pre>
        </div>

        <div className="col-span-12 md:col-span-6">
          <h2 className="border-t border-black pt-4 text-h2">Email preview</h2>
          <p className="mt-2 text-small text-muted">Same questions, with a subject line.</p>
          <pre className="mt-4 overflow-x-auto whitespace-pre-wrap break-words border border-line bg-page p-4 text-small text-ink">
            {email}
          </pre>

          <div className="mt-6 border border-line bg-surface p-4">
            <label htmlFor="client-whatsapp-number" className="eyebrow block">
              Client WhatsApp number
            </label>
            <div className="mt-2 flex items-stretch">
              <span className="inline-flex shrink-0 items-center border border-r-0 border-ink bg-page px-3 text-body font-medium text-muted">
                +91
              </span>
              <input
                id="client-whatsapp-number"
                type="tel"
                inputMode="numeric"
                maxLength={18}
                placeholder="98765 43210"
                value={phoneInput}
                onChange={(event) => {
                  setTouched(true);
                  setPhoneInput(cleanIndianMobile(event.target.value).slice(0, 10));
                }}
                onPaste={(event) => {
                  event.preventDefault();
                  setTouched(true);
                  const pasted = event.clipboardData.getData("text");
                  setPhoneInput(cleanIndianMobile(pasted).slice(0, 10));
                }}
                onBlur={() => setTouched(true)}
                aria-invalid={showNumberError}
                aria-describedby="whatsapp-number-hint"
                className="field min-w-0 flex-1 py-2.5"
              />
            </div>
            {showNumberError ? (
              <p role="alert" className="mt-2 text-small text-bad">
                {MOBILE_ERROR}
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!validNumber}
                onClick={handleOpenWhatsApp}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-[#15803D] bg-[#15803D] px-6 text-body font-medium text-white transition-colors hover:border-[#166534] hover:bg-[#166534] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <WhatsAppIcon />
                Open in WhatsApp
              </button>
              {pdfData ? (
                <SecondaryButton onClick={() => void handleSharePdf()}>
                  Share Brief PDF
                </SecondaryButton>
              ) : null}
            </div>
            <p id="whatsapp-number-hint" className="mt-2 text-small text-muted">
              {t.whatsappHelperNote}
            </p>
            {pdfNotice ? (
              <p role="status" className="mt-3 border-l-2 border-ink bg-page px-3 py-2 text-small text-ink">
                {pdfNotice}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button variant="success" onClick={() => onCopy(message, "whatsapp")}>
          {copied === "whatsapp" ? "Copied" : "Copy for WhatsApp"}
        </Button>
        <SecondaryButton onClick={() => onCopy(email, "email")}>
          {copied === "email" ? "Copied" : "Copy for Email"}
        </SecondaryButton>
      </div>
      {copyFailed === "whatsapp" || copyFailed === "email" ? (
        <p role="alert" className="mt-2 text-small text-bad">
          Copy failed - select the message above and press Ctrl+C (or Cmd+C).
        </p>
      ) : null}

      {onImportReply ? (
        <section className="mt-8 border border-line bg-surface p-4">
          <p className="eyebrow">Got a reply?</p>
          <p className="mt-1 text-body font-medium text-ink">
            Paste the client&apos;s answer to update open points and recalculate the Score
          </p>
          <textarea
            aria-label="Client reply on Ask Client"
            className="field mt-3 min-h-[100px] resize-y py-2 text-small"
            placeholder="Paste the client's WhatsApp or email reply..."
            value={replyDraft}
            onChange={(event) => setReplyDraft(event.target.value)}
          />
          <div className="mt-3">
            <PrimaryButton
              className="min-h-[40px] px-4 text-small"
              disabled={replyDraft.trim().length === 0}
              onClick={() => onImportReply(replyDraft)}
            >
              Import reply &amp; review Score &rarr;
            </PrimaryButton>
          </div>
        </section>
      ) : null}

      <PageActions
        left={<SecondaryButton onClick={onBack}>&larr; Back to Brief</SecondaryButton>}
        right={<PrimaryButton onClick={onStartNew}>Start New Brief</PrimaryButton>}
      />
    </div>
  );
}
