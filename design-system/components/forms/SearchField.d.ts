import * as React from "react";

export interface SearchFieldProps {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  /** Show a clear (×) button when set and value is non-empty */
  onClear?: () => void;
  style?: React.CSSProperties;
}

/** Pill-shaped search input with leading magnifier — the supplement library's entry point. */
export function SearchField(props: SearchFieldProps): JSX.Element;
