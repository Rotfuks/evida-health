import * as React from "react";

export interface StatusLabelProps {
  level?: "strong" | "limited" | "weak";
  /** Verdict title — falls back to a sensible German default per level */
  title?: React.ReactNode;
  /** Optional explanatory sub-text */
  description?: React.ReactNode;
  style?: React.CSSProperties;
}

/** Evidence verdict line with status dot + soft tinted background. Tops a supplement detail. */
export function StatusLabel(props: StatusLabelProps): JSX.Element;
