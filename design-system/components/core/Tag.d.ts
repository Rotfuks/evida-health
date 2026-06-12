import * as React from "react";

export interface TagProps {
  children?: React.ReactNode;
  /** Selected state — sage border + mist fill */
  selected?: boolean;
  /** Makes the tag interactive (filter/goal chip) */
  onClick?: (e: React.MouseEvent<HTMLSpanElement>) => void;
  iconLeft?: React.ReactNode;
  style?: React.CSSProperties;
}

/** Neutral selectable chip for goals & filters. Use `Badge` instead for status meaning. */
export function Tag(props: TagProps): JSX.Element;
