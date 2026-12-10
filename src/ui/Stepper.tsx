import type { ReactNode } from "react";

export const PAGE_ORDER = ["new", "review", "brief", "ask"] as const;
export type FlowPage = (typeof PAGE_ORDER)[number];
export type Page = FlowPage | "history";

const STEP_TITLES: Record<FlowPage, string> = {
  new: "Paste",
  review: "Review",
  brief: "Brief",
  ask: "Send",
};

interface StepperProps {
  page: Page;
  hasAnalysis: boolean;
  /** A page is reachable when an analysis exists for the pages after Paste. */
  onStep: (page: FlowPage) => void;
}

export function Stepper({ page, hasAnalysis, onStep }: StepperProps) {
  const current = PAGE_ORDER.indexOf(page as FlowPage);
  const active = current === -1 ? 0 : current;

  return (
    <nav aria-label="Brief progress" className="no-print w-full">
      <ol className="flex w-full items-stretch border-t border-line">
        {PAGE_ORDER.map((step, index) => {
          const done = index < active && (index === 0 || hasAnalysis);
          const isCurrent = index === active;
          const reachable = index === 0 || hasAnalysis;
          return (
            <li key={step} className="min-w-0 flex-1">
              <button
                type="button"
                aria-current={isCurrent ? "step" : undefined}
                disabled={!reachable || isCurrent}
                onClick={() => onStep(step)}
                className={`flex min-h-[48px] w-full items-center gap-1 border-t-2 px-1.5 text-left text-xs sm:gap-2 sm:px-2 sm:text-small ${
                  isCurrent
                    ? "border-accent text-ink"
                    : done
                      ? "border-ink text-ink hover:text-accent"
                      : "border-transparent text-muted disabled:cursor-not-allowed"
                }`}
              >
                <span className="hidden font-medium tabular-nums sm:inline">{String(index + 1).padStart(2, "0")}</span>
                <span className="truncate font-medium">{STEP_TITLES[step]}</span>
                {done ? <span aria-hidden="true" className="ml-auto font-medium">{"\u2713"}</span> : null}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function PageActions({ left, right }: { left?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
      <div className="flex flex-wrap gap-3">{left}</div>
      <div className="flex flex-wrap gap-3">{right}</div>
    </div>
  );
}
