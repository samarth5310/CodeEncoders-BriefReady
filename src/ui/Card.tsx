import type { ReactNode } from "react";
import type { Label } from "../types";

/** Card: the single surface style. Never restyle a card per page. */
export function Card({ children, className = "", ...rest }: { children: ReactNode; className?: string } & Record<string, unknown>) {
  return (
    <section className={`card ${className}`} {...rest}>
      {children}
    </section>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 border-b border-line pb-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1>{title}</h1>
        {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
      </div>
      {subtitle ? <p className="lead mt-4 max-w-2xl">{subtitle}</p> : null}
    </div>
  );
}

/** Label colour is used as an accent mark; the text uses an AA-contrast shade. */
const PILL: Record<"confirmed" | "unclear" | "missing", { box: string; dot: string }> = {
  confirmed: { box: "border-ok bg-surface text-ok", dot: "bg-ok" },
  unclear: { box: "border-warnline bg-surface text-warn", dot: "bg-warnline" },
  missing: { box: "border-badline bg-surface text-bad", dot: "bg-badline" },
};

const WORD: Record<Label, string> = { confirmed: "Confirmed", unclear: "Unclear", missing: "Missing" };

/** Pill: always prints the label word, never colour alone. */
export function Pill({ label, count }: { label: Label; count?: number }) {
  const tone = PILL[label];
  return (
    <span className={`inline-flex items-center gap-2 border px-3 py-1 text-small font-medium ${tone.box}`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 ${tone.dot}`} />
      {WORD[label]}
      {typeof count === "number" ? (
        <>
          <span aria-hidden="true" className="text-current/60">
            &bull;
          </span>
          <span className="tabular-nums">{count}</span>
        </>
      ) : null}
    </span>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="border border-line bg-surface px-6 py-16 text-left">
      <p className="eyebrow">Nothing here yet</p>
      <p className="mt-3 text-h2">{title}</p>
      <p className="mt-3 max-w-md text-body text-muted">{body}</p>
      {action ? <div className="mt-6 flex justify-start">{action}</div> : null}
    </div>
  );
}
