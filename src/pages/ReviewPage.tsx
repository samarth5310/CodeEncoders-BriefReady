import { useState } from "react";
import type { ReviewPoint } from "../types";
import { calculateReadiness, READINESS_FORMULA_TEXT, scopeRisk, type RedFlag } from "../engine/insights";
import type { ReplyImportResult } from "../engine/reply";
import { EmptyState, PageHeader, Pill } from "../ui/Card";
import { Button, PrimaryButton, SecondaryButton } from "../ui/Button";
import { PageActions } from "../ui/Stepper";
import { PointCard } from "../ui/PointCard";
import { RiskBadge, ScoreRing } from "../ui/ScoreRing";

interface ReviewPageProps {
  originalText: string;
  replyText?: string;
  replySummary?: ReplyImportResult | null;
  points: ReviewPoint[];
  clauses: string[];
  flags: RedFlag[];
  justAddedId: string | null;
  onImportReply?: (reply: string) => void;
  onUpdate: (next: ReviewPoint) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
  onDownloadPdf: () => void;
  onBack: () => void;
  onContinue: () => void;
}

const SAMPLE_REPLY =
  "5 pages (Home, About, Menu, Gallery, Contact), online ordering and contact form, I'll provide text and photos, live by 25 January, budget 50000, 2 rounds of revisions, domain and hosting included, final approval by me.";

const GROUPS = [
  { label: "confirmed" as const, heading: "Confirmed", empty: "None yet." },
  { label: "unclear" as const, heading: "Unclear", empty: "None yet." },
  { label: "missing" as const, heading: "Missing", empty: "None yet." },
];

export function ReviewPage({
  originalText,
  replyText = "",
  replySummary = null,
  points,
  clauses,
  flags,
  justAddedId,
  onImportReply,
  onUpdate,
  onDelete,
  onAdd,
  onDownloadPdf,
  onBack,
  onContinue,
}: ReviewPageProps) {
  const [replyOpen, setReplyOpen] = useState(Boolean(replyText));
  const [replyDraft, setReplyDraft] = useState(replyText);
  if (points.length === 0) {
    return (
      <div>
        <PageHeader title="Review" subtitle="Every point from the request, labelled and quoted." />
        <EmptyState
          title="Paste a request first"
          body="There is nothing to review yet. Paste the client's message and analysed it before opening this page."
          action={<PrimaryButton onClick={onBack}>Go to New Brief</PrimaryButton>}
        />
      </div>
    );
  }

  const readiness = calculateReadiness(points);
  const risk = scopeRisk(points);
  const countOf = (label: string) => points.filter((point) => point.label === label).length;
  const criticalCount = readiness.criticalGaps.length;

  return (
    <div>
      <PageHeader
        title="Review"
        subtitle="Check each point - you can edit, relabel or delete any of them."
        actions={
          <SecondaryButton onClick={onDownloadPdf}>Download PDF</SecondaryButton>
        }
      />

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-12 md:col-span-4">
          <ScoreRing score={readiness.score} label={readiness.status} />
          <p className="mt-3 max-w-xs text-small text-muted">{READINESS_FORMULA_TEXT}</p>
          <p className="eyebrow mt-6">Brief readiness</p>
          <p className="mt-2 text-h2">{readiness.status}</p>
          <p className="mt-1 text-small font-medium text-muted">
            {criticalCount > 0
              ? `${criticalCount} critical decision${criticalCount === 1 ? "" : "s"} unresolved`
              : readiness.status === "Ready to quote"
                ? "All critical decisions confirmed"
                : `All critical decisions confirmed — score ${readiness.score}/100 (below ${
                    readiness.status === "Needs Clarification" ? "85" : "65"
                  }) due to ${risk.missing} missing and ${risk.unclear} unclear items`}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Pill label="confirmed" count={countOf("confirmed")} />
            <Pill label="unclear" count={countOf("unclear")} />
            <Pill label="missing" count={countOf("missing")} />
          </div>
          <div className="mt-8">
            <RiskBadge level={risk.level} reason={risk.reason} />
          </div>
        </div>

        <div className="col-span-12 md:col-span-8">
          <p className="eyebrow">Original request</p>
          <p className="mt-2 break-words border-l-2 border-ink pl-4 text-body text-ink">&ldquo;{originalText}&rdquo;</p>

          {flags.length > 0 ? (
            <div className="mt-8">
              <h2 className="border-b border-line pb-2 text-h2">Red Flags</h2>
              <ul className="mt-4 space-y-3">
                {flags.map((flag) => (
                  <li key={flag.rule.phrase} className="border-l-2 border-badline pl-4">
                    <p className="text-body font-medium text-bad">&ldquo;{flag.quote}&rdquo;</p>
                    <p className="mt-1 text-small text-muted">
                      {flag.quote} &mdash; {flag.rule.why}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {onImportReply ? (
            <div className="mt-8 border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="eyebrow">Close the loop</p>
                  <p className="mt-1 text-body font-medium text-ink">Paste client&apos;s reply to update open points</p>
                </div>
                <Button variant="quiet" onClick={() => setReplyOpen((open) => !open)}>
                  {replyOpen ? "Hide reply box" : "Import client reply"}
                </Button>
              </div>

              {replySummary ? (
                <div role="status" className="mt-3 border-l-2 border-ok bg-page px-3 py-2 text-small text-ink">
                  <strong>
                    Score {replySummary.before.score}/100 ({replySummary.before.status}) &rarr;{" "}
                    {replySummary.after.score}/100 ({replySummary.after.status})
                  </strong>
                  {" · "}
                  Risk {replySummary.before.risk} &rarr; {replySummary.after.risk}
                  {" · "}
                  +{replySummary.promotedIds.length + replySummary.addedIds.length} Confirmed from reply
                </div>
              ) : null}

              {replyOpen ? (
                <div className="mt-4">
                  <textarea
                    aria-label="Client reply"
                    className="field min-h-[110px] resize-y py-2 text-small"
                    placeholder="Paste the client's WhatsApp or email reply here..."
                    value={replyDraft}
                    onChange={(event) => setReplyDraft(event.target.value)}
                  />
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <PrimaryButton
                      className="min-h-[40px] px-4 text-small"
                      disabled={replyDraft.trim().length === 0}
                      onClick={() => onImportReply(replyDraft)}
                    >
                      Apply reply &rarr;
                    </PrimaryButton>
                    <button
                      type="button"
                      className="chip"
                      onClick={() => {
                        setReplyDraft(SAMPLE_REPLY);
                        onImportReply(SAMPLE_REPLY);
                      }}
                    >
                      Try sample client reply
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-12">
        {GROUPS.map((group) => {
          const items = points.filter((point) => point.label === group.label);
          return (
            <section key={group.label} className="border-t border-black py-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-h2">{group.heading}</h2>
                <Pill label={group.label} count={items.length} />
              </div>
              {items.length === 0 ? (
                <p className="mt-3 text-body text-muted">{group.empty}</p>
              ) : (
                <ul className="mt-3 divide-y divide-line border-b border-line">
                  {items.map((point) => (
                    <PointCard
                      key={point.id}
                      point={point}
                      originalText={originalText}
                      replyText={replyText}
                      clauses={clauses}
                      startEditing={point.id === justAddedId}
                      onChange={onUpdate}
                      onDelete={() => onDelete(point.id)}
                    />
                  ))}
                </ul>
              )}
            </section>
          );
        })}

        <Button variant="secondary" className="w-full" onClick={onAdd}>
          + Add a point
        </Button>
      </div>

      <PageActions
        left={<SecondaryButton onClick={onBack}>&larr; Back</SecondaryButton>}
        right={<PrimaryButton onClick={onContinue}>Continue to Brief &rarr;</PrimaryButton>}
      />
    </div>
  );
}
