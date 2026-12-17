import { useState } from "react";
import type { Label, ReviewPoint } from "../types";
import { quoteProblem, relabelPoint } from "../engine/classify";
import { Button, SecondaryButton } from "./Button";
import { Pill } from "./Card";

const LABELS: Label[] = ["confirmed", "unclear", "missing"];

const CLARIFICATION: Record<string, string> = {
  Deliverable: "the deliverable",
  Pages: "page list",
  Features: "features",
  Platform: "platform",
  Content: "content ownership",
  Topics: "topics",
  Footage: "filming",
  Duration: "duration",
  Deadline: "timeline",
  Budget: "budget",
  Revisions: "revisions",
  Approval: "approval",
  "Definition of done": "definition of done",
  Technical: "technical basics",
  Files: "file formats",
  Usage: "usage",
  Style: "visual style",
  Scope: "scope",
  Quality: "quality standard",
};

function clarification(point: ReviewPoint): string | null {
  if (point.label !== "unclear") return null;
  return `Needs clarification: ${CLARIFICATION[point.category] ?? point.title.toLowerCase()}?`;
}

interface PointCardProps {
  point: ReviewPoint;
  originalText: string;
  replyText?: string;
  clauses: string[];
  startEditing?: boolean;
  readOnly?: boolean;
  onChange: (next: ReviewPoint) => void;
  onDelete: () => void;
}

interface Draft {
  category: string;
  title: string;
  quote: string;
  reason: string;
  label: Label;
}

export function PointCard({
  point,
  originalText,
  replyText = "",
  clauses,
  startEditing = false,
  readOnly = false,
  onChange,
  onDelete,
}: PointCardProps) {
  const [editing, setEditing] = useState(startEditing);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>({
    category: point.category,
    title: point.title,
    quote: point.quote ?? "",
    reason: point.reason ?? "",
    label: point.label,
  });

  const openEditor = () => {
    setDraft({
      category: point.category,
      title: point.title,
      quote: point.quote ?? "",
      reason: point.reason ?? "",
      label: point.label,
    });
    setEditing(true);
  };

  const handleLabel = (label: Label) => {
    if (label === point.label) return;
    const result = relabelPoint(point, label, originalText, replyText);
    if (result.error) {
      setError(result.error);
      openEditor();
      return;
    }
    setError(null);
    onChange(result.point);
  };

  const save = () => {
    const title = draft.title.trim();
    if (!title) {
      setError("Give this point a title.");
      return;
    }
    const quote = draft.quote.trim();
    const problem = quoteProblem(draft.label, quote || undefined, originalText, replyText);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setEditing(false);
    onChange({
      ...point,
      category: draft.category.trim() || "Custom",
      title,
      label: draft.label,
      quote: draft.label === "missing" ? undefined : quote,
      reason: draft.reason.trim() || undefined,
      userEdited: true,
    });
  };

  const hint = clarification(point);

  return (
    <li className="py-4">
      {editing && !readOnly ? (
        <div className="space-y-3">
          <div role="group" aria-label="Label" className="flex flex-wrap gap-1.5">
            {LABELS.map((label) => (
              <button
                key={label}
                type="button"
                aria-pressed={draft.label === label}
                className={`min-h-[32px] px-2 text-small font-medium transition-colors ${
                  draft.label === label ? "chip chip-active" : "chip"
                }`}
                onClick={() => setDraft({ ...draft, label })}
              >
                {label === "confirmed" ? "Confirmed" : label === "unclear" ? "Unclear" : "Missing"}
              </button>
            ))}
          </div>

          <div className="grid gap-2 sm:grid-cols-[160px_1fr]">
            <label className="text-small font-semibold text-muted">
              Category
              <input
                className="field mt-1 py-2"
                value={draft.category}
                onChange={(event) => setDraft({ ...draft, category: event.target.value })}
              />
            </label>
            <label className="text-small font-semibold text-muted">
              Point
              <input
                className="field mt-1 py-2"
                value={draft.title}
                onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              />
            </label>
          </div>

          {draft.label !== "missing" ? (
            <div>
              <label className="text-small font-semibold text-muted">
                Quote from the request
                <input
                  className="field mt-1 py-2"
                  value={draft.quote}
                  onChange={(event) => setDraft({ ...draft, quote: event.target.value })}
                />
              </label>
              {clauses.length > 0 ? (
                <select
                  className="field mt-2 py-2"
                  aria-label="Pick a phrase from the request"
                  value=""
                  onChange={(event) => {
                    if (event.target.value) setDraft({ ...draft, quote: event.target.value });
                  }}
                >
                  <option value="">Pick a phrase from the request...</option>
                  {clauses.map((clause) => (
                    <option key={clause} value={clause}>
                      {clause}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>
          ) : null}

          <label className="block text-small font-semibold text-muted">
            Reason
            <textarea
              className="field mt-1 h-16 resize-y py-2"
              value={draft.reason}
              onChange={(event) => setDraft({ ...draft, reason: event.target.value })}
            />
          </label>

          {error ? (
            <p role="alert" className="border-l-2 border-badline bg-badbg px-2 py-1 text-small text-bad">
              {error}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button onClick={save} className="h-10 px-4">
              Save point
            </Button>
            <SecondaryButton
              className="h-10 px-4"
              onClick={() => {
                setEditing(false);
                setError(null);
              }}
            >
              Cancel
            </SecondaryButton>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
            <div className="min-w-0">
              <p className="text-small font-semibold uppercase tracking-wide text-muted">{point.category}</p>
              <p className="text-body text-ink">
                <span className="font-semibold">{point.title}</span>
                {point.quote ? <span className="text-muted"> &mdash; &ldquo;{point.quote}&rdquo;</span> : <span className="text-muted"> &mdash; missing</span>}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Pill label={point.label} />
              {point.quoteSource === "reply" ? <span className="tag border-ok text-ok">from reply</span> : null}
              {hint ? <span className="tag border-warnline text-warn">{hint}</span> : null}
            </div>
          </div>

          {point.reason ? <p className="mt-1 text-small text-muted">{point.reason}</p> : null}

          {error ? (
            <p role="alert" className="mt-2 border-l-2 border-badline bg-badbg px-2 py-1 text-small text-bad">
              {error}
            </p>
          ) : null}

          {!readOnly ? (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <SecondaryButton className="min-h-[36px] px-3 text-small" onClick={openEditor}>
                Edit
              </SecondaryButton>
              <div role="group" aria-label={`Relabel ${point.title}`} className="flex flex-wrap gap-2">
                {LABELS.map((label) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={point.label === label}
                    className={`min-h-[36px] px-2 text-small font-medium transition-colors ${
                      point.label === label ? "chip chip-active" : "chip"
                    }`}
                    onClick={() => handleLabel(label)}
                  >
                    Relabel {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="min-h-[36px] border-b border-badline px-0.5 text-small font-medium text-bad transition-colors hover:text-accent"
                onClick={onDelete}
              >
                Delete
              </button>
              {point.userEdited ? <span className="text-small text-muted">edited</span> : null}
            </div>
          ) : null}
        </div>
      )}
    </li>
  );
}
