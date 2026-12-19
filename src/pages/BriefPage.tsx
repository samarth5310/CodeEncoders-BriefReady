import { useEffect, useState } from "react";
import type { ReviewPoint } from "../types";
import type { ChecklistGroup } from "../engine/generate";
import type { FreelancerProfile, ProposalData } from "../engine/proposal";
import { SNAPSHOT_MAX_URL_LENGTH } from "../engine/snapshot";
import { formatThreadDiff, type ThreadAnalysis } from "../engine/thread";
import { BRIEF_I18N, OUTPUT_LANGUAGES, translatePointTitle, type OutputLang } from "../i18n/brief";
import { Card, PageHeader } from "../ui/Card";
import { PrimaryButton, SecondaryButton } from "../ui/Button";
import { ProposalPreviewModal } from "../ui/ProposalPreviewModal";
import { PageActions } from "../ui/Stepper";

interface BriefPageProps {
  brief: string;
  onEditBrief: (value: string) => void;
  checklist: ChecklistGroup[];
  toConfirm: ReviewPoint[];
  included: Record<string, boolean>;
  onToggle: (key: string) => void;
  copied: string | null;
  copyFailed: string | null;
  onCopy: (value: string, key: string) => void;
  allText: string;
  threadAnalysis?: ThreadAnalysis | null;
  lang?: OutputLang;
  onChangeLang?: (lang: OutputLang) => void;
  onDownloadPdf: () => void;
  proposalVersion?: number;
  lastProposalMeta?: { version: number; date: string; language: OutputLang } | null;
  previewProposalData?: ProposalData;
  profile?: FreelancerProfile | null;
  onSaveProfile?: (profile: FreelancerProfile | null) => void;
  onGenerateProposalPdf?: () => void;
  onBuildSnapshotLink?: (trimQuotes?: boolean) => Promise<string>;
  onBack: () => void;
  onContinue: () => void;
}

function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <rect x="7.5" y="7" width="8.5" height="9.5" rx="2" />
      <path d="M13 5.5A1.5 1.5 0 0011.5 4H6.5A2.5 2.5 0 004 6.5v6" />
    </svg>
  );
}

export function BriefPage({
  brief,
  onEditBrief,
  checklist,
  toConfirm,
  included,
  onToggle,
  copied,
  copyFailed,
  onCopy,
  allText,
  threadAnalysis = null,
  lang = "en",
  onChangeLang,
  onDownloadPdf,
  proposalVersion = 0,
  lastProposalMeta = null,
  previewProposalData,
  profile = null,
  onSaveProfile,
  onGenerateProposalPdf,
  onBuildSnapshotLink,
  onBack,
  onContinue,
}: BriefPageProps) {
  const deliverables = checklist[0];
  const t = BRIEF_I18N[lang];
  const [profileOpen, setProfileOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile?.name ?? "");
  const [taglineDraft, setTaglineDraft] = useState(profile?.tagline ?? "");
  const [contactDraft, setContactDraft] = useState(profile?.contact ?? "");
  const [logoDraft, setLogoDraft] = useState<string | undefined>(profile?.logoDataUrl);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [snapshotUrl, setSnapshotUrl] = useState<string>("");
  const [snapshotError, setSnapshotError] = useState<string | null>(null);
  const [showProposalPreview, setShowProposalPreview] = useState(false);

  useEffect(() => {
    setNameDraft(profile?.name ?? "");
    setTaglineDraft(profile?.tagline ?? "");
    setContactDraft(profile?.contact ?? "");
    setLogoDraft(profile?.logoDataUrl);
  }, [profile]);

  useEffect(() => {
    if (!onBuildSnapshotLink) return;
    let cancelled = false;
    setSnapshotError(null);
    void onBuildSnapshotLink(false)
      .then((url) => {
        if (!cancelled) {
          setSnapshotUrl(url);
          setSnapshotError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSnapshotError("Could not generate snapshot link in this browser. Use Proposal PDF instead.");
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brief, lang, proposalVersion, toConfirm.length, profile?.name, profile?.tagline, profile?.contact, profile?.logoDataUrl]);

  const handleCopySnapshot = (trimQuotes = false) => {
    if (!onBuildSnapshotLink) return;
    if (!trimQuotes && snapshotUrl) {
      onCopy(snapshotUrl, "snapshot");
      return;
    }
    setSnapshotError(null);
    void onBuildSnapshotLink(trimQuotes)
      .then((url) => {
        setSnapshotUrl(url);
        onCopy(url, "snapshot");
      })
      .catch(() => {
        setSnapshotError("Could not generate snapshot link in this browser. Use Proposal PDF instead.");
      });
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setLogoError(null);
    if (file.size > 200 * 1024) {
      setLogoError(t.logoTooLargeError);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const rawUrl = reader.result;
      // Downscale uploaded logo for crisp, compact embedding in both Proposal PDF and Snapshot links
      if (typeof Image === "undefined" || typeof document === "undefined") {
        setLogoDraft(rawUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 96;
          const scale = Math.min(1, maxDim / Math.max(img.width || maxDim, img.height || maxDim));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, w, h);
            const compact = canvas.toDataURL("image/webp", 0.8);
            setLogoDraft(compact.length < rawUrl.length ? compact : rawUrl);
            return;
          }
        } catch {
          // Fall back to original data URL
        }
        setLogoDraft(rawUrl);
      };
      img.onerror = () => setLogoDraft(rawUrl);
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <PageHeader
        title="Brief"
        subtitle={t.briefSubtitle}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {onChangeLang ? (
              <div role="group" aria-label="Output language" className="flex flex-wrap gap-1.5">
                {OUTPUT_LANGUAGES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    aria-pressed={lang === item.code}
                    onClick={() => onChangeLang(item.code)}
                    className={`min-h-[40px] px-3 text-small font-medium ${
                      lang === item.code ? "chip chip-active" : "chip"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : null}
            <SecondaryButton onClick={onDownloadPdf}>{t.downloadPdf}</SecondaryButton>
            {previewProposalData ? (
              <SecondaryButton className="min-h-[40px] px-4 text-small" onClick={() => setShowProposalPreview(true)}>
                {t.previewProposal}
              </SecondaryButton>
            ) : null}
            {onGenerateProposalPdf ? (
              <PrimaryButton className="min-h-[40px] px-4 text-small" onClick={onGenerateProposalPdf}>
                {t.generateProposalPdf} (v{previewProposalData?.version ?? Math.max(1, proposalVersion || 1)})
              </PrimaryButton>
            ) : null}
          </div>
        }
      />

      <Card>
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 md:col-span-8">
            <h2 className="text-h2">{t.suggestedBrief}</h2>
            <p className="mt-1 text-small text-muted">{t.editableWordingOnly}</p>
            <label htmlFor="brief-text" className="sr-only">
              Suggested brief
            </label>
            <textarea
              id="brief-text"
              className="field mt-4 h-[220px] resize-y font-mono text-small leading-relaxed sm:h-[280px] md:h-[320px]"
              value={brief}
              onChange={(event) => onEditBrief(event.target.value)}
            />
            {copyFailed === "brief" ? (
              <p role="alert" className="mt-2 text-small text-bad">
                Copy failed &mdash; select and copy manually.
              </p>
            ) : null}
          </div>

          <div className="col-span-12 md:col-span-4">
            <p className="eyebrow">{t.included}</p>
            <p className="mt-1 text-small text-muted">{t.confirmedWorkOnly}</p>
            {deliverables && deliverables.items.length > 0 ? (
              <ul className="mt-3 divide-y divide-line border-y border-line">{deliverables.items.map((item, index) => {
                  const key = item.text;
                  const checked = included[key] ?? true;
                  return (
                    <li key={`${item.text}-${index}`} className="flex items-start gap-2 py-2 text-body text-ink">
                      <input
                        id={`include-${index}`}
                        type="checkbox"
                        className="mt-1 h-4 w-4 shrink-0 border border-black accent-black"
                        checked={checked}
                        onChange={() => onToggle(key)}
                      />
                      <label htmlFor={`include-${index}`} className={checked ? "" : "text-muted line-through"}>
                        {item.text}
                        {item.quote ? <span className="text-muted"> &middot; &ldquo;{item.quote}&rdquo;</span> : null}
                      </label>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-body text-muted">{deliverables?.empty ?? "Nothing confirmed yet."}</p>
            )}
            <p className="mt-3 text-small text-muted">{t.tickingChecklistNote}</p>
          </div>
        </div>
      </Card>

      <div className="mt-8 grid grid-cols-12 gap-8">
        <div className="col-span-12 md:col-span-8">
          <h2 className="border-t border-black pt-4 text-h2">{t.notIncludedUntilConfirmed}</h2>
          <p className="mt-2 text-small text-muted">{t.outOfScopeNote}</p>
          {toConfirm.length > 0 ? (
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {toConfirm.map((point) => (
                <li key={point.id} className="flex items-start justify-between gap-2 py-2 text-body text-ink">
                  <span>
                    {translatePointTitle(point.title, lang)}
                    {point.quote ? <span className="text-muted"> &middot; &ldquo;{point.quote}&rdquo;</span> : null}
                  </span>
                  <span className="tag shrink-0 border-badline text-bad">{t.toBeConfirmed}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-body text-muted">{t.none}</p>
          )}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <SecondaryButton onClick={() => onCopy(brief, "brief")}>
          <CopyIcon />
          {copied === "brief" ? "Copied" : t.copyBrief}
        </SecondaryButton>
        <PrimaryButton onClick={() => onCopy(allText, "all")}>
          <CopyIcon />
          {copied === "all" ? "Copied" : t.copyAll}
        </PrimaryButton>
        {copied === "brief" || copied === "all" ? (
          <span role="status" className="text-small font-medium text-ok">
            Copied to clipboard.
          </span>
        ) : null}
      </div>
      <p className="mt-4 text-small text-muted">{t.formulaText}</p>

      {lastProposalMeta ? (
        <p className="mt-2 text-small text-muted">
          {t.lastGeneratedLabel}: {t.proposalVersionLabel} v{lastProposalMeta.version} &middot; {lastProposalMeta.date} &middot;{" "}
          {BRIEF_I18N[lastProposalMeta.language].langName}
        </p>
      ) : null}

      {showProposalPreview && previewProposalData && onGenerateProposalPdf ? (
        <ProposalPreviewModal
          data={previewProposalData}
          onClose={() => setShowProposalPreview(false)}
          onDownloadPdf={onGenerateProposalPdf}
        />
      ) : null}

      {onBuildSnapshotLink || onSaveProfile ? (
        <div className="mt-8 grid grid-cols-12 gap-6">
          {onBuildSnapshotLink ? (
            <section className="col-span-12 border border-line bg-surface p-5 md:col-span-7">
              <p className="eyebrow">{t.zeroBackendEyebrow}</p>
              <h2 className="mt-1 text-h2">{t.shareableSnapshotHeading}</h2>
              <p className="mt-1 text-small text-muted">{t.snapshotCardDesc}</p>
              {snapshotError ? (
                <p role="alert" className="mt-3 text-small text-bad">
                  {snapshotError}
                </p>
              ) : snapshotUrl ? (
                <div className="mt-3">
                  <div className="flex items-center justify-between text-small text-muted">
                    <label htmlFor="snapshot-url-field">{t.snapshotUrlLabel}</label>
                    <span className="tabular-nums">
                      {`${snapshotUrl.length} ${t.charsLabel}`}
                    </span>
                  </div>
                  <input
                    id="snapshot-url-field"
                    type="text"
                    readOnly
                    value={snapshotUrl}
                    onFocus={(e) => e.currentTarget.select()}
                    className="field mt-1 py-1.5 font-mono text-small"
                  />
                </div>
              ) : (
                <p className="mt-3 text-small text-muted">Generating snapshot link&hellip;</p>
              )}
              {copyFailed === "snapshot" ? (
                <p role="alert" className="mt-2 text-small text-bad">
                  Copy failed &mdash; select the Snapshot URL above and copy manually.
                </p>
              ) : null}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <SecondaryButton onClick={() => handleCopySnapshot(false)}>
                  <CopyIcon />
                  {copied === "snapshot" ? t.copiedCheck : t.copySnapshotLink}
                </SecondaryButton>
                {snapshotUrl ? (
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(snapshotUrl)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary inline-flex min-h-[44px] items-center justify-center px-4 text-small font-medium"
                  >
                    {t.shareOnWhatsApp}
                  </a>
                ) : null}
              </div>
              <p className="mt-2 text-small text-muted">{t.whatsAppTextOnlyNote}</p>
              {snapshotUrl.length > SNAPSHOT_MAX_URL_LENGTH ? (
                <div role="alert" className="mt-3 border-l-2 border-warnline bg-warnbg p-3 text-small text-ink">
                  <p className="font-medium">{t.longSnapshotWarning}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {onGenerateProposalPdf ? (
                      <SecondaryButton className="min-h-[36px] px-3 text-small" onClick={onGenerateProposalPdf}>
                        {t.generateProposalPdf}
                      </SecondaryButton>
                    ) : null}
                    <PrimaryButton
                      className="min-h-[36px] px-3 text-small"
                      onClick={() => handleCopySnapshot(true)}
                    >
                      {t.copyShorterLink}
                    </PrimaryButton>
                  </div>
                </div>
              ) : null}
            </section>
          ) : null}

          {onSaveProfile ? (
            <section className="col-span-12 border border-line bg-surface p-5 md:col-span-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="eyebrow">{t.proposalHeaderHeading}</p>
                  {profile?.name || profile?.tagline || profile?.contact || profile?.logoDataUrl ? (
                    <div className="mt-2 flex items-start gap-2.5">
                      {profile.logoDataUrl ? (
                        <img
                          src={profile.logoDataUrl}
                          alt="Studio logo"
                          className="h-9 w-9 shrink-0 object-contain"
                        />
                      ) : null}
                      <div className="min-w-0">
                        {profile.name ? <p className="text-body font-medium text-ink">{profile.name}</p> : null}
                        {profile.tagline ? <p className="text-small text-muted">{profile.tagline}</p> : null}
                        {profile.contact ? <p className="text-small text-muted">{profile.contact}</p> : null}
                      </div>
                    </div>
                  ) : (
                    <p className="mt-1 text-body font-medium text-ink">{t.noStudioHeaderSaved}</p>
                  )}
                </div>
                <SecondaryButton
                  className="min-h-[36px] shrink-0 whitespace-nowrap px-3 text-small"
                  onClick={() => setProfileOpen((o) => !o)}
                >
                  {profileOpen ? t.closeLabel : profile?.name || profile?.logoDataUrl ? t.editHeader : t.addHeader}
                </SecondaryButton>
              </div>
              {profileOpen ? (
                <div className="mt-4 space-y-3">
                  <input
                    type="text"
                    className="field py-2 text-small"
                    placeholder={t.studioNamePlaceholder}
                    aria-label={t.studioNamePlaceholder}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                  />
                  <input
                    type="text"
                    className="field py-2 text-small"
                    placeholder={t.studioTaglinePlaceholder}
                    aria-label={t.studioTaglinePlaceholder}
                    value={taglineDraft}
                    onChange={(e) => setTaglineDraft(e.target.value)}
                  />
                  <input
                    type="text"
                    className="field py-2 text-small"
                    placeholder={t.studioContactPlaceholder}
                    aria-label={t.studioContactPlaceholder}
                    value={contactDraft}
                    onChange={(e) => setContactDraft(e.target.value)}
                  />
                  <div>
                    <label className="text-small font-medium text-muted">
                      {t.studioLogoLabel}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="mt-1 block w-full text-small text-muted"
                      />
                    </label>
                    {logoError ? (
                      <p role="alert" className="mt-1 text-small text-bad">
                        {logoError}
                      </p>
                    ) : null}
                    {logoDraft ? (
                      <div className="mt-2 flex items-center gap-3">
                        <img src={logoDraft} alt="Logo preview" className="h-10 w-10 border border-line object-contain" />
                        <button
                          type="button"
                          className="text-small text-bad underline"
                          onClick={() => setLogoDraft(undefined)}
                        >
                          {t.removeLogo}
                        </button>
                      </div>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <PrimaryButton
                      className="min-h-[36px] px-3 text-small"
                      onClick={() => {
                        onSaveProfile({
                          name: nameDraft,
                          tagline: taglineDraft,
                          contact: contactDraft,
                          logoDataUrl: logoDraft,
                        });
                        setProfileOpen(false);
                      }}
                    >
                      {t.saveHeader}
                    </PrimaryButton>
                    <SecondaryButton
                      className="min-h-[36px] px-3 text-small"
                      onClick={() => {
                        setNameDraft("");
                        setTaglineDraft("");
                        setContactDraft("");
                        setLogoDraft(undefined);
                        setLogoError(null);
                        onSaveProfile(null);
                        setProfileOpen(false);
                      }}
                    >
                      {t.clearHeader}
                    </SecondaryButton>
                  </div>
                </div>
              ) : null}
            </section>
          ) : null}
        </div>
      ) : null}
      {threadAnalysis?.isThread ? (
        <section className="mt-8 border border-line bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <h2 className="text-h2">Versioned Brief Diff ({threadAnalysis.versions.length} turns)</h2>
            <SecondaryButton onClick={() => onCopy(formatThreadDiff(threadAnalysis), "diff")}>
              <CopyIcon />
              {copied === "diff" ? "Copied" : "Copy Diff"}
            </SecondaryButton>
          </div>
          <pre className="mt-4 whitespace-pre-wrap font-mono text-small leading-relaxed text-ink">
            {formatThreadDiff(threadAnalysis)}
          </pre>
        </section>
      ) : null}
      <span className="sr-only" aria-live="polite">
        {copied === "brief" || copied === "all" ? "Copied" : copyFailed === "all" ? "Copy failed" : ""}
      </span>

      <PageActions
        left={<SecondaryButton onClick={onBack}>&larr; Back to Review</SecondaryButton>}
        right={<PrimaryButton onClick={onContinue}>Continue to Ask Client &rarr;</PrimaryButton>}
      />
    </div>
  );
}
