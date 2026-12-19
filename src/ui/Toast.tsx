interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-3 border border-[var(--invert-bg)] bg-[var(--invert-bg)] px-4 py-3 text-small font-medium text-[var(--invert-fg)] shadow-lg"
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="opacity-70 hover:opacity-100"
      >
        &times;
      </button>
    </div>
  );
}
