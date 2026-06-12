import * as React from "react";

/**
 * The signature Evida evidence-score ring.
 * @startingPoint section="Evidence" subtitle="Signature circular evidence-score ring" viewport="700x400"
 */
export interface ScoreRingProps {
  /** Current score */
  value?: number;
  /** Scale maximum (default 100) */
  max?: number;
  /** Ring diameter in px */
  size?: number;
  /** Ring stroke width in px */
  stroke?: number;
  /** Evidence level → ring color. Auto-derived from value when omitted. */
  level?: "strong" | "limited" | "weak" | "brand";
  /** Caption below the ring */
  label?: React.ReactNode;
  /** Animate the sweep on mount (default true) */
  animate?: boolean;
  style?: React.CSSProperties;
}

/**
 * The signature Evida evidence-score ring — number in IBM Plex Mono, ring color by level.
 *
 * @startingPoint section="Evidence" subtitle="Signature circular evidence-score ring" viewport="700x220"
 */
export function ScoreRing(props: ScoreRingProps): JSX.Element;
