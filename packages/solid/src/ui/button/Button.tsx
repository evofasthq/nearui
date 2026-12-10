import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "../spinner/spinner.css";

export type ButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  /** Extra classes for the loading spinner. */
  spinnerClass?: string;
};

const variants = {
  primary: "bg-primary text-on-primary shadow-card hover:opacity-90 hover:shadow-popover motion-reduce:hover:shadow-card",
  secondary: "border border-control-border bg-surface text-ink shadow-card hover:bg-subtle hover:shadow-popover motion-reduce:hover:shadow-card",
  ghost: "text-ink hover:bg-subtle",
  danger: "bg-danger text-on-danger shadow-card hover:opacity-90 hover:shadow-popover motion-reduce:hover:shadow-card",
};

const sizes = {
  sm: "h-7 px-2.5 text-sm",
  md: "h-8 px-3 text-base",
  lg: "h-10 px-4 text-md",
};

export function Button(props: ButtonProps) {
  const local = props;
  const buttonProps = omit(props, "variant", "size", "loading", "spinnerClass", "class", "children", "type", "disabled", "ref");
  return (
    <button
      {...buttonProps}
      ref={local.ref}
      type={local.type ?? "button"}
      disabled={local.disabled || local.loading}
      aria-busy={(local.loading ? "true" : undefined)}
      class={`ds-ring ds-press inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium select-none disabled:cursor-not-allowed ${local.loading ? "" : "disabled:opacity-50"} ${variants[local.variant ?? "primary"]} ${sizes[local.size ?? "md"]} ${local.class ?? ""}`}
    >
      {local.loading && <span class={`ds-spinner ${local.spinnerClass ?? ""}`} aria-hidden="true" />}
      {local.children}
    </button>
  );
}
