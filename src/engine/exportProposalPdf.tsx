import { Document, Font, Image, Page, StyleSheet, Text, View, pdf, type TextProps } from "@react-pdf/renderer";
import {
  BRIEF_I18N,
  translateCategory,
  translatePointTitle,
  translateRiskLevel,
  translateScoreLabel,
  type OutputLang,
} from "../i18n/brief";
import { slugifyProposalTitle, type ProposalData } from "./proposal";

const isBrowser =
  typeof window !== "undefined" &&
  typeof window.location?.origin === "string" &&
  window.location.origin.startsWith("http");

function fontSrc(file: string): string {
  return isBrowser ? `/fonts/${file}` : `public/fonts/${file}`;
}

function assetSrc(file: string): string {
  return isBrowser ? `/${file}` : `public/${file}`;
}

Font.register({
  family: "NotoSansDevanagari",
  fonts: [
    { src: fontSrc("NotoSansDevanagari-Regular.ttf"), fontWeight: "normal" },
    { src: fontSrc("NotoSansDevanagari-Bold.ttf"), fontWeight: "bold" },
  ],
});

Font.register({
  family: "NotoSansKannada",
  fonts: [
    { src: fontSrc("NotoSansKannada-Regular.ttf"), fontWeight: "normal" },
    { src: fontSrc("NotoSansKannada-Bold.ttf"), fontWeight: "bold" },
  ],
});

const RED = "#DC2626";
const BAD = "#B91C1C";
const INK = "#111827";
const MUTED = "#4B5563";
const RULE = "#E5E7EB";
const GRAY_BG = "#F9FAFB";
const LOCK_BG = "#FEF2F2";

const styles = StyleSheet.create({
  page: {
    paddingTop: 32,
    paddingBottom: 50,
    paddingHorizontal: 36,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    color: INK,
    backgroundColor: "#FFFFFF",
  },
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 6,
    backgroundColor: "#000000",
  },
  profileHeader: {
    borderBottomWidth: 1,
    borderBottomColor: RULE,
    paddingBottom: 8,
    marginBottom: 12,
  },
  profileName: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#000000",
  },
  profileMeta: {
    fontSize: 8.5,
    color: MUTED,
    marginTop: 2,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    borderBottomWidth: 1.5,
    borderBottomColor: "#000000",
    paddingBottom: 8,
    marginBottom: 14,
  },
  titleText: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: "#000000",
  },
  versionMeta: {
    fontSize: 9,
    color: MUTED,
    textAlign: "right",
  },
  sectionHeading: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#000000",
    borderBottomWidth: 1,
    borderBottomColor: "#000000",
    paddingBottom: 3,
    marginTop: 12,
    marginBottom: 6,
  },
  row: {
    borderBottomWidth: 0.5,
    borderBottomColor: RULE,
    paddingVertical: 4.5,
  },
  rowTitle: {
    fontSize: 9.2,
    fontFamily: "Helvetica-Bold",
    color: INK,
  },
  rowQuote: {
    fontSize: 8.4,
    color: MUTED,
    marginTop: 1.5,
  },
  lockBox: {
    backgroundColor: LOCK_BG,
    borderWidth: 1,
    borderColor: BAD,
    padding: 10,
    marginTop: 12,
  },
  lockTitle: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    color: BAD,
    marginBottom: 4,
  },
  lockClause: {
    fontSize: 8.8,
    color: INK,
    lineHeight: 1.35,
    marginBottom: 6,
  },
  lockItem: {
    fontSize: 8.8,
    color: INK,
    marginBottom: 2.5,
  },
  readinessBox: {
    backgroundColor: GRAY_BG,
    borderWidth: 1,
    borderColor: RULE,
    padding: 8,
    marginTop: 12,
  },
  signOffBox: {
    borderTopWidth: 1,
    borderTopColor: "#000000",
    marginTop: 14,
    paddingTop: 8,
  },
  signGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 8,
  },
  signCell: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: INK,
    paddingBottom: 28,
  },
  signLabel: {
    fontSize: 8.5,
    color: MUTED,
  },
  footer: {
    position: "absolute",
    bottom: 18,
    left: 36,
    right: 36,
    borderTopWidth: 0.8,
    borderTopColor: RULE,
    paddingTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 8,
    color: MUTED,
  },
});

const INDIC_RE = /([\u0900-\u097F\u0C80-\u0CFF\u20B9]+)/g;
const HAS_INDIC_RE = /[\u0900-\u097F\u0C80-\u0CFF\u20B9]/;

function MixedText({
  text,
  lang,
  bold = false,
  style,
}: {
  text: string;
  lang: OutputLang;
  bold?: boolean;
  style?: TextProps["style"];
}) {
  if (!HAS_INDIC_RE.test(text)) {
    return <Text style={style}>{text}</Text>;
  }
  const parts = text.split(INDIC_RE);
  const indicFamily = lang === "kn" ? "NotoSansKannada" : "NotoSansDevanagari";
  return (
    <Text style={style}>
      {parts.map((part, idx) => {
        if (!part) return null;
        const isIndic = HAS_INDIC_RE.test(part);
        return (
          <Text
            key={idx}
            style={{
              fontFamily: isIndic ? indicFamily : bold ? "Helvetica-Bold" : "Helvetica",
              fontWeight: bold ? "bold" : "normal",
            }}
          >
            {part}
          </Text>
        );
      })}
    </Text>
  );
}

function formatProposalDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function ProposalPdfDocument({ data }: { data: ProposalData }) {
  const lang = data.language;
  const t = BRIEF_I18N[lang];
  const formattedDate = formatProposalDate(data.generatedAt);

  const commercialRows: Array<{ label: string; value: string; quote: string }> = [];
  if (data.budget) commercialRows.push({ label: t.budgetLabel, value: data.budget.amountText, quote: data.budget.quote });
  if (data.deadline) commercialRows.push({ label: t.deadlineLabel, value: data.deadline.dateText, quote: data.deadline.quote });
  if (data.content) commercialRows.push({ label: t.contentProvidedBy, value: data.content.text, quote: data.content.quote });
  if (data.revisions) commercialRows.push({ label: t.revisionsLabel, value: data.revisions.text, quote: data.revisions.quote });
  if (data.approval) commercialRows.push({ label: t.approvalLabel, value: data.approval.text, quote: data.approval.quote });

  return (
    <Document title={`BriefReady Proposal - ${data.clientTitle} v${data.version}`} author="BriefReady">
      <Page size="A4" style={styles.page} wrap>
        <View style={styles.topBar} fixed />

        {/* 1. Optional Freelancer / Studio Header — omitted completely if no profile */}
        {data.profile ? (
          <View style={[styles.profileHeader, { flexDirection: "row", alignItems: "center" }]}>
            {data.profile.logoDataUrl ? (
              <Image
                src={data.profile.logoDataUrl}
                style={{ width: 32, height: 32, marginRight: 10, objectFit: "contain" }}
              />
            ) : null}
            <View>
              {data.profile.name ? <MixedText text={data.profile.name} lang={lang} bold style={styles.profileName} /> : null}
              {data.profile.tagline ? <MixedText text={data.profile.tagline} lang={lang} style={styles.profileMeta} /> : null}
              {data.profile.contact ? <MixedText text={data.profile.contact} lang={lang} style={styles.profileMeta} /> : null}
            </View>
          </View>
        ) : null}

        {/* 2 & 3. Client / Project Title + Proposal Heading + Date & Version */}
        <View style={styles.titleRow}>
          <View>
            <MixedText text={`${data.clientTitle} — ${t.proposalTitle}`} lang={lang} bold style={styles.titleText} />
            <MixedText text={`${t.langName}`} lang={lang} style={{ fontSize: 8.5, color: RED, marginTop: 2 }} />
          </View>
          <View>
            <MixedText
              text={`${formattedDate} · ${t.proposalVersionLabel} v${data.version}`}
              lang={lang}
              style={styles.versionMeta}
            />
          </View>
        </View>

        {/* 4. Confirmed Scope Table */}
        <View>
          <MixedText text={t.confirmedScopeHeading} lang={lang} bold style={styles.sectionHeading} />
          {data.scope.length === 0 ? (
            <MixedText text={t.noConfirmedScopeYet} lang={lang} style={{ fontSize: 9, color: MUTED, paddingVertical: 4 }} />
          ) : (
            data.scope.map((item, idx) => (
              <View key={`${item.category}-${idx}`} style={styles.row} wrap={false}>
                <MixedText
                  text={`${translateCategory(item.category, lang)}: ${translatePointTitle(item.label, lang)}`}
                  lang={lang}
                  bold
                  style={styles.rowTitle}
                />
                <MixedText text={`"${item.quote}"`} lang={lang} style={styles.rowQuote} />
              </View>
            ))
          )}
        </View>

        {/* 5. Commercial Terms (Confirmed Only) */}
        {commercialRows.length > 0 ? (
          <View wrap={false}>
            <MixedText text={t.commercialTermsHeading} lang={lang} bold style={styles.sectionHeading} />
            {commercialRows.map((row, idx) => (
              <View key={`${row.label}-${idx}`} style={styles.row}>
                <MixedText text={`${row.label}: ${row.value}`} lang={lang} bold style={styles.rowTitle} />
                <MixedText text={`"${row.quote}"`} lang={lang} style={styles.rowQuote} />
              </View>
            ))}
          </View>
        ) : null}

        {/* 6. Out-of-Scope Lock Clause */}
        <View style={styles.lockBox} wrap={false}>
          <MixedText text={t.outOfScopeLockHeading} lang={lang} bold style={styles.lockTitle} />
          <MixedText text={t.outOfScopeLockClause} lang={lang} style={styles.lockClause} />
          {data.outOfScope.length === 0 ? (
            <MixedText text={t.nothingOutOfScope} lang={lang} style={styles.lockItem} />
          ) : (
            data.outOfScope.map((item, idx) => {
              const statusText = item.status === "unclear" ? t.unclear : t.missing;
              return (
                <MixedText
                  key={`${item.category}-${idx}`}
                  text={`• ${translatePointTitle(item.label, lang)} (${statusText})`}
                  lang={lang}
                  style={styles.lockItem}
                />
              );
            })
          )}
        </View>

        {/* 7. Readiness at Quoting */}
        <View style={styles.readinessBox} wrap={false}>
          <MixedText
            text={`${t.readinessWhenQuoted}: ${data.readiness.score}/100 · ${translateScoreLabel(data.readiness.status as "Ready to quote" | "Needs Clarification" | "Not Ready", lang)} · ${translateRiskLevel(data.readiness.risk as "Low" | "Medium" | "High", lang)} ${t.risk}`}
            lang={lang}
            bold
            style={{ fontSize: 9, color: INK }}
          />
        </View>

        {/* 7.5 Open Questions (if any) */}
        {data.openQuestions && data.openQuestions.length > 0 ? (
          <View wrap={false}>
            <MixedText text={t.questionsForClient} lang={lang} bold style={styles.sectionHeading} />
            {data.openQuestions.map((q, idx) => (
              <MixedText key={idx} text={`${idx + 1}. ${q}`} lang={lang} style={styles.lockItem} />
            ))}
          </View>
        ) : null}

        {/* 8. Sign-off Block */}
        <View style={styles.signOffBox} wrap={false}>
          <MixedText text={t.signOffHeading} lang={lang} bold style={{ fontSize: 10, color: "#000000" }} />
          <View style={styles.signGrid}>
            <View style={styles.signCell}>
              <MixedText text={t.signOffName} lang={lang} style={styles.signLabel} />
            </View>
            <View style={styles.signCell}>
              <MixedText text={t.signOffDate} lang={lang} style={styles.signLabel} />
            </View>
            <View style={styles.signCell}>
              <MixedText text={t.signOffApproved} lang={lang} style={styles.signLabel} />
            </View>
          </View>
        </View>

        {/* 9. Footer */}
        <View style={styles.footer} fixed>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Image src={assetSrc("logo-mark.png")} style={{ width: 11, height: 11, marginRight: 5 }} />
            <MixedText
              text={`${t.generatedWithBriefReady} · ${t.proposalVersionLabel} v${data.version} · ${formattedDate}`}
              lang={lang}
            />
          </View>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

export async function buildProposalPdfBlob(data: ProposalData): Promise<Blob> {
  return pdf(<ProposalPdfDocument data={data} />).toBlob();
}

export async function exportProposalPdf(data: ProposalData): Promise<void> {
  const blob = await buildProposalPdfBlob(data);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `briefready-proposal-${slugifyProposalTitle(data.clientTitle)}-v${data.version}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
