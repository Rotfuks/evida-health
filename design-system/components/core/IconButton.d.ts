import * as React from "react";

export interface IconButtonProps {
  /** A single monoline icon node (e.g. a Lucide SVG) */
  children?: React.ReactNode;
  variant?: "ghost" | "soft" | "outline" | "solid";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  /** Accessible label — required since the button has no text */
  "aria-label": string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  style?: React.CSSProperties;
}

/** Square control housing one monoline icon — toolbars, headers, list-row actions. */
export function IconButton(props: IconButtonProps): JSX.Element;
