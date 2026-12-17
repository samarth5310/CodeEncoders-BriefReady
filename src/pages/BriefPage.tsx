import type { ReviewPoint } from "../types";
import type { ChecklistGroup } from "../engine/generate";
import { formatThreadDiff, type ThreadAnalysis } from "../engine/thread";
import { BRIEF_I18N, OUTPUT_LANGUAGES, translatePointTitle, type OutputLang } from "../i18n/brief";
import { Card, PageHeader } from "../ui/Card";
import { PrimaryButton, SecondaryButton } from "../ui/Button";
import { PageActions } from "../ui/Stepper";

interface BriefPageProps {
  brief: string;
  onEditBrief: (value: string) => void;
  checklist: ChecklistGroup[];
  toConfirm: ReviewPoint[];
  included: Record<string, boolean>;
  onToggle: (key: string) => void;
  copied: string | null;
  copyFailed: string | null;
  onCopy: (value: string, key: string) => void;
  allText: string;
  threadAnalysis?: ThreadAnalysis | null;
  lang?: OutputLang;
  onChangeLang?: (lang: OutputLang) => void;
  onDownloadPdf: () => void;
  onBack: () => void;
  onContinue: () => void;
}

function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <rect x="7.5" y="7" width="8.5" height="9.5" rx="2" />
      <path d="M13 5.5A1.5 1.5 0 0011.5 4H6.5A2.5 2.5 0 004 6.5v6" />
    </svg>
  );
}

export function BriefPage({
  brief,
  onEditBrief,
  checklist,
  toConfirm,
  included,
  onToggle,
  copied,
  copyFailed,
  onCopy,
  allText,
  threadAnalysis = null,
  lang = "en",
  onChangeLang,
  onDownloadPdf,
  onBack,
  onContinue,
}: BriefPageProps) {
  const deliverables = checklist[0];
  const t = BRIEF_I18N[lang];

  return (
    <div>
      <PageHeader
        title="Brief"
        subtitle={t.briefSubtitle}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {onChangeLang ? (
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
            ) : null}
            <SecondaryButton onClick={onDownloadPdf}>{t.downloadPdf}</SecondaryButton>
          </div>
        }
      />

      <Card>
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 md:col-span-8">
            <h2 className="text-h2">{t.suggestedBrief}</h2>
            <p className="mt-1 text-small text-muted">{t.editableWordingOnly}</p>
            <label htmlFor="brief-text" className="sr-only">
              Suggested brief
            </label>
            <textarea
              id="brief-text"
              className="field mt-4 h-[220px] resize-y font-mono text-small leading-relaxed sm:h-[280px] md:h-[320px]"
              value={brief}
              onChange={(event) => onEditBrief(event.target.value)}
            />
            {copyFailed === "brief" ? (
              <p role="alert" className="mt-2 text-small text-bad">
                Copy failed &mdash; select and copy manually.
              </p>
            ) : null}
          </div>

          <div className="col-span-12 md:col-span-4">
            <p className="eyebrow">{t.included}</p>
            <p className="mt-1 text-small text-muted">{t.confirmedWorkOnly}</p>
            {deliverables && deliverables.items.length > 0 ? (
              <ul className="mt-3 divide-y divide-line border-y border-line">{deliverables.items.map((item, index) => {
                  const key = item.text;
                  const checked = included[key] ?? true;
                  return (
                    <li key={`${item.text}-${index}`} className="flex items-start gap-2 py-2 text-body text-ink">
                      <input
                        id={`include-${index}`}
                        type="checkbox"
                        className="mt-1 h-4 w-4 shrink-0 border border-black accent-black"
                        checked={checked}
                        onChange={() => onToggle(key)}
                      />
                      <label htmlFor={`include-${index}`} className={checked ? "" : "text-muted line-through"}>
                        {item.text}
                        {item.quote ? <span className="text-muted"> &middot; &ldquo;{item.quote}&rdquo;</span> : null}
                      </label>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-body text-muted">{deliverables?.empty ?? "Nothing confirmed yet."}</p>
            )}
            <p className="mt-3 text-small text-muted">{t.tickingChecklistNote}</p>
          </div>
        </div>
      </Card>

      <div className="mt-8 grid grid-cols-12 gap-8">
        <div className="col-span-12 md:col-span-8">
          <h2 className="border-t border-black pt-4 text-h2">{t.notIncludedUntilConfirmed}</h2>
          <p className="mt-2 text-small text-muted">{t.outOfScopeNote}</p>
          {toConfirm.length > 0 ? (
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {toConfirm.map((point) => (
                <li key={point.id} className="flex items-start justify-between gap-2 py-2 text-body text-ink">
                  <span>
                    {translatePointTitle(point.title, lang)}
                    {point.quote ? <span className="text-muted"> &middot; &ldquo;{point.quote}&rdquo;</span> : null}
                  </span>
                  <span className="tag shrink-0 border-badline text-bad">{t.toBeConfirmed}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-body text-muted">{t.none}</p>
          )}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <SecondaryButton onClick={() => onCopy(brief, "brief")}>
          <CopyIcon />
          {copied === "brief" ? "Copied" : t.copyBrief}
        </SecondaryButton>
        <PrimaryButton onClick={() => onCopy(allText, "all")}>
          <CopyIcon />
          {copied === "all" ? "Copied" : t.copyAll}
        </PrimaryButton>
        {copied === "brief" || copied === "all" ? (
          <span role="status" className="text-small font-medium text-ok">
            Copied to clipboard.
          </span>
        ) : null}
      </div>
      <p className="mt-4 text-small text-muted">{t.formulaText}</p>
      {threadAnalysis?.isThread ? (
        <section className="mt-8 border border-line bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <h2 className="text-h2">Versioned Brief Diff ({threadAnalysis.versions.length} turns)</h2>
            <SecondaryButton onClick={() => onCopy(formatThreadDiff(threadAnalysis), "diff")}>
              <CopyIcon />
              {copied === "diff" ? "Copied" : "Copy Diff"}
            </SecondaryButton>
          </div>
          <pre className="mt-4 whitespace-pre-wrap font-mono text-small leading-relaxed text-ink">
            {formatThreadDiff(threadAnalysis)}
          </pre>
        </section>
      ) : null}
      <span className="sr-only" aria-live="polite">
        {copied === "brief" || copied === "all" ? "Copied" : copyFailed === "all" ? "Copy failed" : ""}
      </span>

      <PageActions
        left={<SecondaryButton onClick={onBack}>&larr; Back to Review</SecondaryButton>}
        right={<PrimaryButton onClick={onContinue}>Continue to Ask Client &rarr;</PrimaryButton>}
      />
    </div>
  );
}
