import * as React from "react";

export interface EvidenceBarProps {
  label: React.ReactNode;
  value?: number;
  max?: number;
  level?: "strong" | "limited" | "weak" | "data";
  /** Show the numeric value at the end of the label row */
  showValue?: boolean;
  style?: React.CSSProperties;
}

/** Labeled horizontal bar for ranking evidence factors (Studienqualität, Konsistenz…). */
export function EvidenceBar(props: EvidenceBarProps): JSX.Element;
