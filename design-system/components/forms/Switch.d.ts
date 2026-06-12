import * as React from "react";

export interface SwitchProps {
  checked?: boolean;
  onChange?: (next: boolean) => void;
  disabled?: boolean;
  label?: React.ReactNode;
  id?: string;
  style?: React.CSSProperties;
}

/** Quiet toggle — deep-teal track when on. Use for settings & filters. */
export function Switch(props: SwitchProps): JSX.Element;
