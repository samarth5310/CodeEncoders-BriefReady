import type { ReviewPoint } from "../types";

export type OutputLang = "en" | "hi" | "kn";

export const OUTPUT_LANGUAGES: Array<{ code: OutputLang; label: string }> = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "kn", label: "ಕನ್ನಡ" },
];

export interface BriefDictionary {
  langName: string;
  suggestedBrief: string;
  deliverablesChecklist: string;
  questionsForClient: string;
  confirmed: string;
  unclear: string;
  missing: string;
  toBeConfirmed: string;
  included: string;
  notIncludedUntilConfirmed: string;
  readinessScore: string;
  risk: string;
  originalRequest: string;
  none: string;
  noOpenQuestions: string;
  projectBrief: string;
  confirmedFromRequest: string;
  nothingConfirmedYet: string;
  stillToBeConfirmed: string;
  allPointsConfirmed: string;
  contentProvidedBy: string;
  deadlineLabel: string;
  budgetLabel: string;
  confirmedDeliverables: string;
  ifConfirmedNotAgreed: string;
  nothingConfirmedDeliverable: string;
  nothingWaitingHere: string;
  redFlags: string;
  outOfScopeNote: string;
  formulaText: string;
  allCriticalConfirmed: string;
  criticalUnresolved: string;
  scoreBelowThreshold: string;
  editableWordingOnly: string;
  confirmedWorkOnly: string;
  tickingChecklistNote: string;
  clientIntakeSubtitle: string;
  briefSubtitle: string;
  copyBrief: string;
  copyAll: string;
  downloadPdf: string;
  whatsappHelperNote: string;
  pdfAttachNote: string;
  whatsappGreeting: string;
  whatsappClosing: string;
  emailSubject: string;
  emailSalutation: string;
  proposalTitle: string;
  proposalVersionLabel: string;
  dateLabel: string;
  confirmedScopeHeading: string;
  commercialTermsHeading: string;
  revisionsLabel: string;
  approvalLabel: string;
  outOfScopeLockHeading: string;
  outOfScopeLockClause: string;
  nothingOutOfScope: string;
  noConfirmedScopeYet: string;
  readinessWhenQuoted: string;
  signOffHeading: string;
  signOffName: string;
  signOffDate: string;
  signOffApproved: string;
  generatedWithBriefReady: string;
  snapshotHeading: string;
  proposalSummaryHeading: string;
  trimmedQuotesNote: string;
  snapshotFooterLine: string;
  generateProposalPdf: string;
  previewProposal: string;
  shareableSnapshotHeading: string;
  copySnapshotLink: string;
  copiedCheck: string;
  shareOnWhatsApp: string;
  proposalHeaderHeading: string;
  addHeader: string;
  editHeader: string;
  longSnapshotWarning: string;
  zeroBackendEyebrow: string;
  snapshotCardDesc: string;
  snapshotUrlLabel: string;
  charsLabel: string;
  whatsAppTextOnlyNote: string;
  copyShorterLink: string;
  noStudioHeaderSaved: string;
  closeLabel: string;
  studioLogoLabel: string;
  studioNamePlaceholder: string;
  studioTaglinePlaceholder: string;
  studioContactPlaceholder: string;
  saveHeader: string;
  clearHeader: string;
  removeLogo: string;
  lastGeneratedLabel: string;
  logoTooLargeError: string;
  logoOmittedNote: string;
  createYourOwnBrief: string;
  snapshotErrorTitle: string;
  openBriefReady: string;
}

export const BRIEF_I18N: Record<OutputLang, BriefDictionary> = {
  en: {
    langName: "English",
    suggestedBrief: "Suggested Brief",
    deliverablesChecklist: "Deliverables Checklist",
    questionsForClient: "Questions for Client",
    confirmed: "Confirmed",
    unclear: "Unclear",
    missing: "Missing",
    toBeConfirmed: "To Be Confirmed",
    included: "Included",
    notIncludedUntilConfirmed: "Not Included Until Confirmed",
    readinessScore: "Readiness Score",
    risk: "Risk",
    originalRequest: "Original request",
    none: "None.",
    noOpenQuestions: "No open questions - every point is confirmed.",
    projectBrief: "PROJECT BRIEF",
    confirmedFromRequest: "Confirmed from your request:",
    nothingConfirmedYet: "Nothing confirmed from the request yet.",
    stillToBeConfirmed: "Still to be confirmed:",
    allPointsConfirmed: "None - every point is confirmed.",
    contentProvidedBy: "Content provided by",
    deadlineLabel: "Deadline",
    budgetLabel: "Budget",
    confirmedDeliverables: "Confirmed deliverables",
    ifConfirmedNotAgreed: "If confirmed (not yet agreed)",
    nothingConfirmedDeliverable: "Nothing confirmed yet - every deliverable is still to be confirmed.",
    nothingWaitingHere: "Nothing waiting on confirmation here.",
    redFlags: "Red Flags",
    outOfScopeNote: "Anything in Not Included is out of scope for the quote.",
    formulaText: "Score = Σ(weight × evidence) ÷ Σ(weight) × 100 — Confirmed 1.0, Unclear 0.25, Missing 0. Critical gaps override the label.",
    allCriticalConfirmed: "All critical decisions confirmed",
    criticalUnresolved: "critical decision(s) unresolved",
    scoreBelowThreshold: "score below threshold due to unresolved open items",
    editableWordingOnly: "Editable - wording only, never new facts",
    confirmedWorkOnly: "Confirmed work only.",
    tickingChecklistNote: "Ticking changes this checklist only, never a point's label.",
    clientIntakeSubtitle: "CLIENT INTAKE & SCOPE BRIEF",
    briefSubtitle: "Confirmed details only. Everything else reads To Be Confirmed.",
    copyBrief: "Copy Brief",
    copyAll: "Copy All",
    downloadPdf: "Download PDF",
    whatsappHelperNote: "Opens WhatsApp Web / App with the message ready. You press Send.",
    pdfAttachNote: "PDF downloaded. In WhatsApp, tap + > Document and select BriefReady-Brief.pdf to attach it.",
    whatsappGreeting: "Hi! Thanks for the request. Before I share a quote, could you please confirm:",
    whatsappClosing: "Thanks - once I have this, I can quote accurately and avoid surprises later.",
    emailSubject: "Quick questions before I share your quote",
    emailSalutation: "Hi,",
    proposalTitle: "Proposal",
    proposalVersionLabel: "Proposal",
    dateLabel: "Date",
    confirmedScopeHeading: "Confirmed Scope",
    commercialTermsHeading: "Commercial Terms (Confirmed Only)",
    revisionsLabel: "Revisions",
    approvalLabel: "Approval",
    outOfScopeLockHeading: "Out-of-Scope Lock",
    outOfScopeLockClause:
      "The following items are NOT included in this quote. They will be added only after they are confirmed in writing, and may change the price and timeline.",
    nothingOutOfScope: "Nothing is currently out of scope — all checklist items are confirmed.",
    noConfirmedScopeYet: "No confirmed scope yet.",
    readinessWhenQuoted: "Readiness when quoted",
    signOffHeading: "Client Sign-Off",
    signOffName: "Name",
    signOffDate: "Date",
    signOffApproved: "Approved (Signature)",
    generatedWithBriefReady: "Generated with BriefReady",
    snapshotHeading: "Read-Only Brief Snapshot",
    proposalSummaryHeading: "Proposal Summary",
    trimmedQuotesNote:
      "Long quotes in this link were trimmed for URL length. Request the Proposal PDF from the sender for full verbatim text.",
    snapshotFooterLine:
      "Read-only snapshot generated with BriefReady. This link contains the brief data itself — no account or server involved. If anything differs from the PDF, the PDF + version applies.",
    generateProposalPdf: "Generate Proposal PDF",
    previewProposal: "Preview Proposal",
    shareableSnapshotHeading: "Shareable Snapshot Link",
    copySnapshotLink: "Copy Snapshot Link",
    copiedCheck: "Copied ✓",
    shareOnWhatsApp: "Share on WhatsApp",
    proposalHeaderHeading: "Proposal header (optional)",
    addHeader: "Add header",
    editHeader: "Edit",
    longSnapshotWarning: "Long link — some apps may truncate it; send the Proposal PDF instead.",
    zeroBackendEyebrow: "Zero-backend shareable link",
    snapshotCardDesc: "Encodes the read-only brief, proposal summary, and open questions into a #s= URL hash. No server, account, or database required.",
    snapshotUrlLabel: "Snapshot URL",
    charsLabel: "chars",
    whatsAppTextOnlyNote: "WhatsApp share sends the link as text only (wa.me cannot attach PDFs).",
    copyShorterLink: "Copy shorter link (trim quotes)",
    noStudioHeaderSaved: "No studio header saved",
    closeLabel: "Close",
    studioLogoLabel: "Studio logo (optional, max 200 KB)",
    studioNamePlaceholder: "Freelancer or studio name (e.g. Axovent Studio)",
    studioTaglinePlaceholder: "Tagline (optional)",
    studioContactPlaceholder: "Contact phone / email (optional)",
    saveHeader: "Save header",
    clearHeader: "Clear",
    removeLogo: "Remove logo",
    lastGeneratedLabel: "Last generated",
    logoTooLargeError: "Logo image must be under 200 KB.",
    logoOmittedNote: "Logo shown in Proposal PDF (omitted from link to keep URL short).",
    createYourOwnBrief: "Create your own brief",
    snapshotErrorTitle: "Snapshot link is invalid or corrupted",
    openBriefReady: "Open BriefReady",
  },
  hi: {
    langName: "हिन्दी",
    suggestedBrief: "सुझाया गया ब्रीफ",
    deliverablesChecklist: "डिलीवरेबल्स चेकलिस्ट",
    questionsForClient: "क्लाइंट के लिए प्रश्न",
    confirmed: "पुष्ट",
    unclear: "अस्पष्ट",
    missing: "अनुपलब्ध",
    toBeConfirmed: "पुष्टि होना बाकी",
    included: "शामिल",
    notIncludedUntilConfirmed: "पुष्टि होने तक शामिल नहीं",
    readinessScore: "तैयारी स्कोर",
    risk: "जोखिम",
    originalRequest: "मूल अनुरोध",
    none: "कोई नहीं।",
    noOpenQuestions: "कोई खुला प्रश्न नहीं - हर बिंदु की पुष्टि हो चुकी है।",
    projectBrief: "प्रोजेक्ट ब्रीफ",
    confirmedFromRequest: "आपके अनुरोध से पुष्ट बिंदु:",
    nothingConfirmedYet: "अनुरोध से अभी तक कोई बिंदु पुष्ट नहीं हुआ है।",
    stillToBeConfirmed: "पुष्टि होना बाकी:",
    allPointsConfirmed: "कोई नहीं - हर बिंदु की पुष्टि हो चुकी है।",
    contentProvidedBy: "सामग्री किसकी तरफ से",
    deadlineLabel: "समय सीमा",
    budgetLabel: "बजट",
    confirmedDeliverables: "पुष्ट डिलीवरेबल्स",
    ifConfirmedNotAgreed: "पुष्टि होने पर (अभी तय नहीं)",
    nothingConfirmedDeliverable: "अभी कुछ भी पुष्ट नहीं हुआ है - हर डिलीवरेबल की पुष्टि बाकी है।",
    nothingWaitingHere: "यहाँ पुष्टि के लिए कोई बिंदु लंबित नहीं है।",
    redFlags: "खतरे के संकेत",
    outOfScopeNote: "शामिल नहीं सूची में कोई भी बिंदु कोटेशन के दायरे से बाहर है।",
    formulaText: "स्कोर = Σ(भार × प्रमाण) ÷ Σ(भार) × 100 — पुष्ट 1.0, अस्पष्ट 0.25, अनुपलब्ध 0। महत्वपूर्ण कमियाँ स्थिति बदलती हैं।",
    allCriticalConfirmed: "सभी महत्वपूर्ण निर्णय पुष्ट हैं",
    criticalUnresolved: "महत्वपूर्ण निर्णय अनसुलझे",
    scoreBelowThreshold: "अन्य खुले बिंदुओं के कारण स्कोर कम है",
    editableWordingOnly: "संपादन योग्य - केवल भाषा, नए तथ्य नहीं",
    confirmedWorkOnly: "केवल पुष्ट काम।",
    tickingChecklistNote: "टिक करने से केवल यह चेकलिस्ट बदलती है, किसी बिंदु का लेबल नहीं।",
    clientIntakeSubtitle: "क्लाइंट इनटेक और स्कोप ब्रीफ",
    briefSubtitle: "केवल पुष्टि किए गए विवरण। बाकी सब 'पुष्टि किया जाना है' लिखा होगा।",
    copyBrief: "ब्रीफ कॉपी करें",
    copyAll: "सभी कॉपी करें",
    downloadPdf: "PDF डाउनलोड करें",
    whatsappHelperNote: "संदेश तैयार रखकर WhatsApp Web / App खुलता है। Send आप खुद दबाएँ।",
    pdfAttachNote: "PDF डाउनलोड हो गई। WhatsApp में + > Document दबाएँ और BriefReady-Brief.pdf चुनें।",
    whatsappGreeting: "नमस्ते! अनुरोध के लिए धन्यवाद। कोटेशन भेजने से पहले, कृपया इनकी पुष्टि करें:",
    whatsappClosing: "धन्यवाद - यह जानकारी मिलने के बाद मैं सटीक कोटेशन दे पाऊँगा और बाद में कोई उलझन नहीं होगी।",
    emailSubject: "कोटेशन साझा करने से पहले कुछ त्वरित प्रश्न",
    emailSalutation: "नमस्ते,",
    proposalTitle: "प्रस्ताव",
    proposalVersionLabel: "प्रस्ताव",
    dateLabel: "दिनांक",
    confirmedScopeHeading: "पुष्ट कार्यक्षेत्र",
    commercialTermsHeading: "व्यावसायिक शर्तें (केवल पुष्ट)",
    revisionsLabel: "संशोधन",
    approvalLabel: "स्वीकृति",
    outOfScopeLockHeading: "स्कोप-लॉक (दायरे से बाहर)",
    outOfScopeLockClause:
      "निम्नलिखित बिंदु इस कोटेशन में शामिल नहीं हैं। इन्हें केवल लिखित पुष्टि के बाद ही जोड़ा जाएगा, और इससे कीमत व समय सीमा बदल सकती है।",
    nothingOutOfScope: "फिलहाल कोई भी बिंदु दायरे से बाहर नहीं है — सभी बिंदु पुष्ट हैं।",
    noConfirmedScopeYet: "अभी तक कोई पुष्ट कार्यक्षेत्र नहीं है।",
    readinessWhenQuoted: "कोटेशन के समय तैयारी",
    signOffHeading: "क्लाइंट स्वीकृति हस्ताक्षर",
    signOffName: "नाम",
    signOffDate: "दिनांक",
    signOffApproved: "स्वीकृत (हस्ताक्षर)",
    generatedWithBriefReady: "BriefReady द्वारा निर्मित",
    snapshotHeading: "केवल-पठनीय ब्रीफ स्नैपशॉट",
    proposalSummaryHeading: "प्रस्ताव सारांश",
    trimmedQuotesNote:
      "लिंक की लंबाई के लिए इस स्नैपशॉट में लंबे उद्धरण संक्षिप्त किए गए हैं। पूर्ण पाठ के लिए प्रेषक से प्रस्ताव PDF माँगें।",
    snapshotFooterLine:
      "BriefReady से बना केवल-पठनीय स्नैपशॉट। इस लिंक में स्वयं ब्रीफ डेटा है — कोई खाता या सर्वर शामिल नहीं। यदि PDF से कोई अंतर हो, तो PDF + संस्करण मान्य होगा।",
    generateProposalPdf: "प्रस्ताव PDF बनाएँ",
    previewProposal: "प्रस्ताव पूर्वावलोकन",
    shareableSnapshotHeading: "शेयर करने योग्य स्नैपशॉट लिंक",
    copySnapshotLink: "स्नैपशॉट लिंक कॉपी करें",
    copiedCheck: "कॉपी हो गया ✓",
    shareOnWhatsApp: "WhatsApp पर साझा करें",
    proposalHeaderHeading: "प्रस्ताव हेडर (वैकल्पिक)",
    addHeader: "हेडर जोड़ें",
    editHeader: "संपादित करें",
    longSnapshotWarning: "लंबा लिंक — कुछ ऐप इसे काट सकते हैं; इसके बजाय प्रस्ताव PDF भेजें।",
    zeroBackendEyebrow: "बिना-सर्वर शेयर करने योग्य लिंक",
    snapshotCardDesc: "केवल-पठनीय ब्रीफ, प्रस्ताव सारांश और खुले प्रश्नों को #s= URL हैश में संकलित करता है। कोई सर्वर, खाता या डेटाबेस नहीं।",
    snapshotUrlLabel: "स्नैपशॉट URL",
    charsLabel: "अक्षर",
    whatsAppTextOnlyNote: "WhatsApp शेयर लिंक को केवल टेक्स्ट के रूप में भेजता है (wa.me PDF संलग्न नहीं कर सकता)।",
    copyShorterLink: "छोटा लिंक कॉपी करें (उद्धरण संक्षिप्त)",
    noStudioHeaderSaved: "कोई स्टूडियो हेडर सहेजा नहीं गया",
    closeLabel: "बंद करें",
    studioLogoLabel: "स्टूडियो लोगो (वैकल्पिक, अधिकतम 200 KB)",
    studioNamePlaceholder: "फ्रीलांसर या स्टूडियो का नाम (जैसे Axovent Studio)",
    studioTaglinePlaceholder: "टैगलाइन (वैकल्पिक)",
    studioContactPlaceholder: "संपर्क फ़ोन / ईमेल (वैकल्पिक)",
    saveHeader: "हेडर सहेजें",
    clearHeader: "हटाएँ",
    removeLogo: "लोगो हटाएँ",
    lastGeneratedLabel: "अंतिम बार निर्मित",
    logoTooLargeError: "लोगो छवि 200 KB से कम होनी चाहिए।",
    logoOmittedNote: "लोगो प्रस्ताव PDF में दिखाया गया है (लिंक छोटा रखने के लिए URL में शामिल नहीं)।",
    createYourOwnBrief: "अपना ब्रीफ बनाएँ",
    snapshotErrorTitle: "स्नैपशॉट लिंक अमान्य या क्षतिग्रस्त है",
    openBriefReady: "BriefReady खोलें",
  },
  kn: {
    langName: "ಕನ್ನಡ",
    suggestedBrief: "ಸೂಚಿಸಿದ ಬ್ರೀಫ್",
    deliverablesChecklist: "ಡೆಲಿವರಬಲ್ಸ್ ಪರಿಶೀಲನಾ ಪಟ್ಟಿ",
    questionsForClient: "ಕ್ಲೈಂಟ್‌ಗಾಗಿ ಪ್ರಶ್ನೆಗಳು",
    confirmed: "ದೃಢಪಟ್ಟಿದೆ",
    unclear: "ಅಸ್ಪಷ್ಟ",
    missing: "ಲಭ್ಯವಿಲ್ಲ",
    toBeConfirmed: "ದೃಢೀಕರಿಸಬೇಕಾಗಿದೆ",
    included: "ಸೇರಿಸಲಾಗಿದೆ",
    notIncludedUntilConfirmed: "ದೃಢೀಕರಿಸುವವರೆಗೆ ಸೇರಿಸಲಾಗುವುದಿಲ್ಲ",
    readinessScore: "ಸಿದ್ಧತೆ ಅಂಕ",
    risk: "ಅಪಾಯ",
    originalRequest: "ಮೂಲ ವಿನಂತಿ",
    none: "ಯಾವುದೂ ಇಲ್ಲ.",
    noOpenQuestions: "ಯಾವುದೇ ಬಾಕಿ ಪ್ರಶ್ನೆಗಳಿಲ್ಲ - ಎಲ್ಲಾ ಅಂಶಗಳು ದೃಢಪಟ್ಟಿವೆ.",
    projectBrief: "ಪ್ರಾಜೆಕ್ಟ್ ಬ್ರೀಫ್",
    confirmedFromRequest: "ನಿಮ್ಮ ವಿನಂತಿಯಿಂದ ದೃಢಪಟ್ಟ ಅಂಶಗಳು:",
    nothingConfirmedYet: "ವಿನಂತಿಯಿಂದ ಇನ್ನೂ ಯಾವುದೂ ದೃಢಪಟ್ಟಿಲ್ಲ.",
    stillToBeConfirmed: "ಇನ್ನೂ ದೃಢೀಕರಿಸಬೇಕಾಗಿದೆ:",
    allPointsConfirmed: "ಯಾವುದೂ ಇಲ್ಲ - ಎಲ್ಲಾ ಅಂಶಗಳು ದೃಢಪಟ್ಟಿವೆ.",
    contentProvidedBy: "ವಿಷಯವನ್ನು ಒದಗಿಸುವವರು",
    deadlineLabel: "ಗಡುವು",
    budgetLabel: "ಬಜೆಟ್",
    confirmedDeliverables: "ದೃಢಪಟ್ಟ ಡೆಲಿವರಬಲ್ಸ್",
    ifConfirmedNotAgreed: "ದೃಢಪಟ್ಟರೆ (ಇನ್ನೂ ಒಪ್ಪಿಗೆಯಾಗಿಲ್ಲ)",
    nothingConfirmedDeliverable: "ಇನ್ನೂ ಯಾವುದೂ ದೃಢಪಟ್ಟಿಲ್ಲ - ಪ್ರತಿಯೊಂದು ಡೆಲಿವರಬಲ್ ದೃಢೀಕರಿಸಬೇಕಾಗಿದೆ.",
    nothingWaitingHere: "ಇಲ್ಲಿ ದೃಢೀಕರಣಕ್ಕಾಗಿ ಯಾವುದೂ ಬಾಕಿ ಇಲ್ಲ.",
    redFlags: "ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳು",
    outOfScopeNote: "ಸೇರಿಸಲಾಗಿಲ್ಲ ಪಟ್ಟಿಯಲ್ಲಿರುವ ಯಾವುದೇ ಅಂಶವು ದರಪಟ್ಟಿಯ ವ್ಯಾಪ್ತಿಯಿಂದ ಹೊರಗಿದೆ.",
    formulaText: "ಅಂಕ = Σ(ತೂಕ × ಪುರಾವೆ) ÷ Σ(ತೂಕ) × 100 — ದೃಢಪಟ್ಟಿದೆ 1.0, ಅಸ್ಪಷ್ಟ 0.25, ಲಭ್ಯವಿಲ್ಲ 0. ಪ್ರಮುಖ ಕೊರತೆಗಳು ಸ್ಥಿತಿಯನ್ನು ಬದಲಿಸುತ್ತವೆ.",
    allCriticalConfirmed: "ಎಲ್ಲಾ ಪ್ರಮುಖ ನಿರ್ಧಾರಗಳು ದೃಢಪಟ್ಟಿವೆ",
    criticalUnresolved: "ಪ್ರಮುಖ ನಿರ್ಧಾರ(ಗಳು) ಬಾಕಿ ಇವೆ",
    scoreBelowThreshold: "ಇತರ ಬಾಕಿ ಅಂಶಗಳಿಂದಾಗಿ ಅಂಕ ಕಡಿಮೆಯಾಗಿದೆ",
    editableWordingOnly: "ಸಂಪಾದಿಸಬಹುದು - ಭಾಷೆ ಮಾತ್ರ, ಹೊಸ ಸತ್ಯಗಳಲ್ಲ",
    confirmedWorkOnly: "ದೃಢಪಟ್ಟ ಕೆಲಸ ಮಾತ್ರ.",
    tickingChecklistNote: "ಟಿಕ್ ಮಾಡುವುದರಿಂದ ಈ ಪರಿಶೀಲನಾ ಪಟ್ಟಿ ಮಾತ್ರ ಬದಲಾಗುತ್ತದೆ, ಲೇಬಲ್ ಅಲ್ಲ.",
    clientIntakeSubtitle: "ಕ್ಲೈಂಟ್ ಇಂಟೇಕ್ ಮತ್ತು ಸ್ಕೋಪ್ ಬ್ರೀಫ್",
    briefSubtitle: "ದೃಢೀಕರಿಸಿದ ವಿವರಗಳು ಮಾತ್ರ. ಉಳಿದೆಲ್ಲವೂ 'ದೃಢೀಕರಿಸಬೇಕಾಗಿದೆ' ಎಂದು ಓದಲಾಗುತ್ತದೆ।",
    copyBrief: "ಬ್ರೀಫ್ ನಕಲಿಸಿ",
    copyAll: "ಎಲ್ಲವನ್ನೂ ನಕಲಿಸಿ",
    downloadPdf: "PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    whatsappHelperNote: "ಸಂದೇಶ ಸಿದ್ಧವಾಗಿರುವ WhatsApp Web / App ತೆರೆಯುತ್ತದೆ. Send ನೀವೇ ಒತ್ತಿ.",
    pdfAttachNote: "PDF ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ. WhatsApp ನಲ್ಲಿ + > Document ಒತ್ತಿ BriefReady-Brief.pdf ಆಯ್ಕೆಮಾಡಿ.",
    whatsappGreeting: "ನಮಸ್ಕಾರ! ನಿಮ್ಮ ವಿನಂತಿಗೆ ಧನ್ಯವಾದಗಳು. ದರಪಟ್ಟಿ ಕಳುಹಿಸುವ ಮೊದಲು, ದಯವಿಟ್ಟು ಇವುಗಳನ್ನು ದೃಢೀಕರಿಸಿ:",
    whatsappClosing: "ಧನ್ಯವಾದಗಳು - ಈ ಮಾಹಿತಿ ಸಿಕ್ಕ ನಂತರ ನಿಖರವಾದ ದರಪಟ್ಟಿ ನೀಡಲು ಸಾಧ್ಯವಾಗುತ್ತದೆ.",
    emailSubject: "ದರಪಟ್ಟಿ ಹಂಚಿಕೊಳ್ಳುವ ಮೊದಲು ಕೆಲವು ಪ್ರಶ್ನೆಗಳು",
    emailSalutation: "ನಮಸ್ಕಾರ,",
    proposalTitle: "ಪ್ರಸ್ತಾವನೆ",
    proposalVersionLabel: "ಪ್ರಸ್ತಾವನೆ",
    dateLabel: "ದಿನಾಂಕ",
    confirmedScopeHeading: "ದೃಢಪಟ್ಟ ವ್ಯಾಪ್ತಿ",
    commercialTermsHeading: "ವಾಣಿಜ್ಯ ನಿಯಮಗಳು (ದೃಢಪಟ್ಟವು ಮಾತ್ರ)",
    revisionsLabel: "ತಿದ್ದುಪಡಿಗಳು",
    approvalLabel: "ಅನುಮೋದನೆ",
    outOfScopeLockHeading: "ವ್ಯಾಪ್ತಿ-ಬಾಹಿರ ಲಾಕ್",
    outOfScopeLockClause:
      "ಕೆಳಗಿನ ಅಂಶಗಳು ಈ ದರಪಟ್ಟಿಯಲ್ಲಿ ಸೇರಿಲ್ಲ. ಅವುಗಳನ್ನು ಲಿಖಿತವಾಗಿ ದೃಢೀಕರಿಸಿದ ನಂತರ ಮಾತ್ರ ಸೇರಿಸಲಾಗುತ್ತದೆ, ಮತ್ತು ಇದರಿಂದ ಬೆಲೆ ಹಾಗೂ ಸಮಯಾವಧಿ ಬದಲಾಗಬಹುದು.",
    nothingOutOfScope: "ಪ್ರಸ್ತುತ ಯಾವ ಅಂಶವೂ ವ್ಯಾಪ್ತಿಯಿಂದ ಹೊರಗಿಲ್ಲ — ಎಲ್ಲಾ ಅಂಶಗಳು ದೃಢಪಟ್ಟಿವೆ.",
    noConfirmedScopeYet: "ಇನ್ನೂ ಯಾವುದೇ ದೃಢಪಟ್ಟ ವ್ಯಾಪ್ತಿ ಇಲ್ಲ.",
    readinessWhenQuoted: "ದರಪಟ್ಟಿ ನೀಡುವಾಗಿನ ಸಿದ್ಧತೆ",
    signOffHeading: "ಕ್ಲೈಂಟ್ ಅನುಮೋದನೆ ಸಹಿ",
    signOffName: "ಹೆಸರು",
    signOffDate: "ದಿನಾಂಕ",
    signOffApproved: "ಅನುಮೋದಿಸಲಾಗಿದೆ (ಸಹಿ)",
    generatedWithBriefReady: "BriefReady ಮೂಲಕ ರಚಿಸಲಾಗಿದೆ",
    snapshotHeading: "ಓದಲು ಮಾತ್ರ ಬ್ರೀಫ್ ಸ್ನ್ಯಾಪ್‌ಶಾಟ್",
    proposalSummaryHeading: "ಪ್ರಸ್ತಾವನೆ ಸಾರಾಂಶ",
    trimmedQuotesNote:
      "ಲಿಂಕ್ ಉದ್ದಕ್ಕಾಗಿ ಈ ಸ್ನ್ಯಾಪ್‌ಶಾಟ್‌ನಲ್ಲಿ ದೀರ್ಘ ಉಲ್ಲೇಖಗಳನ್ನು ಸಂಕ್ಷಿಪ್ತಗೊಳಿಸಲಾಗಿದೆ. ಪೂರ್ಣ ಪಠ್ಯಕ್ಕಾಗಿ ಕಳುಹಿಸಿದವರಿಂದ ಪ್ರಸ್ತಾವನೆ PDF ಕೇಳಿ.",
    snapshotFooterLine:
      "BriefReady ನಿಂದ ರಚಿಸಲಾದ ಓದಲು-ಮಾತ್ರ ಸ್ನ್ಯಾಪ್‌ಶಾಟ್. ಈ ಲಿಂಕ್ ಬ್ರೀಫ್ ಡೇಟಾವನ್ನು ಸ್ವತಃ ಒಳಗೊಂಡಿದೆ — ಯಾವುದೇ ಖಾತೆ ಅಥವಾ ಸರ್ವರ್ ಇಲ್ಲ. PDF ಗಿಂತ ಭಿನ್ನವಾಗಿದ್ದರೆ, PDF + ಆವೃತ್ತಿ ಅನ್ವಯವಾಗುತ್ತದೆ.",
    generateProposalPdf: "ಪ್ರಸ್ತಾವನೆ PDF ರಚಿಸಿ",
    previewProposal: "ಪ್ರಸ್ತಾವನೆ ಪೂರ್ವವೀಕ್ಷಣೆ",
    shareableSnapshotHeading: "ಹಂಚಿಕೊಳ್ಳಬಹುದಾದ ಸ್ನ್ಯಾಪ್‌ಶಾಟ್ ಲಿಂಕ್",
    copySnapshotLink: "ಸ್ನ್ಯಾಪ್‌ಶಾಟ್ ಲಿಂಕ್ ನಕಲಿಸಿ",
    copiedCheck: "ನಕಲಿಸಲಾಗಿದೆ ✓",
    shareOnWhatsApp: "WhatsApp ನಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಿ",
    proposalHeaderHeading: "ಪ್ರಸ್ತಾವನೆ ಹೆಡರ್ (ಐಚ್ಛಿಕ)",
    addHeader: "ಹೆಡರ್ ಸೇರಿಸಿ",
    editHeader: "ಸಂಪಾದಿಸಿ",
    longSnapshotWarning: "ಉದ್ದವಾದ ಲಿಂಕ್ — ಕೆಲವು ಅಪ್ಲಿಕೇಶನ್‌ಗಳು ಇದನ್ನು ಕತ್ತರಿಸಬಹುದು; ಬದಲಿಗೆ ಪ್ರಸ್ತಾವನೆ PDF ಕಳುಹಿಸಿ.",
    zeroBackendEyebrow: "ಸರ್ವರ್-ರಹಿತ ಹಂಚಿಕೆ ಲಿಂಕ್",
    snapshotCardDesc: "ಓದಲು-ಮಾತ್ರ ಬ್ರೀಫ್, ಪ್ರಸ್ತಾವನೆ ಸಾರಾಂಶ ಮತ್ತು ಬಾಕಿ ಪ್ರಶ್ನೆಗಳನ್ನು #s= URL ಹ್ಯಾಶ್‌ನಲ್ಲಿ ಸಂಗ್ರಹಿಸುತ್ತದೆ. ಸರ್ವರ್, ಖಾತೆ ಅಥವಾ ಡೇಟಾಬೇಸ್ ಅಗತ್ಯವಿಲ್ಲ.",
    snapshotUrlLabel: "ಸ್ನ್ಯಾಪ್‌ಶಾಟ್ URL",
    charsLabel: "ಅಕ್ಷರಗಳು",
    whatsAppTextOnlyNote: "WhatsApp ಹಂಚಿಕೆ ಲಿಂಕ್ ಅನ್ನು ಪಠ್ಯವಾಗಿ ಮಾತ್ರ ಕಳುಹಿಸುತ್ತದೆ (wa.me PDF ಲಗತ್ತಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ).",
    copyShorterLink: "ಚಿಕ್ಕ ಲಿಂಕ್ ನಕಲಿಸಿ (ಉಲ್ಲೇಖಗಳನ್ನು ಸಂಕ್ಷಿಪ್ತಗೊಳಿಸಿ)",
    noStudioHeaderSaved: "ಯಾವುದೇ ಸ್ಟುಡಿಯೋ ಹೆಡರ್ ಉಳಿಸಿಲ್ಲ",
    closeLabel: "ಮುಚ್ಚಿ",
    studioLogoLabel: "ಸ್ಟುಡಿಯೋ ಲೋಗೋ (ಐಚ್ಛಿಕ, ಗರಿಷ್ಠ 200 KB)",
    studioNamePlaceholder: "ಫ್ರೀಲ್ಯಾನ್ಸರ್ ಅಥವಾ ಸ್ಟುಡಿಯೋ ಹೆಸರು (ಉದಾ. Axovent Studio)",
    studioTaglinePlaceholder: "ಟ್ಯಾಗ್‌ಲೈನ್ (ಐಚ್ಛಿಕ)",
    studioContactPlaceholder: "ಸಂಪರ್ಕ ಫೋನ್ / ಇಮೇಲ್ (ಐಚ್ಛಿಕ)",
    saveHeader: "ಹೆಡರ್ ಉಳಿಸಿ",
    clearHeader: "ತೆರವುಗೊಳಿಸಿ",
    removeLogo: "ಲೋಗೋ ತೆಗೆದುಹಾಕಿ",
    lastGeneratedLabel: "ಕೊನೆಯದಾಗಿ ರಚಿಸಿದ್ದು",
    logoTooLargeError: "ಲೋಗೋ ಚಿತ್ರ 200 KB ಗಿಂತ ಕಡಿಮೆಯಿರಬೇಕು.",
    logoOmittedNote: "ಲೋಗೋ ಪ್ರಸ್ತಾವನೆ PDF ನಲ್ಲಿ ತೋರಿಸಲಾಗಿದೆ (ಲಿಂಕ್ ಚಿಕ್ಕದಾಗಿಡಲು URL ನಿಂದ ಹೊರಗಿಡಲಾಗಿದೆ).",
    createYourOwnBrief: "ನಿಮ್ಮ ಸ್ವಂತ ಬ್ರೀಫ್ ರಚಿಸಿ",
    snapshotErrorTitle: "ಸ್ನ್ಯಾಪ್‌ಶಾಟ್ ಲಿಂಕ್ ಅಮಾನ್ಯವಾಗಿದೆ ಅಥವಾ ಹಾನಿಗೊಳಗಾಗಿದೆ",
    openBriefReady: "BriefReady ತೆರೆಯಿರಿ",
  },
};

const CATEGORY_I18N: Record<Exclude<OutputLang, "en">, Record<string, string>> = {
  hi: {
    Deliverable: "डिलीवरेबल",
    Pages: "पेज",
    Features: "फीचर्स",
    Platform: "प्लेटफ़ॉर्म",
    Content: "सामग्री",
    Topics: "विषय",
    Footage: "फुटेज",
    Duration: "अवधि",
    Deadline: "समय सीमा",
    Budget: "बजट",
    Revisions: "संशोधन",
    Approval: "स्वीकृति",
    "Definition of done": "काम पूरा होने की शर्तें",
    Technical: "तकनीकी आधार",
    Files: "फाइल फॉर्मेट",
    Usage: "उपयोग",
    Style: "स्टाइल",
    Scope: "स्कोप",
    Quality: "गुणवत्ता",
    Location: "स्थान",
    Custom: "अन्य",
  },
  kn: {
    Deliverable: "ಡೆಲಿವರಬಲ್",
    Pages: "ಪುಟಗಳು",
    Features: "ವೈಶಿಷ್ಟ್ಯಗಳು",
    Platform: "ಪ್ಲಾಟ್‌ಫಾರ್ಮ್",
    Content: "ವಿಷಯ",
    Topics: "ವಿಷಯಗಳು",
    Footage: "ಫುಟೇಜ್",
    Duration: "ಅವಧಿ",
    Deadline: "ಗಡುವು",
    Budget: "ಬಜೆಟ್",
    Revisions: "ತಿದ್ದುಪಡಿಗಳು",
    Approval: "ಅನುಮೋದನೆ",
    "Definition of done": "ಕೆಲಸ ಪೂರ್ಣಗೊಳ್ಳುವಿಕೆ",
    Technical: "ತಾಂತ್ರಿಕ ವಿವರ",
    Files: "ಫೈಲ್ ಫಾರ್ಮ್ಯಾಟ್",
    Usage: "ಬಳಕೆ",
    Style: "ಶೈಲಿ",
    Scope: "ವ್ಯಾಪ್ತಿ",
    Quality: "ಗುಣಮಟ್ಟ",
    Location: "ಸ್ಥಳ",
    Custom: "ಇತರೆ",
  },
};

const TITLE_I18N: Record<Exclude<OutputLang, "en">, Record<string, string>> = {
  hi: {
    Website: "वेबसाइट",
    "Landing page": "लैंडिंग पेज",
    "E-commerce store": "ई-कॉमर्स स्टोर",
    Portfolio: "पोर्टफोलियो",
    Dashboard: "डैशबोर्ड",
    "Web app": "वेब ऐप",
    "Mobile app": "मोबाइल ऐप",
    App: "ऐप",
    Logo: "लोगो",
    Poster: "पोस्टर",
    "Social media content": "सोशल मीडिया सामग्री",
    Video: "वीडियो",
    "Blog articles": "ब्लॉग लेख",
    "Contact form": "संपर्क फ़ॉर्म",
    Booking: "बुकिंग",
    "Online payment": "ऑनलाइन भुगतान",
    "Login / signup": "लॉगिन / साइनअप",
    Gallery: "गैलरी",
    "Gallery / photos": "गैलरी / फ़ोटो",
    Menu: "मेनू",
    Blog: "ब्लॉग",
    Search: "खोज",
    "WhatsApp button": "व्हाट्सएप बटन",
    Chat: "चैट",
    Map: "मैप",
    Newsletter: "न्यूज़लेटर",
    "Admin panel": "एडमिन पैनल",
    "File upload": "फाइल अपलोड",
    Tracking: "ट्रैकिंग",
    "Online ordering": "ऑनलाइन ऑर्डरिंग",
    Delivery: "डिलीवरी",
    Takeaway: "टेकअवे",
    "Domain & hosting": "डोमेन और होस्टिंग",
    "Number and list of pages": "पेजों की संख्या और सूची",
    "Features and functionality": "फीचर्स और कार्यक्षमता",
    "Platform - iOS, Android or web": "प्लेटफ़ॉर्म - iOS, Android या वेब",
    "Who provides text and images": "टेक्स्ट और इमेज कौन देगा",
    "What the posts should cover": "पोस्ट में क्या विषय होंगे",
    "Who films and provides the footage": "फुटेज कौन शूट करके देगा",
    "How long the work continues": "काम कितने समय तक चलेगा",
    "A real delivery date": "सटीक डिलीवरी तारीख",
    "Budget or price basis": "बजट या कीमत का आधार",
    "Number of revision rounds": "संशोधन (revisions) के राउंड",
    "Who approves each piece of work": "अंतिम स्वीकृति कौन देगा",
    "Approval and what handover includes": "स्वीकृति और हैंडओवर में क्या शामिल है",
    "Domain, hosting and brand files": "डोमेन, होस्टिंग और ब्रांड फाइलें",
    "Deliverable file formats": "डिलीवरेबल फाइल फॉर्मेट",
    "Where the work will be used": "काम का उपयोग कहाँ होगा",
    "Visual style": "विजुअल स्टाइल",
    "Delivery date": "डिलीवरी तारीख",
    Scope: "स्कोप",
    "Quality standard": "गुणवत्ता मानक",
    "Open list": "अधूरी सूची",
  },
  kn: {
    Website: "ವೆಬ್‌ಸೈಟ್",
    "Landing page": "ಲ್ಯಾಂಡಿಂಗ್ ಪೇಜ್",
    "E-commerce store": "ಇ-ಕಾಮರ್ಸ್ ಸ್ಟೋರ್",
    Portfolio: "ಪೋರ್ಟ್‌ಫೋಲಿಯೋ",
    Dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    "Web app": "ವೆಬ್ ಆ್ಯಪ್",
    "Mobile app": "ಮೊಬೈಲ್ ಆ್ಯಪ್",
    App: "ಆ್ಯಪ್",
    Logo: "ಲೋಗೋ",
    Poster: "ಪೋಸ್ಟರ್",
    "Social media content": "ಸೋಶಿಯಲ್ ಮೀಡಿಯಾ ವಿಷಯ",
    Video: "ವಿಡಿಯೋ",
    "Blog articles": "ಬ್ಲಾಗ್ ಲೇಖನಗಳು",
    "Contact form": "ಸಂಪರ್ಕ ಫಾರ್ಮ್",
    Booking: "ಬುಕಿಂಗ್",
    "Online payment": "ಆನ್‌ಲೈನ್ ಪಾವತಿ",
    "Login / signup": "ಲಾಗಿನ್ / ಸೈನ್‌ಅಪ್",
    Gallery: "ಗ್ಯಾಲರಿ",
    "Gallery / photos": "ಗ್ಯಾಲರಿ / ಫೋಟೋಗಳು",
    Menu: "ಮೆನು",
    Blog: "ಬ್ಲಾಗ್",
    Search: "ಹುಡುಕಾಟ",
    "WhatsApp button": "ವಾಟ್ಸಾಪ್ ಬಟನ್",
    Chat: "ಚಾಟ್",
    Map: "ನಕ್ಷೆ",
    Newsletter: "ನ್ಯೂಸ್‌ಲೆಟರ್",
    "Admin panel": "ಅಡ್ಮಿನ್ ಪ್ಯಾನೆಲ್",
    "File upload": "ಫೈಲ್ ಅಪ್‌ಲೋಡ್",
    Tracking: "ಟ್ರ್ಯಾಕಿಂಗ್",
    "Online ordering": "ಆನ್‌ಲೈನ್ ಆರ್ಡರಿಂಗ್",
    Delivery: "ಡೆಲಿವರಿ",
    Takeaway: "ಟೇಕ್‌ಅವೇ",
    "Domain & hosting": "ಡೊಮೇನ್ ಮತ್ತು ಹೋಸ್ಟಿಂಗ್",
    "Number and list of pages": "ಪುಟಗಳ ಸಂಖ್ಯೆ ಮತ್ತು ಪಟ್ಟಿ",
    "Features and functionality": "ವೈಶಿಷ್ಟ್ಯಗಳು ಮತ್ತು ಕಾರ್ಯವಿಧಾನ",
    "Platform - iOS, Android or web": "ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ - iOS, Android ಅಥವಾ ವೆಬ್",
    "Who provides text and images": "ಪಠ್ಯ ಮತ್ತು ಚಿತ್ರಗಳನ್ನು ಯಾರು ನೀಡುತ್ತಾರೆ",
    "What the posts should cover": "ಪೋಸ್ಟ್‌ಗಳು ಯಾವ ವಿಷಯವನ್ನು ಒಳಗೊಳ್ಳಬೇಕು",
    "Who films and provides the footage": "ಫುಟೇಜ್ ಅನ್ನು ಯಾರು ಚಿತ್ರೀಕರಿಸಿ ನೀಡುತ್ತಾರೆ",
    "How long the work continues": "ಕೆಲಸ ಎಷ್ಟು ಸಮಯ ಮುಂದುವರಿಯುತ್ತದೆ",
    "A real delivery date": "ನಿಖರ ವಿತರಣಾ ದಿನಾಂಕ",
    "Budget or price basis": "ಬಜೆಟ್ ಅಥವಾ ದರದ ಆಧಾರ",
    "Number of revision rounds": "ತಿದ್ದುಪಡಿ ಸುತ್ತುಗಳ ಸಂಖ್ಯೆ",
    "Who approves each piece of work": "ಪ್ರತಿ ಕೆಲಸವನ್ನು ಯಾರು ಅನುಮೋದಿಸುತ್ತಾರೆ",
    "Approval and what handover includes": "ಅನುಮೋದನೆ ಮತ್ತು ಹ್ಯಾಂಡ್‌ಓವರ್ ವಿವರ",
    "Domain, hosting and brand files": "ಡೊಮೇನ್, ಹೋಸ್ಟಿಂಗ್ ಮತ್ತು ಬ್ರ್ಯಾಂಡ್ ಫೈಲ್‌ಗಳು",
    "Deliverable file formats": "ಡೆಲಿವರಬಲ್ ಫೈಲ್ ಫಾರ್ಮ್ಯಾಟ್‌ಗಳು",
    "Where the work will be used": "ಕೆಲಸವನ್ನು ಎಲ್ಲಿ ಬಳಸಲಾಗುತ್ತದೆ",
    "Visual style": "ದೃಶ್ಯ ಶೈಲಿ",
    "Delivery date": "ವಿತರಣಾ ದಿನಾಂಕ",
    Scope: "ವ್ಯಾಪ್ತಿ",
    "Quality standard": "ಗುಣಮಟ್ಟದ ಮಾನದಂಡ",
    "Open list": "ಅಪೂರ್ಣ ಪಟ್ಟಿ",
  },
};

export function translateCategory(category: string, lang: OutputLang): string {
  if (lang === "en") return category;
  return CATEGORY_I18N[lang][category] ?? category;
}

export function translatePointTitle(title: string, lang: OutputLang): string {
  if (lang === "en") return title;
  const direct = TITLE_I18N[lang][title];
  if (direct) return direct;
  if (title.startsWith("Pages - ")) {
    const prefix = lang === "hi" ? "पेज - " : "ಪುಟಗಳು - ";
    return `${prefix}${title.slice("Pages - ".length)}`;
  }
  if (title.startsWith("Location: ")) {
    const prefix = lang === "hi" ? "स्थान: " : "ಸ್ಥಳ: ";
    return `${prefix}${title.slice("Location: ".length)}`;
  }
  if (title.startsWith("Future / optional deliverable (") && title.endsWith(")")) {
    const inner = title.slice("Future / optional deliverable (".length, -1);
    const translatedInner = TITLE_I18N[lang][inner] ?? inner;
    const prefix = lang === "hi" ? "भविष्य / वैकल्पिक डिलीवरेबल" : "ಭವಿಷ್ಯದ / ಐಚ್ಛಿಕ ಡೆಲಿವರಬಲ್";
    return `${prefix} (${translatedInner})`;
  }
  if (title.startsWith("Future / optional feature (") && title.endsWith(")")) {
    const inner = title.slice("Future / optional feature (".length, -1);
    const translatedInner = TITLE_I18N[lang][inner] ?? inner;
    const prefix = lang === "hi" ? "भविष्य / वैकल्पिक फीचर" : "ಭವಿಷ್ಯದ / ಐಚ್ಛಿಕ ವೈಶಿಷ್ಟ್ಯ";
    return `${prefix} (${translatedInner})`;
  }
  if (title.startsWith("Excluded / deferred (") && title.endsWith(")")) {
    const inner = title.slice("Excluded / deferred (".length, -1);
    const translatedInner = TITLE_I18N[lang][inner] ?? inner;
    const prefix = lang === "hi" ? "हटाया गया / स्थगित" : "ಹೊರಗಿಡಲಾಗಿದೆ / ಮುಂದೂಡಲಾಗಿದೆ";
    return `${prefix} (${translatedInner})`;
  }
  if (title.startsWith("Excluded: ")) {
    const inner = title.slice("Excluded: ".length);
    const translatedInner = inner
      .replace(/Online ordering/gi, TITLE_I18N[lang]["Online ordering"] ?? "Online ordering")
      .replace(/Online payment/gi, TITLE_I18N[lang]["Online payment"] ?? "Online payment")
      .replace(/\bpage\b/gi, lang === "hi" ? "पेज" : "ಪುಟ");
    const prefix = lang === "hi" ? "बाहर रखा गया" : "ಹೊರಗಿಡಲಾಗಿದೆ";
    return `${prefix}: ${translatedInner}`;
  }
  if (title.startsWith("Client (") && title.endsWith(")")) {
    const inner = title.slice("Client (".length, -1)
      .replace(/\btext\b/gi, lang === "hi" ? "टेक्स्ट" : "ಪಠ್ಯ")
      .replace(/\bphotos\b/gi, lang === "hi" ? "फ़ोटो" : "ಫೋಟೋಗಳು")
      .replace(/\bsupplies the content\b/gi, lang === "hi" ? "सामग्री देंगे" : "ವಿಷಯವನ್ನು ಒದಗಿಸುತ್ತಾರೆ");
    return `${lang === "hi" ? "क्लाइंट" : "ಕ್ಲೈಂಟ್"} (${inner})`;
  }
  if (/^Live by /i.test(title) || /^Due /i.test(title)) {
    const cleaned = title
      .replace(/^Live by\s+/i, "")
      .replace(/^Due\s+/i, "")
      .replace("(year to be confirmed)", lang === "hi" ? "(वर्ष की पुष्टि बाकी)" : "(ವರ್ಷ ದೃಢೀಕರಿಸಬೇಕಾಗಿದೆ)");
    return lang === "hi" ? `${cleaned} तक लाइव` : `${cleaned} ಒಳಗೆ ಲೈವ್`;
  }
  if (/^Revisions:\s*/i.test(title)) {
    const val = title
      .replace(/^Revisions:\s*/i, "")
      .replace(/\btwo\b/gi, lang === "hi" ? "दो" : "ಎರಡು")
      .replace(/\bthree\b/gi, lang === "hi" ? "तीन" : "ಮೂರು")
      .replace(/\bone\b/gi, lang === "hi" ? "एक" : "ಒಂದು")
      .replace(/\brounds?\s+of\s+revisions?\b/gi, lang === "hi" ? "राउंड संशोधन" : "ಸುತ್ತಿನ ತಿದ್ದುಪಡಿಗಳು")
      .replace(/\brounds?\b/gi, lang === "hi" ? "राउंड" : "ಸುತ್ತುಗಳು")
      .replace(/\brevisions?\b/gi, lang === "hi" ? "संशोधन" : "ತಿದ್ದುಪಡಿಗಳು");
    return `${BRIEF_I18N[lang].revisionsLabel}: ${val}`;
  }
  if (/^Approval:\s*/i.test(title)) {
    const val = title
      .replace(/^Approval:\s*/i, "")
      .replace(/\bfinal approval by me\b/gi, lang === "hi" ? "मेरी अंतिम स्वीकृति" : "ನನ್ನ ಅಂತಿಮ ಅನುಮೋದನೆ")
      .replace(/\bdaughter will approve\b/gi, lang === "hi" ? "बेटी स्वीकृति देंगी" : "ಮಗಳು ಅನುಮೋದಿಸುತ್ತಾರೆ")
      .replace(/\bwill approve\b/gi, lang === "hi" ? "स्वीकृति देंगे" : "ಅನುಮೋದಿಸುತ್ತಾರೆ")
      .replace(/\bapproved by\b/gi, lang === "hi" ? "स्वीकृतकर्ता:" : "ಅನುಮೋದಿಸುವವರು:");
    return `${BRIEF_I18N[lang].approvalLabel}: ${val}`;
  }
  if (/\(approx\.\)/i.test(title)) {
    return title
      .replace(/^around\s+/i, lang === "hi" ? "लगभग " : "ಸುಮಾರು ")
      .replace(/\(approx\.\)/i, lang === "hi" ? "(अनुमानित)" : "(ಅಂದಾಜು)");
  }
  return title;
}

export function mentionedDateNote(quote: string, lang: OutputLang): string {
  if (lang === "hi") return `पुष्टि होना बाकी — "${quote}" उल्लेखित, सटीक तारीख नहीं दी गई।`;
  if (lang === "kn") return `ದೃಢೀಕರಿಸಬೇಕಾಗಿದೆ — "${quote}" ಎಂದು ಉಲ್ಲೇಖಿಸಲಾಗಿದೆ, ನಿಖರ ದಿನಾಂಕ ನೀಡಿಲ್ಲ.`;
  return `To Be Confirmed — mentioned as "${quote}", no exact date given.`;
}

const SCORE_LABEL_I18N: Record<Exclude<OutputLang, "en">, Record<string, string>> = {
  hi: {
    "Ready to quote": "कोटेशन के लिए तैयार",
    "Needs Clarification": "स्पष्टीकरण आवश्यक है",
    "Not Ready": "तैयार नहीं",
  },
  kn: {
    "Ready to quote": "ದರಪಟ್ಟಿಗೆ ಸಿದ್ಧವಾಗಿದೆ",
    "Needs Clarification": "ಸ್ಪಷ್ಟೀಕರಣ ಬೇಕಾಗಿದೆ",
    "Not Ready": "ಸಿದ್ಧವಾಗಿಲ್ಲ",
  },
};

const RISK_LEVEL_I18N: Record<Exclude<OutputLang, "en">, Record<string, string>> = {
  hi: { Low: "कम", Medium: "मध्यम", High: "उच्च" },
  kn: { Low: "ಕಡಿಮೆ", Medium: "ಮಧ್ಯಮ", High: "ಹೆಚ್ಚು" },
};

const REASON_I18N: Record<Exclude<OutputLang, "en">, Record<string, string>> = {
  hi: {
    "Not mentioned in the request - which pages are needed, and how many?": "अनुरोध में उल्लेखित नहीं - कौन-से और कितने पेज चाहिए?",
    "Not mentioned in the request - which features are in, and which are out?": "अनुरोध में उल्लेखित नहीं - कौन-से फीचर्स शामिल हैं और कौन-से नहीं?",
    "Not mentioned in the request - the platform decides the build.": "अनुरोध में उल्लेखित नहीं - प्लेटफ़ॉर्म से बिल्ड तय होता है।",
    "Not mentioned in the request.": "अनुरोध में उल्लेखित नहीं।",
    "Not mentioned in the request - topics and posting frequency are needed.": "अनुरोध में उल्लेखित नहीं - विषय और पोस्टिंग आवृत्ति आवश्यक है।",
    "Not mentioned in the request - filming and editing ownership is undecided.": "अनुरोध में उल्लेखित नहीं - शूटिंग और एडिटिंग की जिम्मेदारी तय नहीं है।",
    "Not mentioned in the request - a start and an end date are needed.": "अनुरोध में उल्लेखित नहीं - शुरू और अंत की तारीख आवश्यक है।",
    "Not mentioned in the request - a date is needed to plan and quote.": "अनुरोध में उल्लेखित नहीं - योजना और कोटेशन के लिए तारीख आवश्यक है।",
    "Not mentioned in the request - no amount or range is given.": "अनुरोध में उल्लेखित नहीं - कोई राशि या रेंज नहीं दी गई है।",
    "Not mentioned in the request - how many rounds are included is undecided.": "अनुरोध में उल्लेखित नहीं - कितने राउंड संशोधन शामिल हैं यह तय नहीं है।",
    "Not mentioned in the request - approval before publishing is undecided.": "अनुरोध में उल्लेखित नहीं - प्रकाशन से पहले स्वीकृति तय नहीं है।",
    "Not mentioned in the request - what counts as finished, and what is handed over?": "अनुरोध में उल्लेखित नहीं - काम पूरा होने की शर्तें और हैंडओवर तय नहीं हैं।",
    "Not mentioned in the request - which formats, and print-ready files?": "अनुरोध में उल्लेखित नहीं - कौन-से फाइल फॉर्मेट और प्रिंट-रेडी फाइलें चाहिए?",
    "Not mentioned in the request - usage decides the formats and the licence.": "अनुरोध में उल्लेखित नहीं - उपयोग के आधार पर फॉर्मेट और लाइसेंस तय होते हैं।",
    "No reference, style or example is given - ask for 1-2 examples they like.": "कोई संदर्भ, स्टाइल या उदाहरण नहीं दिया गया - 1-2 पसंदीदा उदाहरण पूछें।",
    "What is in and what is out is not stated - a vague word does not define the scope.": "क्या शामिल है और क्या नहीं यह स्पष्ट नहीं - अस्पष्ट शब्द से स्कोप तय नहीं होता।",
    "No date or number of days is given - a date is needed to plan and quote.": "कोई तारीख या दिनों की संख्या नहीं दी गई - योजना और कोटेशन के लिए तारीख जरूरी है।",
    "No test or standard is named - what will be checked, and on which devices?": "कोई मानक या परीक्षण नहीं बताया गया - किस डिवाइस पर क्या जाँचा जाएगा?",
    "No amount or range is given.": "कोई राशि या बजट रेंज नहीं दी गई है।",
    "An open list - the full list is needed before quoting.": "अधूरी सूची - कोटेशन से पहले पूरी सूची आवश्यक है।",
    "relative date, no exact date": "सापेक्ष तारीख, सटीक तारीख नहीं दी गई",
    "Mentioned as a future or optional item, not confirmed for this phase.": "भविष्य या वैकल्पिक आइटम के रूप में उल्लेखित, इस चरण के लिए पुष्ट नहीं।",
    "Mentioned as a future or optional feature, not confirmed for this phase.": "भविष्य या वैकल्पिक फीचर के रूप में उल्लेखित, इस चरण के लिए पुष्ट नहीं।",
    "Who provides what is stated in the request.": "कौन क्या सामग्री देगा यह अनुरोध में स्पष्ट है।",
    "Who signs off is stated in the request.": "अंतिम स्वीकृति कौन देगा यह अनुरोध में स्पष्ट है।",
    "Revisions are mentioned but no number is given - ask how many rounds are included.": "संशोधन का उल्लेख है पर संख्या नहीं - पूछें कितने राउंड शामिल हैं।",
    "The number of pages is stated, but not which pages - the page list is needed before quoting.": "पेजों की संख्या बताई गई है, लेकिन कौन-से पेज यह स्पष्ट नहीं है।",
    "no real deadline, causes rush and rework.": "कोई वास्तविक समय सीमा नहीं, जिससे जल्दबाजी और दोबारा काम होता है।",
    "speed is promised before the scope is agreed.": "स्कोप तय होने से पहले ही तेजी की अपेक्षा की गई है।",
    "no end point to the work, so the job cannot close.": "काम का कोई अंत तय नहीं, जिससे प्रोजेक्ट बंद नहीं हो सकता।",
    "no amount given, and the scope is being set by the price.": "कोई राशि नहीं दी गई और कीमत से स्कोप तय किया जा रहा है।",
    "nothing to quote against, so the work is effectively unpaid.": "कोटेशन का कोई आधार नहीं, काम लगभग बिना भुगतान जैसा है।",
    "price pressure with no amount, so the scope gets cut silently.": "बिना राशि बताए कीमत का दबाव, जिससे स्कोप चुपचाप घटता है।",
    "payment by visibility is not a price.": "विज़िबिलिटी के बदले काम कोई वास्तविक मूल्य नहीं है।",
    "unpaid work offered or expected.": "बिना भुगतान के काम की अपेक्षा की गई है।",
  },
  kn: {
    "Not mentioned in the request - which pages are needed, and how many?": "ವಿನಂತಿಯಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾಗಿಲ್ಲ - ಎಷ್ಟು ಮತ್ತು ಯಾವ ಪುಟಗಳು ಬೇಕು?",
    "Not mentioned in the request - which features are in, and which are out?": "ವಿನಂತಿಯಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾಗಿಲ್ಲ - ಯಾವ ವೈಶಿಷ್ಟ್ಯಗಳು ಸೇರಿವೆ ಮತ್ತು ಯಾವುವು ಹೊರಗಿವೆ?",
    "Not mentioned in the request - the platform decides the build.": "ವಿನಂತಿಯಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾಗಿಲ್ಲ - ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ನಿರ್ಮಾಣವನ್ನು ನಿರ್ಧರಿಸುತ್ತದೆ.",
    "Not mentioned in the request.": "ವಿನಂತಿಯಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾಗಿಲ್ಲ.",
    "Not mentioned in the request - topics and posting frequency are needed.": "ವಿನಂತಿಯಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾಗಿಲ್ಲ - ವಿಷಯಗಳು ಮತ್ತು ಪೋಸ್ಟ್ ಆವರ್ತನ ಅಗತ್ಯವಿದೆ.",
    "Not mentioned in the request - filming and editing ownership is undecided.": "ವಿನಂತಿಯಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾಗಿಲ್ಲ - ಚಿತ್ರೀಕರಣ ಮತ್ತು ಎಡಿಟಿಂಗ್ ಜವಾಬ್ದಾರಿ ನಿರ್ಧಾರವಾಗಿಲ್ಲ.",
    "Not mentioned in the request - a start and an end date are needed.": "ವಿನಂತಿಯಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾಗಿಲ್ಲ - ಪ್ರಾರಂಭ ಮತ್ತು ಅಂತ್ಯದ ದಿನಾಂಕ ಬೇಕು.",
    "Not mentioned in the request - a date is needed to plan and quote.": "ವಿನಂತಿಯಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾಗಿಲ್ಲ - ಯೋಜನೆ ಮತ್ತು ದರಪಟ್ಟಿಗೆ ದಿನಾಂಕ ಅಗತ್ಯವಿದೆ.",
    "Not mentioned in the request - no amount or range is given.": "ವಿನಂತಿಯಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾಗಿಲ್ಲ - ಯಾವುದೇ ಮೊತ್ತ ಅಥವಾ ವ್ಯಾಪ್ತಿ ನೀಡಿಲ್ಲ.",
    "Not mentioned in the request - how many rounds are included is undecided.": "ವಿನಂತಿಯಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾಗಿಲ್ಲ - ಎಷ್ಟು ಸುತ್ತಿನ ತಿದ್ದುಪಡಿಗಳು ಸೇರಿವೆ ಎಂಬುದು ನಿರ್ಧಾರವಾಗಿಲ್ಲ.",
    "Not mentioned in the request - approval before publishing is undecided.": "ವಿನಂತಿಯಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾಗಿಲ್ಲ - ಪ್ರಕಟಿಸುವ ಮೊದಲು ಅನುಮೋದನೆ ನಿರ್ಧಾರವಾಗಿಲ್ಲ.",
    "Not mentioned in the request - what counts as finished, and what is handed over?": "ವಿನಂತಿಯಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾಗಿಲ್ಲ - ಕೆಲಸ ಪೂರ್ಣಗೊಳ್ಳುವಿಕೆ ಮತ್ತು ಹ್ಯಾಂಡ್‌ಓವರ್ ವಿವರ ಅಸ್ಪಷ್ಟವಾಗಿದೆ.",
    "Not mentioned in the request - which formats, and print-ready files?": "ವಿನಂತಿಯಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾಗಿಲ್ಲ - ಯಾವ ಫೈಲ್ ಫಾರ್ಮ್ಯಾಟ್‌ಗಳು ಬೇಕು?",
    "Not mentioned in the request - usage decides the formats and the licence.": "ವಿನಂತಿಯಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾಗಿಲ್ಲ - ಬಳಕೆಯ ಆಧಾರದ ಮೇಲೆ ಫಾರ್ಮ್ಯಾಟ್ ಮತ್ತು ಪರವಾನಗಿ ನಿರ್ಧಾರವಾಗುತ್ತದೆ.",
    "No reference, style or example is given - ask for 1-2 examples they like.": "ಯಾವುದೇ ಶೈಲಿ ಅಥವಾ ಉದಾಹರಣೆ ನೀಡಿಲ್ಲ - ಇಷ್ಟವಾದ 1-2 ಉದಾಹರಣೆಗಳನ್ನು ಕೇಳಿ.",
    "What is in and what is out is not stated - a vague word does not define the scope.": "ಏನು ಸೇರಿದೆ ಮತ್ತು ಏನು ಇಲ್ಲ ಎಂಬುದು ಸ್ಪಷ್ಟವಿಲ್ಲ - ಅಸ್ಪಷ್ಟ ಪದದಿಂದ ವ್ಯಾಪ್ತಿ ನಿರ್ಧಾರವಾಗುವುದಿಲ್ಲ.",
    "No date or number of days is given - a date is needed to plan and quote.": "ದಿನಾಂಕ ಅಥವಾ ದಿನಗಳ ಸಂಖ್ಯೆ ನೀಡಿಲ್ಲ - ಯೋಜನೆ ಮತ್ತು ದರಪಟ್ಟಿಗೆ ದಿನಾಂಕ ಅಗತ್ಯವಿದೆ.",
    "No test or standard is named - what will be checked, and on which devices?": "ಯಾವುದೇ ಮಾನದಂಡ ತಿಳಿಸಿಲ್ಲ - ಯಾವ ಸಾಧನಗಳಲ್ಲಿ ಏನನ್ನು ಪರೀಕ್ಷಿಸಬೇಕು?",
    "No amount or range is given.": "ಯಾವುದೇ ಮೊತ್ತ ಅಥವಾ ಬಜೆಟ್ ವ್ಯಾಪ್ತಿ ನೀಡಿಲ್ಲ.",
    "An open list - the full list is needed before quoting.": "ಅಪೂರ್ಣ ಪಟ್ಟಿ - ದರಪಟ್ಟಿ ನೀಡುವ ಮೊದಲು ಸಂಪೂರ್ಣ ಪಟ್ಟಿ ಅಗತ್ಯವಿದೆ.",
    "relative date, no exact date": "ಸಾಪೇಕ್ಷ ದಿನಾಂಕ, ನಿಖರ ದಿನಾಂಕ ನೀಡಿಲ್ಲ",
    "Mentioned as a future or optional item, not confirmed for this phase.": "ಭವಿಷ್ಯದ ಅಥವಾ ಐಚ್ಛಿಕ ಅಂಶವಾಗಿ ಉಲ್ಲೇಖಿಸಲಾಗಿದೆ, ಈ ಹಂತಕ್ಕೆ ದೃಢಪಟ್ಟಿಲ್ಲ.",
    "Mentioned as a future or optional feature, not confirmed for this phase.": "ಭವಿಷ್ಯದ ಅಥವಾ ಐಚ್ಛಿಕ ವೈಶಿಷ್ಟ್ಯವಾಗಿ ಉಲ್ಲೇಖಿಸಲಾಗಿದೆ, ಈ ಹಂತಕ್ಕೆ ದೃಢಪಟ್ಟಿಲ್ಲ.",
    "Who provides what is stated in the request.": "ಯಾರು ಏನು ಒದಗಿಸುತ್ತಾರೆ ಎಂಬುದು ವಿನಂತಿಯಲ್ಲಿ ಸ್ಪಷ್ಟವಾಗಿದೆ.",
    "Who signs off is stated in the request.": "ಅಂತಿಮ ಅನುಮೋದನೆ ಯಾರು ನೀಡುತ್ತಾರೆ ಎಂಬುದು ವಿನಂತಿಯಲ್ಲಿ ಸ್ಪಷ್ಟವಾಗಿದೆ.",
    "Revisions are mentioned but no number is given - ask how many rounds are included.": "ತಿದ್ದುಪಡಿಗಳನ್ನು ಉಲ್ಲೇಖಿಸಲಾಗಿದೆ ಆದರೆ ಸಂಖ್ಯೆ ನೀಡಿಲ್ಲ - ಎಷ್ಟು ಸುತ್ತುಗಳು ಸೇರಿವೆ ಎಂದು ಕೇಳಿ.",
    "The number of pages is stated, but not which pages - the page list is needed before quoting.": "ಪುಟಗಳ ಸಂಖ್ಯೆ ತಿಳಿಸಲಾಗಿದೆ, ಆದರೆ ಯಾವ ಪುಟಗಳು ಎಂಬುದು ಸ್ಪಷ್ಟವಿಲ್ಲ.",
    "no real deadline, causes rush and rework.": "ನಿಖರ ಗಡುವು ಇಲ್ಲದಿರುವುದು ಅವಸರ ಮತ್ತು ಮರುಕೆಲಸಕ್ಕೆ ಕಾರಣವಾಗುತ್ತದೆ.",
    "speed is promised before the scope is agreed.": "ವ್ಯಾಪ್ತಿ ಒಪ್ಪಿಕೊಳ್ಳುವ ಮೊದಲೇ ವೇಗವನ್ನು ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ.",
    "no end point to the work, so the job cannot close.": "ಕೆಲಸಕ್ಕೆ ಅಂತಿಮ ಮಿತಿ ಇಲ್ಲ, ಆದ್ದರಿಂದ ಯೋಜನೆ ಮುಗಿಯುವುದಿಲ್ಲ.",
    "no amount given, and the scope is being set by the price.": "ಮೊತ್ತವನ್ನು ನೀಡದೆ ಬೆಲೆಯಿಂದ ವ್ಯಾಪ್ತಿಯನ್ನು ನಿರ್ಧರಿಸಲಾಗುತ್ತಿದೆ.",
    "nothing to quote against, so the work is effectively unpaid.": "ದರಪಟ್ಟಿಗೆ ಯಾವುದೇ ಆಧಾರವಿಲ್ಲ, ಇದು ವೇತನರಹಿತ ಕೆಲಸದಂತಿದೆ.",
    "price pressure with no amount, so the scope gets cut silently.": "ಮೊತ್ತ ತಿಳಿಸದೆ ಬೆಲೆ ಒತ್ತಡ, ಇದರಿಂದ ವ್ಯಾಪ್ತಿ ಕಡಿತಗೊಳ್ಳುತ್ತದೆ.",
    "payment by visibility is not a price.": "ಪ್ರಚಾರದ ಬದಲಾಗಿ ಕೆಲಸವು ನೈಜ ಬೆಲೆಯಲ್ಲ.",
    "unpaid work offered or expected.": "ವೇತನರಹಿತ ಕೆಲಸವನ್ನು ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ.",
  },
};

export function translateScoreLabel(label: string, lang: OutputLang): string {
  if (lang === "en") return label;
  return SCORE_LABEL_I18N[lang][label] ?? label;
}

export function translateRiskLevel(level: string, lang: OutputLang): string {
  if (lang === "en") return level;
  return RISK_LEVEL_I18N[lang][level] ?? level;
}

export function formatRiskCounts(missing: number, unclear: number, lang: OutputLang): string {
  const t = BRIEF_I18N[lang];
  return `${missing} ${t.missing}, ${unclear} ${t.unclear}`;
}

export function translateReason(reason: string, lang: OutputLang): string {
  if (lang === "en") return reason;
  const parts = reason.split(/\.\s*Also flagged:\s*/i);
  const base = parts[0].trim();
  const translatedBase = REASON_I18N[lang][base] ?? REASON_I18N[lang][`${base}.`] ?? base;
  if (parts.length === 1) return translatedBase;
  const alsoPrefix = lang === "hi" ? "अन्य अस्पष्ट शब्द:" : "ಇತರೆ ಅಸ್ಪಷ್ಟ ಪದಗಳು:";
  return `${translatedBase} ${alsoPrefix} ${parts.slice(1).join(", ")}`;
}

export function translatedQuestionFor(point: ReviewPoint, lang: OutputLang): string | null {
  if (lang === "en") return null;
  const quote = point.quote ? `"${point.quote}"` : "";

  if (lang === "hi") {
    switch (point.category) {
      case "Pages":
        return "आपको कितने पेज चाहिए, और कौन-कौन से (जैसे Home, About, Services, Contact)?";
      case "Features":
        return quote
          ? `कौन-से फीचर्स चाहिए? आपने ${quote} लिखा है - कौन-से शामिल करने हैं और कौन-से बाहर रखने हैं?`
          : "आपको कौन-से फीचर्स चाहिए (जैसे contact form, booking, payments या login), और क्या स्कोप से बाहर है?";
      case "Platform":
        return "यह iOS, Android, दोनों पर चलेगा - या वेब ऐप के रूप में?";
      case "Content":
        return "टेक्स्ट और इमेज कौन देगा - आप, या मेरी तरफ से तैयार करने होंगे?";
      case "Topics":
        return "पोस्ट किस विषय पर होंगे, और कितनी बार पोस्ट करना है?";
      case "Footage":
        return "वीडियो फुटेज कौन शूट करके देगा - या शूटिंग भी इस काम का हिस्सा है?";
      case "Duration":
        return "यह पोस्टिंग कितने समय तक चलेगी? शुरू और खत्म होने की तारीख बता दें।";
      case "Deadline":
        return quote
          ? `इस प्रोजेक्ट की समय सीमा क्या है? (${quote} - सटीक तारीख बताने से योजना और कोटेशन आसान होगा।)`
          : "इस प्रोजेक्ट की समय सीमा क्या है?";
      case "Budget":
        return quote
          ? `आपने क्या बजट तय किया है? (${quote} - संख्या या रेंज बताने से स्कोप तय करना आसान होगा।)`
          : "इस काम के लिए आपका बजट या मूल्य सीमा क्या है?";
      case "Revisions":
        return "कितने राउंड बदलाव (revisions) शामिल रहेंगे, और अतिरिक्त राउंड के लिए क्या नियम होगा?";
      case "Approval":
        return "लाइव होने से पहले हर काम को अंतिम मंजूरी कौन देगा?";
      case "Definition of done":
        return "'काम पूरा' होने में क्या-क्या शामिल है - फाइनल फाइलें, एक्सेस और हैंडओवर - और अंतिम स्वीकृति कौन देगा?";
      case "Technical":
        return "क्या आपके पास पहले से डोमेन, होस्टिंग और लोगो/ब्रांड फाइलें हैं, या मुझे व्यवस्था करनी होगी?";
      case "Files":
        return "आपको कौन-से फाइल फॉर्मेट चाहिए (जैसे SVG, PNG, PDF या प्रिंट-रेडी), और इसका उपयोग कहाँ होगा?";
      case "Usage":
        return "इसका उपयोग कहाँ होगा - साइनेज, पैकेजिंग, सोशल मीडिया या वेबसाइट?";
      case "Style":
        return quote
          ? `आपको किस तरह का स्टाइल पसंद है? (${quote} - कृपया 1-2 उदाहरण साझा करें।)`
          : "आपको किस तरह का स्टाइल पसंद है? कृपया 1-2 उदाहरण साझा करें।";
      case "Scope":
        return point.title === "Open list"
          ? `${quote || "यह सूची"} अधूरी है - कृपया पूरी सूची भेजें ताकि स्कोप और कीमत सही तय हो सके।`
          : `${quote || "यह शब्द"} से स्कोप स्पष्ट नहीं होता - कौन-से फीचर्स शामिल हैं और कौन-से नहीं?`;
      case "Quality":
        return quote
          ? `काम की जाँच किस आधार पर होगी? (${quote} - किन डिवाइस या ब्राउज़र पर परीक्षण करना है?)`
          : "काम की जाँच किस आधार पर होगी और किन डिवाइस पर?";
      default:
        return `कृपया स्पष्ट करें: ${point.title}?`;
    }
  }

  // Kannada (kn)
  switch (point.category) {
    case "Pages":
      return "ನಿಮಗೆ ಎಷ್ಟು ಪುಟಗಳು ಬೇಕು, ಮತ್ತು ಯಾವುವು (ಉದಾಹರಣೆಗೆ Home, About, Services, Contact)?";
    case "Features":
      return quote
        ? `ಯಾವ ವೈಶಿಷ್ಟ್ಯಗಳು (features) ಬೇಕು? ನೀವು ${quote} ಎಂದು ತಿಳಿಸಿದ್ದೀರಿ - ಯಾವುವು ಒಳಗೊಳ್ಳಬೇಕು ಮತ್ತು ಯಾವುವು ಬೇಡ?`
        : "ನಿಮಗೆ ಯಾವ ವೈಶಿಷ್ಟ್ಯಗಳು ಬೇಕು (ಉದಾ: contact form, booking, payments ಅಥವಾ login), ಮತ್ತು ಯಾವುವು ವ್ಯಾಪ್ತಿಯಿಂದ ಹೊರಗಿವೆ?";
    case "Platform":
      return "ಇದು iOS, Android, ಎರಡರಲ್ಲೂ ಬೇಕೇ - ಅಥವಾ ವೆಬ್ ಆ್ಯಪ್ ಆಗಿ ಬೇಕೇ?";
    case "Content":
      return "ಪಠ್ಯ (text) ಮತ್ತು ಚಿತ್ರಗಳನ್ನು ಯಾರು ಒದಗಿಸುತ್ತಾರೆ - ನೀವೇ ನೀಡುತ್ತೀರಾ, ಅಥವಾ ನಾನು ಸಿದ್ಧಪಡಿಸಬೇಕೇ?";
    case "Topics":
      return "ಪೋಸ್ಟ್‌ಗಳು ಯಾವ ವಿಷಯದ ಬಗ್ಗೆ ಇರಬೇಕು, ಮತ್ತು ಎಷ್ಟು ಬಾರಿ ಪ್ರಕಟಿಸಬೇಕು?";
    case "Footage":
      return "ವಿಡಿಯೋ ಫುಟೇಜ್ ಅನ್ನು ಯಾರು ಚಿತ್ರೀಕರಿಸಿ ನೀಡುತ್ತಾರೆ - ಅಥವಾ ಚಿತ್ರೀಕರಣವೂ ಈ ಕೆಲಸದ ಭಾಗವೇ?";
    case "Duration":
      return "ಪೋಸ್ಟಿಂಗ್ ಎಷ್ಟು ಸಮಯ ಮುಂದುವರಿಯಬೇಕು? ಪ್ರಾರಂಭ ಮತ್ತು ಅಂತ್ಯದ ದಿನಾಂಕ ತಿಳಿಸಿ.";
    case "Deadline":
      return quote
        ? `ಈ ಯೋಜನೆಯ ಗಡುವು ಯಾವುದು? (${quote} - ನಿಖರ ದಿನಾಂಕ ತಿಳಿಸಿದರೆ ಯೋಜನೆ ಮತ್ತು ದರಪಟ್ಟಿ ನೀಡಲು ಸುಲಭವಾಗುತ್ತದೆ.)`
        : "ಈ ಯೋಜನೆಯ ಗಡುವು ಯಾವುದು?";
    case "Budget":
      return quote
        ? `ನೀವು ನಿಗದಿಪಡಿಸಿದ ಬಜೆಟ್ ಎಷ್ಟು? (${quote} - ಮೊತ್ತ ಅಥವಾ ವ್ಯಾಪ್ತಿ ತಿಳಿಸಿದರೆ ಕೆಲಸದ ವ್ಯಾಪ್ತಿ ಹೊಂದಿಸಲು ಸುಲಭವಾಗುತ್ತದೆ.)`
        : "ಈ ಕೆಲಸಕ್ಕೆ ನಿಮ್ಮ ಬಜೆಟ್ ಅಥವಾ ದರ ವ್ಯಾಪ್ತಿ ಎಷ್ಟು?";
    case "Revisions":
      return "ಎಷ್ಟು ಸುತ್ತಿನ ತಿದ್ದುಪಡಿಗಳು (revisions) ಸೇರಿರುತ್ತವೆ, ಮತ್ತು ಹೆಚ್ಚುವರಿ ತಿದ್ದುಪಡಿಗಳಿಗೆ ನಿಯಮವೇನು?";
    case "Approval":
      return "ಪ್ರಕಟಿಸುವ ಮೊದಲು ಪ್ರತಿ ಕೆಲಸಕ್ಕೂ ಅಂತಿಮ ಅನುಮೋದನೆ ಯಾರು ನೀಡುತ್ತಾರೆ?";
    case "Definition of done":
      return "'ಕೆಲಸ ಪೂರ್ಣ' ಎಂದರೆ ಏನೆಲ್ಲಾ ಸೇರಿದೆ - ಅಂತಿಮ ಫೈಲ್‌ಗಳು, ಆಕ್ಸೆಸ್ ಮತ್ತು ಹ್ಯಾಂಡ್‌ಓವರ್ - ಮತ್ತು ಅಂತಿಮ ಸಹಿ ಯಾರು ಹಾಕುತ್ತಾರೆ?";
    case "Technical":
      return "ನಿಮ್ಮ ಬಳಿ ಈಗಾಗಲೇ ಡೊಮೇನ್, ಹೋಸ್ಟಿಂಗ್ ಮತ್ತು ಲೋಗೋ/ಬ್ರ್ಯಾಂಡ್ ಫೈಲ್‌ಗಳು ಇವೆಯೇ, ಅಥವಾ ನಾನು ವ್ಯವಸ್ಥೆ ಮಾಡಬೇಕೇ?";
    case "Files":
      return "ನಿಮಗೆ ಯಾವ ಫೈಲ್ ಫಾರ್ಮ್ಯಾಟ್‌ಗಳು ಬೇಕು (ಉದಾ: SVG, PNG, PDF ಅಥವಾ ಪ್ರಿಂಟ್-ರೆಡಿ), ಮತ್ತು ಇದನ್ನು ಎಲ್ಲಿ ಬಳಸಲಾಗುತ್ತದೆ?";
    case "Usage":
      return "ಇದನ್ನು ಎಲ್ಲಿ ಬಳಸಲಾಗುತ್ತದೆ - ಸೈನೇಜ್, ಪ್ಯಾಕೇಜಿಂಗ್, ಸೋಶಿಯಲ್ ಮೀಡಿಯಾ ಅಥವಾ ವೆಬ್‌ಸೈಟ್?";
    case "Style":
      return quote
        ? `ನಿಮಗೆ ಯಾವ ರೀತಿಯ ಶೈಲಿ (style) ಇಷ್ಟ? (${quote} - ದಯವಿಟ್ಟು 1-2 ಉದಾಹರಣೆಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ.)`
        : "ನಿಮಗೆ ಯಾವ ರೀತಿಯ ಶೈಲಿ ಇಷ್ಟ? ದಯವಿಟ್ಟು 1-2 ಉದಾಹರಣೆಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ.";
    case "Scope":
      return point.title === "Open list"
        ? `${quote || "ಈ ಪಟ್ಟಿ"} ಅಪೂರ್ಣವಾಗಿದೆ - ದಯವಿಟ್ಟು ಸಂಪೂರ್ಣ ಪಟ್ಟಿಯನ್ನು ಕಳುಹಿಸಿ.`
        : `${quote || "ಆ ಪದ"} ವ್ಯಾಪ್ತಿಯನ್ನು ಸ್ಪಷ್ಟಪಡಿಸುವುದಿಲ್ಲ - ಯಾವ ವೈಶಿಷ್ಟ್ಯಗಳು ಸೇರಿವೆ ಮತ್ತು ಯಾವುವು ಸೇರಿಲ್ಲ?`;
    case "Quality":
      return quote
        ? `ಕೆಲಸವನ್ನು ಯಾವ ಮಾನದಂಡದ ಮೇಲೆ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ? (${quote} - ಯಾವ ಸಾಧನಗಳು ಅಥವಾ ಬ್ರೌಸರ್‌ಗಳಲ್ಲಿ ಪರೀಕ್ಷಿಸಬೇಕು?)`
        : "ಕೆಲಸವನ್ನು ಯಾವ ಮಾನದಂಡದ ಮೇಲೆ ಮತ್ತು ಯಾವ ಸಾಧನಗಳಲ್ಲಿ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ?";
    default:
      return `ದಯವಿಟ್ಟು ದೃಢೀಕರಿಸಿ: ${point.title}?`;
  }
}
