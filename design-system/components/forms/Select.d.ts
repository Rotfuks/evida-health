import * as React from "react";

export type SelectOption = string | { value: string; label: string };

export interface SelectProps {
  label?: React.ReactNode;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options?: SelectOption[];
  id?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
}

/** Styled native select with monoline chevron. Pass `options` as strings or {value,label}. */
export function Select(props: SelectProps): JSX.Element;
