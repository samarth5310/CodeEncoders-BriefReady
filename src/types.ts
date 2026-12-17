export type Label = "confirmed" | "unclear" | "missing";

export interface ReviewPoint {
  id: string;
  category: string;
  title: string;
  label: Label;
  quote?: string;
  quoteSource?: "request" | "reply";
  reason?: string;
  userEdited?: boolean;
}

export interface Analysis {
  points: ReviewPoint[];
  originalText: string;
}
