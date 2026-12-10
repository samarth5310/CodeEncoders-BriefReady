import { READINESS_FORMULA_TEXT, type ReadinessLabel, type RiskLevel } from "../engine/insights";

const RING: Record<RiskLevel, string> = {
  Low: "#15803D",
  Medium: "#B45309",
  High: "#DC2626",
};

const BADGE: Record<RiskLevel, string> = {
  Low: "border-ok text-ok",
  Medium: "border-warnline text-warn",
  High: "border-badline text-bad",
};

/** ScoreRing: flat circular 0-100 readiness indicator, driven by score and status label. */
export function ScoreRing({ score, label }: { score: number; label: ReadinessLabel }) {
  const size = 144;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const colour = label === "Ready to quote" ? RING.Low : label === "Needs Clarification" ? RING.Medium : RING.High;
  const dash = (Math.max(0, Math.min(100, score)) / 100) * circumference;

  return (
    <div
      className="relative shrink-0"
      role="progressbar"
      aria-valuenow={score}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Brief readiness ${score} out of 100, ${label}`}
      title={READINESS_FORMULA_TEXT}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} aria-hidden="true" className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--rule)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colour}
          strokeWidth={stroke}
          strokeDasharray={`${dash} ${circumference}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[40px] font-bold leading-none tabular-nums text-ink">{score}</span>
        <span className="mt-1 text-small tabular-nums text-muted">of 100</span>
      </div>
    </div>
  );
}

export function RiskBadge({ level, reason }: { level: RiskLevel; reason: string }) {
  return (
    <div>
      <p className="eyebrow">Scope creep risk</p>
      <p className={`mt-3 inline-flex items-center gap-2 border px-3 py-1 text-body font-medium ${BADGE[level]}`}>
        {level}
      </p>
      <p className="mt-3 max-w-xs text-small text-muted">{reason}</p>
    </div>
  );
}
