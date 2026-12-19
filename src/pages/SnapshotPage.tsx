import { useState } from "react";
import {
  BRIEF_I18N,
  OUTPUT_LANGUAGES,
  translatePointTitle,
  translateRiskLevel,
  translateScoreLabel,
  type OutputLang,
} from "../i18n/brief";
import type { ReadinessLabel } from "../engine/insights";
import type { SnapshotPayload } from "../engine/snapshot";
import type { ReviewPoint } from "../types";
import { BrandLogo, BrandMark } from "../ui/BrandLogo";
import { PrimaryButton } from "../ui/Button";
import { Card, PageHeader, Pill } from "../ui/Card";
import { PointCard } from "../ui/PointCard";
import { RiskBadge, ScoreRing } from "../ui/ScoreRing";

interface SnapshotPageProps {
  payload: SnapshotPayload | null;
  error: string | null;
  onExitToApp: () => void;
}

function formatSnapshotDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function SnapshotPage({ payload, error, onExitToApp }: SnapshotPageProps) {
  const [lang, setLang] = useState<OutputLang>(payload?.language ?? "en");
  const t = BRIEF_I18N[lang];

  if (error || !payload) {
    return (
      <div className="page min-h-dvh flex flex-col">
        <header className="masthead">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
            <BrandLogo />
            <button type="button" onClick={onExitToApp} className="masthead-link">
              {t.createYourOwnBrief}
            </button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
          <Card>
            <h1 className="text-h1 text-bad">{t.snapshotErrorTitle}</h1>
            <p className="mt-3 text-body text-ink">
              {error ??
                "This link looks incomplete or damaged. Ask the sender to copy it again, or open BriefReady to create your own brief."}
            </p>
            <div className="mt-6">
              <PrimaryButton onClick={onExitToApp}>{t.openBriefReady}</PrimaryButton>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  const formattedDate = formatSnapshotDate(payload.generatedAt);
  const versionLine = payload.proposalSummary
    ? `Snapshot · ${t.proposalVersionLabel} v${payload.proposalSummary.version} · ${formattedDate}`
    : `Snapshot · ${formattedDate}`;

  const confirmedPoints: ReviewPoint[] = payload.confirmed.map((item, idx) => ({
    id: `snap-c-${idx}`,
    category: item.category,
    title: item.label,
    label: "confirmed",
    quote: item.quote,
  }));

  return (
    <div className="page min-h-dvh flex flex-col">
      <header className="masthead">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <BrandLogo />
          <div className="flex flex-wrap items-center gap-3">
            <div role="group" aria-label="Snapshot language" className="flex flex-wrap gap-1.5">
              {OUTPUT_LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  aria-pressed={lang === item.code}
                  onClick={() => setLang(item.code)}
                  className={`min-h-[36px] border px-3 text-small font-medium transition-colors ${
                    lang === item.code ? "chip-active" : "masthead-chip"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={onExitToApp} className="masthead-link">
              {t.createYourOwnBrief}
            </button>
          </div>
        </div>
      </header>

      <div className="border-b border-line bg-surface">
        <div className="mx-auto max-w-5xl px-4 py-2 text-small text-muted sm:px-6">
          Read-only snapshot &middot; Decoded locally in your browser &middot; Nothing stored on any server
        </div>
      </div>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        {payload.proposalSummary?.studio &&
        (payload.proposalSummary.studio.name ||
          payload.proposalSummary.studio.tagline ||
          payload.proposalSummary.studio.contact ||
          payload.proposalSummary.studio.logoDataUrl) ? (
          <div className="mb-6 flex items-start gap-3 border-b border-line pb-4">
            {payload.proposalSummary.studio.logoDataUrl ? (
              <img
                src={payload.proposalSummary.studio.logoDataUrl}
                alt="Studio logo"
                className="h-10 w-10 shrink-0 object-contain"
              />
            ) : null}
            <div>
              {payload.proposalSummary.studio.name ? (
                <p className="text-h2 text-ink">{payload.proposalSummary.studio.name}</p>
              ) : null}
              {payload.proposalSummary.studio.tagline ? (
                <p className="text-small text-muted">{payload.proposalSummary.studio.tagline}</p>
              ) : null}
              {payload.proposalSummary.studio.contact ? (
                <p className="text-small text-muted">{payload.proposalSummary.studio.contact}</p>
              ) : null}
              {payload.proposalSummary.studio.logoOmittedForLength ? (
                <p className="mt-1 text-small text-muted">{t.logoOmittedNote}</p>
              ) : null}
            </div>
          </div>
        ) : null}

        <PageHeader
          title={payload.title}
          subtitle={`${t.snapshotHeading} · ${versionLine}`}
        />

        {payload.trimmed ? (
          <p className="mb-6 border-l-2 border-warnline bg-warnbg px-4 py-2.5 text-small text-ink">
            {t.trimmedQuotesNote}
          </p>
        ) : null}

        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 md:col-span-4">
            <Card>
              <ScoreRing
                score={payload.readiness.score}
                label={
                  translateScoreLabel(
                    payload.readiness.status as ReadinessLabel,
                    lang,
                  ) as ReadinessLabel
                }
              />
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <RiskBadge
                  level={payload.readiness.risk as "Low" | "Medium" | "High"}
                  reason=""
                />
                <span className="text-small text-muted">
                  {translateRiskLevel(payload.readiness.risk as "Low" | "Medium" | "High", lang)} {t.risk}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Pill label="confirmed" count={payload.confirmed.length} />
                <Pill
                  label="unclear"
                  count={payload.outOfScope.filter((i) => i.status === "unclear").length}
                />
                <Pill
                  label="missing"
                  count={payload.outOfScope.filter((i) => i.status === "missing").length}
                />
              </div>

              {payload.proposalSummary ? (
                <div className="mt-6 border-t border-line pt-4">
                  <p className="eyebrow">{t.proposalSummaryHeading}</p>
                  <p className="mt-1 text-body font-medium text-ink">
                    {t.proposalVersionLabel} v{payload.proposalSummary.version}
                  </p>
                  {payload.proposalSummary.budgetText ? (
                    <p className="mt-1 text-small text-ink">
                      {t.budgetLabel}: {payload.proposalSummary.budgetText}
                    </p>
                  ) : null}
                  {payload.proposalSummary.deadlineText ? (
                    <p className="mt-1 text-small text-ink">
                      {t.deadlineLabel}: {payload.proposalSummary.deadlineText}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </Card>
          </div>

          <div className="col-span-12 space-y-8 md:col-span-8">
            <section className="border-t border-black pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-h2">{t.confirmedScopeHeading}</h2>
                <Pill label="confirmed" count={confirmedPoints.length} />
              </div>
              {confirmedPoints.length === 0 ? (
                <p className="mt-3 text-body text-muted">{t.noConfirmedScopeYet}</p>
              ) : (
                <ul className="mt-3 divide-y divide-line border-b border-line">
                  {confirmedPoints.map((point) => (
                    <PointCard
                      key={point.id}
                      point={point}
                      originalText={point.quote ?? ""}
                      clauses={[]}
                      readOnly
                      onChange={() => {}}
                      onDelete={() => {}}
                    />
                  ))}
                </ul>
              )}
            </section>

            <section className="border border-badline bg-badbg p-5">
              <h2 className="text-h2 text-bad">{t.outOfScopeLockHeading}</h2>
              <p className="mt-1.5 text-small text-ink">{t.outOfScopeLockClause}</p>
              {payload.outOfScope.length === 0 ? (
                <p className="mt-3 text-body text-ink">{t.nothingOutOfScope}</p>
              ) : (
                <ul className="mt-3 divide-y divide-line border-t border-badline">
                  {payload.outOfScope.map((item, idx) => (
                    <li key={`${item.category}-${idx}`} className="flex items-start justify-between gap-2 py-2 text-body text-ink">
                      <span>{translatePointTitle(item.label, lang)}</span>
                      <span className="tag shrink-0 border-badline text-bad">
                        {item.status === "unclear" ? t.unclear : t.missing}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {payload.openQuestions.length > 0 ? (
              <section className="border-t border-black pt-4">
                <h2 className="text-h2">{t.questionsForClient}</h2>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-body text-ink">
                  {payload.openQuestions.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ol>
              </section>
            ) : null}
          </div>
        </div>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-small text-muted sm:px-6">
          <p className="inline-flex items-center gap-2">
            <BrandMark className="h-3.5 w-auto shrink-0" />
            <span>{t.snapshotFooterLine}</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
