import * as React from "react";

export interface InputProps {
  label?: React.ReactNode;
  /** Helper text below the field */
  hint?: React.ReactNode;
  /** Error message — turns border red and replaces the hint */
  error?: React.ReactNode;
  iconLeft?: React.ReactNode;
  id?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
}

/** Labelled text field with optional icon, hint and error. Sage focus ring. */
export function Input(props: InputProps): JSX.Element;
