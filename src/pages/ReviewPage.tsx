import { useState } from "react";
import type { ReviewPoint } from "../types";
import { calculateReadiness, READINESS_FORMULA_TEXT, scopeRisk, type RedFlag } from "../engine/insights";
import {
  applySelectedReplyUpdates,
  importClientReply,
  type ReplyImportResult,
} from "../engine/reply";
import type { ThreadAnalysis } from "../engine/thread";
import { EmptyState, PageHeader, Pill } from "../ui/Card";
import { Button, PrimaryButton, SecondaryButton } from "../ui/Button";
import { PageActions } from "../ui/Stepper";
import { PointCard } from "../ui/PointCard";
import { RiskBadge, ScoreRing } from "../ui/ScoreRing";

interface ReviewPageProps {
  originalText: string;
  replyText?: string;
  replySummary?: ReplyImportResult | null;
  threadAnalysis?: ThreadAnalysis | null;
  points: ReviewPoint[];
  clauses: string[];
  flags: RedFlag[];
  justAddedId: string | null;
  onImportReply?: (reply: string, customPoints?: ReviewPoint[]) => void;
  canUndoReply?: boolean;
  onUndoReply?: () => void;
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
  threadAnalysis = null,
  points,
  clauses,
  flags,
  justAddedId,
  onImportReply,
  canUndoReply = false,
  onUndoReply,
  onUpdate,
  onDelete,
  onAdd,
  onDownloadPdf,
  onBack,
  onContinue,
}: ReviewPageProps) {
  const [replyOpen, setReplyOpen] = useState(Boolean(replyText));
  const [replyDraft, setReplyDraft] = useState(replyText);
  const [preview, setPreview] = useState<ReplyImportResult | null>(null);
  const [selectedUpdateIds, setSelectedUpdateIds] = useState<Set<string>>(new Set());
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

  const highContradictions = threadAnalysis?.contradictions.filter((c) => c.severity === "high") ?? [];
  const readiness = calculateReadiness(points, highContradictions.length);
  const risk = scopeRisk(points, highContradictions.length);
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
            {highContradictions.length > 0
              ? `${highContradictions.length} high-severity contradiction${highContradictions.length === 1 ? "" : "s"} to resolve`
              : criticalCount > 0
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
                <div role="status" className="mt-3 flex flex-wrap items-center justify-between gap-2 border-l-2 border-ok bg-page px-3 py-2 text-small text-ink">
                  <span>
                    <strong>
                      Score {replySummary.before.score}/100 ({replySummary.before.status}) &rarr;{" "}
                      {replySummary.after.score}/100 ({replySummary.after.status})
                    </strong>
                    {" · "}
                    Risk {replySummary.before.risk} &rarr; {replySummary.after.risk}
                    {" · "}
                    +{replySummary.promotedIds.length + replySummary.addedIds.length} updated
                    {replySummary.removedIds.length > 0 ? ` · -${replySummary.removedIds.length} excluded` : ""}
                  </span>
                  {canUndoReply && onUndoReply ? (
                    <Button variant="quiet" onClick={onUndoReply}>
                      Undo
                    </Button>
                  ) : null}
                </div>
              ) : null}

              {replyOpen ? (
                <div className="mt-4">
                  <textarea
                    aria-label="Client reply"
                    className="field min-h-[110px] resize-y py-2 text-small"
                    placeholder="Paste the client's next WhatsApp or email reply here..."
                    value={replyDraft}
                    onChange={(event) => {
                      setReplyDraft(event.target.value);
                      if (preview) setPreview(null);
                    }}
                  />
                  {preview ? (
                    <div className="mt-3 border border-line bg-page p-3 text-small">
                      <p className="font-medium text-ink">
                        Preview: Score {preview.before.score}/100 &rarr; {preview.after.score}/100 ({preview.after.status})
                        {" · "}
                        +{preview.updates.filter((u) => u.kind !== "removed").length} updates
                        {preview.removedIds.length > 0 ? ` · -${preview.removedIds.length} excluded` : ""}
                      </p>
                      {preview.updates.length === 0 ? (
                        <p className="mt-2 text-muted">
                          No new Confirmed facts found &mdash; prior confirmations stay unchanged.
                        </p>
                      ) : (
                        <ul className="mt-2 divide-y divide-line border-y border-line">
                          {preview.updates.map((upd) => {
                            const checked = selectedUpdateIds.has(upd.id);
                            return (
                              <li key={upd.id} className="flex items-start gap-2 py-2">
                                <input
                                  id={`upd-chk-${upd.id}`}
                                  type="checkbox"
                                  className="mt-0.5 h-4 w-4 shrink-0 accent-black"
                                  checked={checked}
                                  onChange={() => {
                                    setSelectedUpdateIds((prev) => {
                                      const next = new Set(prev);
                                      if (next.has(upd.id)) next.delete(upd.id);
                                      else next.add(upd.id);
                                      return next;
                                    });
                                  }}
                                />
                                <label htmlFor={`upd-chk-${upd.id}`} className="flex-1 cursor-pointer">
                                  <span className="font-medium text-ink">
                                    {upd.category}:{" "}
                                    {upd.beforeTitle ? `${upd.beforeTitle} → ` : ""}
                                    {upd.afterTitle}
                                  </span>{" "}
                                  <span className="tag border-line text-muted">{upd.afterLabel}</span>
                                  <span className="mt-0.5 block text-muted">&ldquo;{upd.quote}&rdquo;</span>
                                </label>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                      <div className="mt-2 flex flex-wrap gap-2">
                        <PrimaryButton
                          className="min-h-[36px] px-3 text-small"
                          onClick={() => {
                            const combined = replyText ? `${replyText}\n${replyDraft}` : replyDraft;
                            const appliedPoints =
                              preview.updates.length > 0
                                ? applySelectedReplyUpdates(points, preview, selectedUpdateIds, originalText, combined)
                                : points;
                            onImportReply(replyDraft, appliedPoints);
                            setPreview(null);
                            setReplyDraft("");
                          }}
                        >
                          Accept &amp; Apply ({selectedUpdateIds.size})
                        </PrimaryButton>
                        <SecondaryButton
                          className="min-h-[36px] px-3 text-small"
                          onClick={() => setPreview(null)}
                        >
                          Discard
                        </SecondaryButton>
                      </div>
                    </div>
                  ) : null}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <SecondaryButton
                      className="min-h-[40px] px-4 text-small"
                      disabled={replyDraft.trim().length === 0}
                      onClick={() => {
                        const res = importClientReply(points, replyDraft, originalText, replyText);
                        setPreview(res);
                        setSelectedUpdateIds(new Set(res.updates.map((u) => u.id)));
                      }}
                    >
                      Preview diff
                    </SecondaryButton>
                    <PrimaryButton
                      className="min-h-[40px] px-4 text-small"
                      disabled={replyDraft.trim().length === 0}
                      onClick={() => {
                        onImportReply(replyDraft);
                        setPreview(null);
                        setReplyDraft("");
                      }}
                    >
                      Apply reply &rarr;
                    </PrimaryButton>
                    <button
                      type="button"
                      className="chip"
                      onClick={() => {
                        setReplyDraft(SAMPLE_REPLY);
                        setPreview(null);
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
        {threadAnalysis?.isThread ? (
          <section className="mb-8 border-t border-black pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-h2">Thread Timeline &amp; Contradictions</h2>
              <span className="tag border-black text-ink">
                {threadAnalysis.messages.length}{" "}messages &middot; {threadAnalysis.contradictions.length}{" "}conflict
                {threadAnalysis.contradictions.length === 1 ? "" : "s"}
              </span>
            </div>

            {threadAnalysis.contradictions.length > 0 ? (
              <div className="mt-4 space-y-3">
                {threadAnalysis.contradictions.map((con) => (
                  <div key={con.id} className="border-l-2 border-badline bg-badbg px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tag border-badline text-bad">{con.severity.toUpperCase()}</span>
                      <span className="text-body font-medium text-ink">{con.summary}</span>
                    </div>
                    <p className="mt-1.5 text-small text-muted">
                      {con.turns && con.turns.length > 0
                        ? con.turns
                            .map((turn) => `“${turn.quote}” (${turn.speaker}${turn.timestamp ? `, ${turn.timestamp}` : ""})`)
                            .join(" → ")
                        : `“${con.firstQuote}” (${con.firstSpeaker}) → “${con.secondQuote}” (${con.secondSpeaker})`}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-small text-muted">No contradictions detected across the thread.</p>
            )}

            <ol className="mt-4 divide-y divide-line border-y border-line">
              {threadAnalysis.versions.map((ver) => (
                <li key={ver.version} className="py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-body font-medium text-ink">
                      v{ver.version} &middot; {ver.message.speaker}
                      {ver.message.timestamp ? (
                        <span className="ml-2 text-small font-normal text-muted">{ver.message.timestamp}</span>
                      ) : null}
                    </p>
                    <span className="text-small tabular-nums text-muted">
                      Score {ver.readiness.score}/100 &middot; Risk {ver.risk.level}
                    </span>
                  </div>
                  {ver.changes.length > 0 ? (
                    <ul className="mt-1.5 list-disc space-y-1 pl-5 text-small text-muted">
                      {ver.changes.map((chg) => (
                        <li key={chg.id}>
                          <span className="font-medium text-ink">{chg.summary}</span> &middot; &ldquo;{chg.afterQuote}&rdquo;
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ol>
          </section>
        ) : null}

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
