import * as React from "react";

/**
 * Primary action control for Evida.
 * @startingPoint section="Core" subtitle="Primary / secondary / ghost action buttons" viewport="700x430"
 */
export interface ButtonProps {
  /** Button label / content */
  children?: React.ReactNode;
  /** Visual style. Primary = deep-teal solid; secondary = outline; ghost = quiet; danger = risk-red. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  /** Size preset */
  size?: "sm" | "md" | "lg";
  /** Stretch to fill container width */
  fullWidth?: boolean;
  disabled?: boolean;
  /** Optional leading icon node (e.g. a Lucide SVG) */
  iconLeft?: React.ReactNode;
  /** Optional trailing icon node */
  iconRight?: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: "button" | "submit" | "reset";
  style?: React.CSSProperties;
}

/**
 * Primary action control for Evida. Use `primary` for the single key action on a
 * screen, `secondary` for alternatives, `ghost` for low-emphasis inline actions.
 *
 * @startingPoint section="Core" subtitle="Primary / secondary / ghost action buttons" viewport="700x220"
 */
export function Button(props: ButtonProps): JSX.Element;
