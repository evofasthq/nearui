import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./badge.css";

export type BadgeProps = JSX.HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  dot?: boolean;
  /** Additional class for the leading dot. */
  dotClass?: string;
};

const tones = {
  neutral: "bg-subtle text-muted",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

export function Badge(props: BadgeProps) {
  const local = props;
  const badgeProps = omit(props, "tone", "dot", "dotClass", "class", "children");
  return (
    <span {...badgeProps} class={`ds-fade-in inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-sm px-2 py-0.5 text-sm font-medium ring-1 ring-border ring-inset [overflow-wrap:anywhere] ${tones[local.tone ?? "neutral"]} ${local.class ?? ""}`}>
      {local.dot && <span class={`ds-badge-dot ${local.dotClass ?? ""}`} aria-hidden="true" />}
      {local.children}
    </span>
  );
}