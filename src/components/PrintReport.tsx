import type { ReviewPoint } from "../types";
import type { ReadinessLabel, Risk } from "../engine/insights";
import type { ChecklistGroup } from "../engine/generate";
import { BRIEF_I18N, type OutputLang } from "../i18n/brief";
import { BrandLogo } from "../ui/BrandLogo";

interface PrintReportProps {
  lang?: OutputLang;
  request: string;
  date: string;
  score: number;
  scoreLabel: ReadinessLabel;
  risk: Risk;
  points: ReviewPoint[];
  brief: string;
  checklist: ChecklistGroup[];
  questions: string;
}

const ORDER: Array<ReviewPoint["label"]> = ["confirmed", "unclear", "missing"];

/** Print-only document. Hidden on screen; rendered by window.print() with multi-script fonts. */
export function PrintReport({
  lang = "en",
  request,
  date,
  score,
  scoreLabel,
  risk,
  points,
  brief,
  checklist,
  questions,
}: PrintReportProps) {
  const t = BRIEF_I18N[lang];
  const labelWord: Record<ReviewPoint["label"], string> = {
    confirmed: t.confirmed,
    unclear: t.unclear,
    missing: t.missing,
  };
  const toConfirm = points.filter((point) => point.label === "missing" || point.label === "unclear");

  return (
    <div
      lang={lang}
      className="hidden print:block print-report"
      style={{ fontFamily: '"Noto Sans", "Noto Sans Kannada", "Noto Sans Devanagari", system-ui, sans-serif' }}
    >
      <header className="print-header">
        <h1 className="flex items-center gap-2">
          <BrandLogo /> <span>&mdash; Brief ({t.langName})</span>
        </h1>
        <p>
          {date} &middot; {t.readinessScore} {score}/100 ({scoreLabel}) &middot; {t.risk} {risk.level}
        </p>
      </header>

      <section>
        <h2>{t.originalRequest}</h2>
        <p className="print-quote">{request}</p>
      </section>

      {ORDER.map((label) => {
        const items = points.filter((point) => point.label === label);
        return (
          <section key={label}>
            <h2>
              {labelWord[label]} ({items.length})
            </h2>
            {items.length === 0 ? (
              <p>{t.none}</p>
            ) : (
              <ul>
                {items.map((point) => (
                  <li key={point.id}>
                    <strong>{point.title}</strong>
                    {point.quote ? ` — "${point.quote}"` : ` — ${t.toBeConfirmed}`}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}

      <section>
        <h2>{t.suggestedBrief}</h2>
        <pre>{brief}</pre>
      </section>

      <section>
        <h2>
          {t.notIncludedUntilConfirmed} ({toConfirm.length})
        </h2>
        {toConfirm.length === 0 ? (
          <p>{t.none}</p>
        ) : (
          <ul>
            {toConfirm.map((point) => (
              <li key={point.id}>
                {point.title}
                {point.quote ? ` ("${point.quote}")` : ""} &mdash; {t.toBeConfirmed}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>{t.deliverablesChecklist}</h2>
        {checklist.map((group) => (
          <div key={group.title}>
            <h3>{group.title}</h3>
            <ul>
              {group.items.length === 0 ? <li>{group.empty}</li> : null}
              {group.items.map((item, index) => (
                <li key={`${item.text}-${index}`}>
                  {item.text}
                  {item.quote ? ` — "${item.quote}"` : ""}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section>
        <h2>{t.questionsForClient}</h2>
        <pre>{questions}</pre>
      </section>
    </div>
  );
}
