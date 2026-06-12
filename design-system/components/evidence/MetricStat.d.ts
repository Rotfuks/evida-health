import * as React from "react";

export interface MetricStatProps {
  label: React.ReactNode;
  /** The metric value (number or pre-formatted string) */
  value: React.ReactNode;
  unit?: React.ReactNode;
  /** Optional trend delta, e.g. "+12.4 %" */
  trend?: React.ReactNode;
  trendDir?: "up" | "down";
  style?: React.CSSProperties;
}

/** Single labeled metric in IBM Plex Mono with optional trend delta. */
export function MetricStat(props: MetricStatProps): JSX.Element;
