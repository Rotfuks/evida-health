import * as React from "react";

export interface BadgeProps {
  children?: React.ReactNode;
  /** Semantic tone — maps to evidence/functional colors as soft tinted fills */
  tone?: "strong" | "limited" | "weak" | "info" | "data" | "neutral";
  /** Show a leading status dot in the tone color */
  dot?: boolean;
  style?: React.CSSProperties;
}

/** Compact pill status label. Tone carries meaning — strong=good evidence, weak=not recommended. */
export function Badge(props: BadgeProps): JSX.Element;
