import { useRef, useState } from "react";
import type { HistoryEntry } from "../engine/insights";
import { calculateReadiness } from "../engine/insights";
import { analyseThread, isMultiTurnThread } from "../engine/thread";
import { EmptyState, PageHeader } from "../ui/Card";
import { Button, PrimaryButton, SecondaryButton } from "../ui/Button";

interface HistoryPageProps {
  entries: HistoryEntry[];
  onOpen: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onClearHistory: () => void;
  onNewBrief: () => void;
  onExportBackup?: () => void;
  onImportBackup?: (rawJson: string) => { ok: true; count: number } | { ok: false; error: string };
}

function preview(request: string): string {
  return request.length > 60 ? `${request.slice(0, 60)}...` : request;
}

export function HistoryPage({
  entries,
  onOpen,
  onDelete,
  onClearHistory,
  onNewBrief,
  onExportBackup,
  onImportBackup,
}: HistoryPageProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [backupError, setBackupError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !onImportBackup) return;
    setBackupError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setBackupError("Could not read file contents.");
        return;
      }
      const res = onImportBackup(reader.result);
      if (!res.ok) setBackupError(res.error);
    };
    reader.readAsText(file);
  };

  return (
    <div>
      <PageHeader
        title="My Briefs"
        subtitle="Saved on this device only - the last five analysed requests."
        actions={
          <div className="flex flex-wrap gap-2">
            {onExportBackup ? (
              <SecondaryButton className="min-h-[40px] px-4 text-small" onClick={onExportBackup}>
                Export Backup (.json)
              </SecondaryButton>
            ) : null}
            {onImportBackup ? (
              <>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <SecondaryButton
                  className="min-h-[40px] px-4 text-small"
                  onClick={() => fileRef.current?.click()}
                >
                  Import Backup
                </SecondaryButton>
              </>
            ) : null}
            {entries.length > 0 ? (
              <SecondaryButton className="min-h-[40px] px-4 text-small" onClick={onClearHistory}>
                Clear History
              </SecondaryButton>
            ) : (
              <PrimaryButton className="min-h-[40px] px-4 text-small" onClick={onNewBrief}>
                New Brief
              </PrimaryButton>
            )}
          </div>
        }
      />

      {backupError ? (
        <p role="alert" className="mb-4 border-l-2 border-badline bg-badbg px-3 py-2 text-small text-bad">
          {backupError}
        </p>
      ) : null}

      {entries.length === 0 ? (
        <EmptyState
          title="No briefs yet"
          body="Analyse a client request and it appears here, newest first, so you can pick up where you left off."
          action={<PrimaryButton onClick={onNewBrief}>Paste a request</PrimaryButton>}
        />
      ) : (
        <ul className="divide-y divide-line border-y border-black">
            {entries.map((entry) => {
              const highCount = isMultiTurnThread(entry.request)
                ? analyseThread(entry.request).contradictions.filter((c) => c.severity === "high").length
                : 0;
              const readiness = calculateReadiness(entry.points, highCount);
              return (
                <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-body font-medium text-ink">{preview(entry.request)}</p>
                    <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-small tabular-nums text-muted">
                      <span>{`Score ${readiness.score}/100`}</span>
                      <span>{readiness.status}</span>
                      <span>{`Risk ${readiness.risk}`}</span>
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
