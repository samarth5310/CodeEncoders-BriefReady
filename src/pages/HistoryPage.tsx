import type { HistoryEntry } from "../engine/insights";
import { calculateReadiness } from "../engine/insights";
import { EmptyState, PageHeader } from "../ui/Card";
import { Button, PrimaryButton, SecondaryButton } from "../ui/Button";

interface HistoryPageProps {
  entries: HistoryEntry[];
  onOpen: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onClearHistory: () => void;
  onNewBrief: () => void;
}

function preview(request: string): string {
  return request.length > 60 ? `${request.slice(0, 60)}...` : request;
}

export function HistoryPage({ entries, onOpen, onDelete, onClearHistory, onNewBrief }: HistoryPageProps) {
  return (
    <div>
      <PageHeader
        title="My Briefs"
        subtitle="Saved on this device only - the last five analysed requests."
        actions={
          entries.length > 0 ? (
            <SecondaryButton onClick={onClearHistory}>Clear History</SecondaryButton>
          ) : (
            <PrimaryButton onClick={onNewBrief}>New Brief</PrimaryButton>
          )
        }
      />

      {entries.length === 0 ? (
        <EmptyState
          title="No briefs yet"
          body="Analyse a client request and it appears here, newest first, so you can pick up where you left off."
          action={<PrimaryButton onClick={onNewBrief}>Paste a request</PrimaryButton>}
        />
      ) : (
        <ul className="divide-y divide-line border-y border-black">
            {entries.map((entry) => {
              const readiness = calculateReadiness(entry.points);
              return (
                <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-body font-medium text-ink">{preview(entry.request)}</p>
                    <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-small tabular-nums text-muted">
                      <span>Score {readiness.score}/100</span>
                      <span>{readiness.status}</span>
                      <span>Risk {readiness.risk}</span>
                      <span>{new Date(entry.savedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" })}</span>
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <Button onClick={() => onOpen(entry)} className="min-h-[40px] px-4">
                      Open
                    </Button>
                    <SecondaryButton className="min-h-[40px] px-4" onClick={() => onDelete(entry.id)}>
                      Delete
                    </SecondaryButton>
                  </div>
                </li>
              );
            })}
        </ul>
      )}
    </div>
  );
}
