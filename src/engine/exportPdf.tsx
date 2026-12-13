import { Document, Font, Image, Page, StyleSheet, Text, View, pdf, type TextProps } from "@react-pdf/renderer";
import {
  BRIEF_I18N,
  formatRiskCounts,
  translateCategory,
  translatePointTitle,
  translateReason,
  translateRiskLevel,
  translateScoreLabel,
  type OutputLang,
} from "../i18n/brief";
import type { ReviewPoint } from "../types";
import type { ChecklistGroup } from "./generate";
import { type OpenQuestion, type ReadinessLabel, type RedFlag, type Risk } from "./insights";

export interface PdfReportData {
  lang?: OutputLang;
  request: string;
  date: string;
  score: number;
  scoreLabel: ReadinessLabel;
  risk: Risk;
  criticalGapsCount?: number;
  flags: RedFlag[];
  points: ReviewPoint[];
  brief: string;
  checklist: ChecklistGroup[];
  questions: OpenQuestion[];
}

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

const OK = "#15803D";
const WARN = "#B45309";
const BAD = "#B91C1C";
const RED = "#DC2626";
const MUTED = "#4B5563";
const INK = "#111827";
const RULE = "#E5E7EB";
const GRAY_BG = "#F5F5F5";
const RED_BG = "#FEF2F2";

const styles = StyleSheet.create({
  page: {
    paddingTop: 32,
    paddingBottom: 48,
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    borderBottomWidth: 1,
    borderBottomColor: RULE,
    paddingBottom: 10,
    marginBottom: 14,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  brandWord: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    color: "#000000",
  },
  brandDot: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    color: RED,
  },
  brandLang: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: MUTED,
    marginLeft: 6,
  },
  headerMeta: {
    alignItems: "flex-end",
  },
  headerEyebrow: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: MUTED,
    letterSpacing: 0.8,
  },
  headerDate: {
    fontSize: 8.5,
    color: MUTED,
    marginTop: 2,
  },
  kpiRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  kpiBox: {
    flex: 1,
    backgroundColor: GRAY_BG,
    borderWidth: 1,
    borderColor: RULE,
    padding: 8,
  },
  kpiEyebrow: {
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    color: MUTED,
    letterSpacing: 0.6,
  },
  kpiValue: {
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
    marginTop: 4,
  },
  kpiSub: {
    fontSize: 8,
    color: MUTED,
    marginTop: 3,
  },
  sectionHeader: {
    borderTopWidth: 1.2,
    borderTopColor: "#000000",
    paddingTop: 6,
    marginTop: 10,
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
  },
  quoteBox: {
    backgroundColor: GRAY_BG,
    borderLeftWidth: 3,
    borderLeftColor: "#000000",
    paddingVertical: 7,
    paddingHorizontal: 10,
    marginBottom: 6,
  },
  flagBox: {
    backgroundColor: RED_BG,
    borderLeftWidth: 3,
    borderLeftColor: RED,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginBottom: 4,
  },
  flagText: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: BAD,
  },
  pointRow: {
    borderBottomWidth: 0.5,
    borderBottomColor: RULE,
    paddingVertical: 4,
  },
  pointHeadline: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: INK,
  },
  pointReason: {
    fontSize: 8.2,
    color: MUTED,
    marginTop: 2,
  },
  briefText: {
    fontFamily: "Courier",
    fontSize: 8.5,
    lineHeight: 1.4,
    color: INK,
  },
  muted: {
    fontSize: 8.5,
    color: MUTED,
    marginBottom: 4,
  },
  listItem: {
    fontSize: 9,
    color: INK,
    marginBottom: 3,
    lineHeight: 1.35,
  },
  subHeading: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: "#000000",
    marginTop: 4,
    marginBottom: 3,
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
    fontSize: 8,
    color: MUTED,
  },
});

const INDIC_RE = /([\u0900-\u097F\u0C80-\u0CFF\u20B9]+)/g;
const HAS_INDIC_RE = /[\u0900-\u097F\u0C80-\u0CFF\u20B9]/;

/** Splits mixed Indic/Rupee + Latin text so Devanagari/Kannada/₹ use Noto Sans and ASCII uses Helvetica. */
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
  const indicFont = lang === "kn" ? "NotoSansKannada" : "NotoSansDevanagari";
  const latinFont = bold ? "Helvetica-Bold" : "Helvetica";
  const parts = text.split(INDIC_RE).filter(Boolean);
  return (
    <Text style={style}>
      {parts.map((part, index) => (
        <Text
          key={index}
          style={{
            fontFamily: HAS_INDIC_RE.test(part) ? indicFont : latinFont,
            fontWeight: bold ? "bold" : "normal",
          }}
        >
          {part}
        </Text>
      ))}
    </Text>
  );
}

export function BriefPdfDocument({ data }: { data: PdfReportData }) {
  const lang = data.lang ?? "en";
  const t = BRIEF_I18N[lang];
  const groups: Array<{ label: ReviewPoint["label"]; heading: string; color: string }> = [
    { label: "confirmed", heading: t.confirmed, color: OK },
    { label: "unclear", heading: t.unclear, color: WARN },
    { label: "missing", heading: t.missing, color: BAD },
  ];

  const confirmedCount = data.points.filter((p) => p.label === "confirmed" && Boolean(p.quote)).length;
  const unclearCount = data.points.filter((p) => p.label === "unclear").length;
  const missingCount = data.points.filter((p) => p.label === "missing").length;
  const scoreColor = data.scoreLabel === "Ready to quote" ? OK : data.scoreLabel === "Needs Clarification" ? WARN : BAD;
  const riskColor = data.risk.level === "Low" ? OK : data.risk.level === "Medium" ? WARN : BAD;
  const criticalCount = data.criticalGapsCount ?? 0;
  const toConfirm = data.points.filter((p) => p.label === "missing" || p.label === "unclear");
  const topQuestions = data.questions.slice(0, 5);

  return (
    <Document title={`BriefReady Scope Brief (${t.langName})`} author="BriefReady — Team Axovent">
      <Page size="A4" style={styles.page}>
        <View style={styles.topBar} fixed />

        <View style={styles.header}>
          <View style={[styles.brandRow, { alignItems: "center" }]}>
            <Image src={assetSrc("logo-mark.png")} style={{ width: 22, height: 22, marginRight: 6 }} />
            <Text style={styles.brandWord}>Brief</Text>
            <Text style={[styles.brandWord, { color: RED }]}>R</Text>
            <Text style={styles.brandWord}>eady</Text>
            <Text style={styles.brandDot}>.</Text>
            <MixedText text={` — (${t.langName})`} lang={lang} bold style={styles.brandLang} />
          </View>
          <View style={styles.headerMeta}>
            <MixedText text={t.clientIntakeSubtitle} lang={lang} bold style={styles.headerEyebrow} />
            <Text style={styles.headerDate}>{data.date}</Text>
          </View>
        </View>

        <View style={styles.kpiRow}>
          <View style={styles.kpiBox}>
            <MixedText text={t.readinessScore} lang={lang} bold style={styles.kpiEyebrow} />
            <Text style={[styles.kpiValue, { color: scoreColor }]}>{data.score}/100</Text>
            <MixedText text={translateScoreLabel(data.scoreLabel, lang)} lang={lang} style={styles.kpiSub} />
          </View>
          <View style={styles.kpiBox}>
            <MixedText text={t.risk} lang={lang} bold style={styles.kpiEyebrow} />
            <MixedText
              text={translateRiskLevel(data.risk.level, lang)}
              lang={lang}
              bold
              style={[styles.kpiValue, { color: riskColor }]}
            />
            <MixedText
              text={formatRiskCounts(data.risk.missing, data.risk.unclear, lang)}
              lang={lang}
              style={styles.kpiSub}
            />
          </View>
          <View style={styles.kpiBox}>
            <MixedText text={`${t.confirmed} / ${t.unclear}`} lang={lang} bold style={styles.kpiEyebrow} />
            <MixedText
              text={`${confirmedCount} ${t.confirmed}`}
              lang={lang}
              bold
              style={[styles.kpiValue, { color: "#000000" }]}
            />
            <MixedText
              text={`${unclearCount} ${t.unclear} · ${missingCount} ${t.missing}`}
              lang={lang}
              style={styles.kpiSub}
            />
          </View>
        </View>
        <MixedText
          text={
            criticalCount > 0
              ? `${criticalCount} ${t.criticalUnresolved} · ${t.formulaText}`
              : data.scoreLabel === "Ready to quote"
                ? `${t.allCriticalConfirmed} · ${t.formulaText}`
                : `${t.allCriticalConfirmed} (${t.scoreBelowThreshold}) · ${t.formulaText}`
          }
          lang={lang}
          style={styles.muted}
        />

        <View wrap={false}>
          <View style={styles.sectionHeader}>
            <MixedText text={t.originalRequest} lang={lang} bold style={[styles.sectionTitle, { color: "#000000" }]} />
          </View>
          <View style={styles.quoteBox}>
            <Text>&ldquo;{data.request}&rdquo;</Text>
          </View>
        </View>

        {data.flags.length > 0 ? (
          <View wrap={false}>
            <View style={styles.sectionHeader}>
              <MixedText
                text={`${t.redFlags} (${data.flags.length})`}
                lang={lang}
                bold
                style={[styles.sectionTitle, { color: BAD }]}
              />
            </View>
            {data.flags.map((flag) => (
              <View key={flag.rule.phrase} style={styles.flagBox}>
                <MixedText
                  text={`"${flag.quote}" - ${translateReason(flag.rule.why, lang)}`}
                  lang={lang}
                  bold
                  style={styles.flagText}
                />
              </View>
            ))}
          </View>
        ) : null}

        {groups.map((group) => {
          const items = data.points.filter((p) => {
            if (group.label === "confirmed") return p.label === "confirmed" && Boolean(p.quote);
            return p.label === group.label;
          });
          return (
            <View key={group.label} wrap={false}>
              <View style={styles.sectionHeader}>
                <MixedText
                  text={`${group.heading} (${items.length})`}
                  lang={lang}
                  bold
                  style={[styles.sectionTitle, { color: group.color }]}
                />
              </View>
              {items.length === 0 ? (
                <MixedText text={t.none} lang={lang} style={styles.muted} />
              ) : (
                items.map((point) => (
                  <View key={point.id} style={styles.pointRow}>
                    <MixedText
                      text={`${translateCategory(point.category, lang)}: ${translatePointTitle(point.title, lang)}${
                        point.quote ? `  [quote: "${point.quote}"]` : `  [${t.toBeConfirmed}]`
                      }`}
                      lang={lang}
                      bold
                      style={styles.pointHeadline}
                    />
                    {point.reason ? (
                      <MixedText text={translateReason(point.reason, lang)} lang={lang} style={styles.pointReason} />
                    ) : null}
                  </View>
                ))
              )}
            </View>
          );
        })}

        <View wrap={false}>
          <View style={styles.sectionHeader}>
            <MixedText text={t.suggestedBrief} lang={lang} bold style={[styles.sectionTitle, { color: "#000000" }]} />
          </View>
          <MixedText text={data.brief} lang={lang} style={styles.briefText} />
        </View>

        <View wrap={false}>
          <View style={styles.sectionHeader}>
            <MixedText
              text={`${t.notIncludedUntilConfirmed} (${toConfirm.length})`}
              lang={lang}
              bold
              style={[styles.sectionTitle, { color: BAD }]}
            />
          </View>
          <MixedText text={t.outOfScopeNote} lang={lang} style={styles.muted} />
          {toConfirm.length === 0 ? (
            <MixedText text={t.none} lang={lang} style={styles.muted} />
          ) : (
            toConfirm.map((point) => (
              <MixedText
                key={point.id}
                text={`- ${translatePointTitle(point.title, lang)}${
                  point.quote ? ` ("${point.quote}")` : ""
                } [${t.toBeConfirmed}]`}
                lang={lang}
                style={styles.listItem}
              />
            ))
          )}
        </View>

        <View wrap={false}>
          <View style={styles.sectionHeader}>
            <MixedText
              text={t.deliverablesChecklist}
              lang={lang}
              bold
              style={[styles.sectionTitle, { color: "#000000" }]}
            />
          </View>
          {data.checklist.map((group) => (
            <View key={group.title}>
              <MixedText text={group.title} lang={lang} bold style={styles.subHeading} />
              {group.items.length === 0 ? (
                <MixedText text={group.empty} lang={lang} style={styles.muted} />
              ) : (
                group.items.map((item, idx) => (
                  <MixedText
                    key={`${item.text}-${idx}`}
                    text={`[ ] ${item.text}${item.quote ? ` ("${item.quote}")` : ""}`}
                    lang={lang}
                    style={styles.listItem}
                  />
                ))
              )}
            </View>
          ))}
        </View>

        <View wrap={false}>
          <View style={styles.sectionHeader}>
            <MixedText
              text={t.questionsForClient}
              lang={lang}
              bold
              style={[styles.sectionTitle, { color: "#000000" }]}
            />
          </View>
          {topQuestions.length === 0 ? (
            <MixedText text={t.noOpenQuestions} lang={lang} style={styles.muted} />
          ) : (
            topQuestions.map((q, idx) => (
              <MixedText
                key={`${q.priority}-${idx}`}
                text={`${idx + 1}. [${q.priority}] ${q.question}`}
                lang={lang}
                style={styles.listItem}
              />
            ))
          )}
        </View>

        <View style={styles.footer} fixed>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Image src={assetSrc("logo-mark.png")} style={{ width: 11, height: 11, marginRight: 5 }} />
            <Text>Team Axovent · BriefReady - No quote, no Confirmed. | briefready-ochre.vercel.app</Text>
          </View>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

export async function buildBriefPdfBlob(data: PdfReportData): Promise<Blob> {
  return pdf(<BriefPdfDocument data={data} />).toBlob();
}

export function downloadPdfBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function exportBriefPdf(data: PdfReportData): Promise<void> {
  const blob = await buildBriefPdfBlob(data);
  const stamp = new Date().toISOString().slice(0, 10);
  const suffix = data.lang && data.lang !== "en" ? `-${data.lang}` : "";
  downloadPdfBlob(blob, `BriefReady-Brief${suffix}-${stamp}.pdf`);
}
