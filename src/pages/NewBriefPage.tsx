import { useState } from "react";
import { DEMO_REQUESTS, SAMPLE_PROMPTS } from "../data/samples";
import { parseThread } from "../engine/thread";
import { Button, PrimaryButton, SecondaryButton } from "../ui/Button";
import { Card, PageHeader } from "../ui/Card";

interface NewBriefPageProps {
  text: string;
  error: string | null;
  onChange: (value: string) => void;
  onClear: () => void;
  onAnalyse: () => void;
  onRunDemo: (value: string) => void;
  onHome: () => void;
}

const DEMO_LABELS = ["Run Demo 1: Vague website", "Run Demo 2: Bakery logo", "Run Demo 3: Bagalkot app"];

const SAMPLE_THREAD_DEMO = [
  "12/10/2026, 10:15 am - Client: Build an app for food delivery in Bagalkot with login, budget 50000, need it by tomorrow",
  "12/10/2026, 11:02 am - Me: Please confirm the exact launch date and whether online payment is needed.",
  "12/10/2026, 2:40 pm - Client: Actually budget is 30000 only, deliver by 15 March, and add payment and order tracking too.",
].join("\n");

const STEPS = [
  { title: "1. Paste", detail: "The client's message, word for word" },
  { title: "2. Review", detail: "Confirmed, Unclear and Missing, with quotes" },
  { title: "3. Brief + Send", detail: "An honest brief and the questions to ask" },
];

export function NewBriefPage({ text, error, onChange, onClear, onAnalyse, onRunDemo, onHome }: NewBriefPageProps) {
  const [demoStep, setDemoStep] = useState(0);
  const prompts = SAMPLE_PROMPTS;
  const threadMessages = parseThread(text);
  const isThread = threadMessages.length >= 2;
  const cyclePrompt = () => {
    const prompt = prompts[demoStep % prompts.length];
    setDemoStep((step) => step + 1);
    onChange(prompt.text);
  };

  return (
    <div>
      <PageHeader
        title="New Brief"
        subtitle="Paste a vague client request. Get an honest brief."
        actions={
          <SecondaryButton onClick={onHome} className="hidden md:inline-flex">
            Recent briefs
          </SecondaryButton>
        }
      />

      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-8">
          <Card>
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
              <label htmlFor="request-text" className="eyebrow">
                Paste the request
              </label>
              <span className="text-small tabular-nums text-muted">{text.length}/5000 characters</span>
            </div>
            <textarea
              id="request-text"
              className="field mt-4 min-h-[160px] resize-y sm:min-h-[220px] md:min-h-[240px]"
              placeholder="Paste the client's message exactly as you received it..."
              value={text}
              maxLength={5000}
              onChange={(event) => onChange(event.target.value)}
              aria-describedby="request-hint"
            />
            <p id="request-hint" className="mt-2 text-small text-muted">
              The whole message, or a full WhatsApp chat thread. Every quote comes from this text.
            </p>
            {isThread ? (
              <p className="mt-2 border-l-2 border-okline bg-okbg px-3 py-1.5 text-small text-ok">
                Multi-turn thread detected ({threadMessages.length}{" "}messages) &mdash; timeline diff &amp; contradiction check enabled.
              </p>
            ) : null}

            {error ? (
              <p role="alert" className="mt-4 border-l-2 border-badline bg-badbg px-3 py-2 text-body text-bad">
                {error}
              </p>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
              <p className="eyebrow">Sample prompts</p>
              <Button variant="quiet" onClick={cyclePrompt}>
                Try the next sample
              </Button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {prompts.map((prompt) => (
                <button key={prompt.id} type="button" className="chip" title={prompt.text} onClick={() => onChange(prompt.text)}>
                  {prompt.label}
                </button>
              ))}
            </div>

            <div className="mt-5 border-t border-line pt-4">
              <p className="eyebrow">One-click demo</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {DEMO_REQUESTS.map((demoText, index) => (
                  <button
                    key={demoText}
                    type="button"
                    className="chip"
                    title={demoText}
                    onClick={() => {
                      onChange(demoText);
                      onRunDemo(demoText);
                    }}
                  >
                    {DEMO_LABELS[index] ?? `Run Demo ${index + 1}`}
                  </button>
                ))}
                <button
                  type="button"
                  className="chip"
                  title={SAMPLE_THREAD_DEMO}
                  onClick={() => {
                    onChange(SAMPLE_THREAD_DEMO);
                    onRunDemo(SAMPLE_THREAD_DEMO);
                  }}
                >
                  Run Thread Demo (WhatsApp)
                </button>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <PrimaryButton className="sm:min-w-[240px]" onClick={onAnalyse} disabled={text.trim().length === 0}>
                Analyse my request &rarr;
              </PrimaryButton>
              <SecondaryButton onClick={onClear} disabled={text.length === 0}>
                Clear
              </SecondaryButton>
            </div>
          </Card>
        </div>

        <aside className="md:col-span-4">
          <p className="eyebrow">How it works</p>
          <ol className="mt-4 border-t border-black">
            {STEPS.map((step, index) => (
              <li key={step.title} className="border-b border-line py-4">
                <p className="text-small tabular-nums text-muted">{String(index + 1).padStart(2, "0")}</p>
                <p className="mt-1 text-body font-medium text-ink">{step.title}</p>
                <p className="mt-1 text-small text-muted">{step.detail}</p>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-small text-muted">Privacy: nothing leaves this page. No account required.</p>
        </aside>
      </div>
    </div>
  );
}
