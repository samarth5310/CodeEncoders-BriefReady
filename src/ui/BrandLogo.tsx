export const BRAND_MARK_PATH = "M74 12 H88 L38 62 H6 V53 H34 L41 45 H20 V36 H50 L57 29 H34 V20 H66 Z";

export function BrandMark({ className = "h-7 w-auto" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 94 74" className={className} fill="none">
      <path d={BRAND_MARK_PATH} fill="#DC2626" />
    </svg>
  );
}

export function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark className="h-7 w-auto shrink-0" />
      <span className="text-2xl font-bold leading-none tracking-tight">
        Brief<span className="text-accent">R</span>eady<span className="text-accent">.</span>
      </span>
    </span>
  );
}
