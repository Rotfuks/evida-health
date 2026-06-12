import * as React from "react";

/**
 * The central Evida surface — rounded, generously padded, hairline border + soft shadow.
 * @startingPoint section="Core" subtitle="The central rounded surface element" viewport="700x430"
 */
export interface CardProps {
  children?: React.ReactNode;
  /** Card title (Inter SemiBold) rendered in the header */
  title?: React.ReactNode;
  /** Small uppercase eyebrow above the title */
  eyebrow?: React.ReactNode;
  /** Node pinned to the top-right of the header (badge, score, icon button) */
  trailing?: React.ReactNode;
  padding?: "sm" | "md" | "lg" | "xl";
  /** Adds pointer + hover lift for clickable cards */
  interactive?: boolean;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  style?: React.CSSProperties;
}

/**
 * The central Evida surface — rounded, generously padded, hairline border + soft shadow.
 * One main statement per card; show evidence / risk / goal separately.
 *
 * @startingPoint section="Core" subtitle="The central rounded surface element" viewport="700x240"
 */
export function Card(props: CardProps): JSX.Element;
