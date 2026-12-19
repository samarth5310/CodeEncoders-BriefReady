import { useEffect } from "react";
import {
  BRIEF_I18N,
  translateCategory,
  translatePointTitle,
  translateRiskLevel,
  translateScoreLabel,
} from "../i18n/brief";
import type { ProposalData } from "../engine/proposal";
import { BrandMark } from "./BrandLogo";
import { PrimaryButton, SecondaryButton } from "./Button";

interface ProposalPreviewModalProps {
  data: ProposalData;
  onClose: () => void;
  onDownloadPdf: () => void;
}

export function ProposalPreviewModal({ data, onClose, onDownloadPdf }: ProposalPreviewModalProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const lang = data.language;
  const t = BRIEF_I18N[lang];
  const dateText = new Date(data.generatedAt).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const commercialRows: Array<{ label: string; value: string; quote: string }> = [];
  if (data.budget) commercialRows.push({ label: t.budgetLabel, value: data.budget.amountText, quote: data.budget.quote });
  if (data.deadline) commercialRows.push({ label: t.deadlineLabel, value: data.deadline.dateText, quote: data.deadline.quote });
  if (data.content) commercialRows.push({ label: t.contentProvidedBy, value: data.content.text, quote: data.content.quote });
  if (data.revisions) commercialRows.push({ label: t.revisionsLabel, value: data.revisions.text, quote: data.revisions.quote });
  if (data.approval) commercialRows.push({ label: t.approvalLabel, value: data.approval.text, quote: data.approval.quote });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${data.clientTitle} Proposal Preview`}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:p-8"
    >
      <div className="w-full max-w-3xl border border-black bg-page p-6 shadow-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <p className="eyebrow">
            {t.previewProposal} &middot; {t.langName}
          </p>
          <div className="flex flex-wrap gap-2">
            <PrimaryButton className="min-h-[36px] px-4 text-small" onClick={onDownloadPdf}>
              {t.generateProposalPdf} (v{data.version})
            </PrimaryButton>
            <SecondaryButton className="min-h-[36px] px-3 text-small" onClick={onClose}>
              Close
            </SecondaryButton>
          </div>
        </div>

        {/* 1. Optional Freelancer / Studio Header */}
        {data.profile ? (
          <div className="mt-5 flex items-center gap-3 border-b border-line pb-4">
            {data.profile.logoDataUrl ? (
              <img
                src={data.profile.logoDataUrl}
                alt="Studio logo"
                className="h-10 w-10 shrink-0 object-contain"
              />
            ) : null}
            <div>
              {data.profile.name ? <p className="text-h2 text-ink">{data.profile.name}</p> : null}
              {data.profile.tagline ? <p className="text-small text-muted">{data.profile.tagline}</p> : null}
              {data.profile.contact ? <p className="text-small text-muted">{data.profile.contact}</p> : null}
            </div>
          </div>
        ) : null}

        {/* 2 & 3. Title + Date + Version */}
        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-black pb-3">
          <h2 className="text-h1 text-ink">
            {data.clientTitle} &mdash; {t.proposalTitle}
          </h2>
          <p className="text-small text-muted">
            {dateText} &middot; {t.proposalVersionLabel} v{data.version}
          </p>
        </div>

        {/* 4. Confirmed Scope */}
        <section className="mt-6">
          <h3 className="border-b border-black pb-1 text-h2 text-ink">{t.confirmedScopeHeading}</h3>
          {data.scope.length === 0 ? (
            <p className="mt-2 text-body text-muted">{t.noConfirmedScopeYet}</p>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {data.scope.map((item, idx) => (
                <li key={`${item.category}-${idx}`} className="py-2">
                  <p className="text-body font-medium text-ink">
                    {translateCategory(item.category, lang)}: {translatePointTitle(item.label, lang)}
                  </p>
                  <p className="text-small text-muted">&ldquo;{item.quote}&rdquo;</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 5. Commercial Terms (Confirmed Only) */}
        {commercialRows.length > 0 ? (
          <section className="mt-6">
            <h3 className="border-b border-black pb-1 text-h2 text-ink">{t.commercialTermsHeading}</h3>
            <ul className="mt-2 divide-y divide-line">
              {commercialRows.map((row, idx) => (
                <li key={`${row.label}-${idx}`} className="py-2">
                  <p className="text-body font-medium text-ink">
                    {row.label}: {translatePointTitle(row.value, lang)}
                  </p>
                  <p className="text-small text-muted">&ldquo;{row.quote}&rdquo;</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* 6. Out-of-Scope Lock */}
        <section className="mt-6 border border-badline bg-badbg p-4">
          <h3 className="text-h2 text-bad">{t.outOfScopeLockHeading}</h3>
          <p className="mt-1 text-small text-ink">{t.outOfScopeLockClause}</p>
          {data.outOfScope.length === 0 ? (
            <p className="mt-2 text-body text-ink">{t.nothingOutOfScope}</p>
          ) : (
            <ul className="mt-2 divide-y divide-line border-t border-badline">
              {data.outOfScope.map((item, idx) => (
                <li key={`${item.category}-${idx}`} className="flex items-center justify-between gap-2 py-1.5 text-body text-ink">
                  <span>{translatePointTitle(item.label, lang)}</span>
                  <span className="tag shrink-0 border-badline text-bad">
                    {item.status === "unclear" ? t.unclear : t.missing}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 7. Readiness at Quoting */}
        <div className="mt-5 border border-line bg-surface px-4 py-3 text-small font-medium text-ink">
          {t.readinessWhenQuoted}: {data.readiness.score}/100 &middot;{" "}
          {translateScoreLabel(data.readiness.status as "Ready to quote" | "Needs Clarification" | "Not Ready", lang)}{" "}
          &middot; {translateRiskLevel(data.readiness.risk as "Low" | "Medium" | "High", lang)} {t.risk}
        </div>

        {/* 7.5 Open Questions */}
        {data.openQuestions && data.openQuestions.length > 0 ? (
          <section className="mt-6">
            <h3 className="border-b border-black pb-1 text-h2 text-ink">{t.questionsForClient}</h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-small text-ink">
              {data.openQuestions.map((q, idx) => (
                <li key={idx}>{q}</li>
              ))}
            </ol>
          </section>
        ) : null}

        {/* 8. Sign-Off Block */}
        <section className="mt-6 border-t border-black pt-4">
          <h3 className="text-body font-semibold text-ink">{t.signOffHeading}</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="border-b border-ink pb-8 text-small text-muted">{t.signOffName}</div>
            <div className="border-b border-ink pb-8 text-small text-muted">{t.signOffDate}</div>
            <div className="border-b border-ink pb-8 text-small text-muted">{t.signOffApproved}</div>
          </div>
        </section>

        {/* 9. Footer */}
        <div className="mt-6 flex items-center justify-between border-t border-line pt-3 text-small text-muted">
          <span className="inline-flex items-center gap-2">
            <BrandMark className="h-3.5 w-auto shrink-0" />
            <span>
              {t.generatedWithBriefReady} &middot; {t.proposalVersionLabel} v{data.version} &middot; {dateText}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
