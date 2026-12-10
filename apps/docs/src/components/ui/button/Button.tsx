import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "../spinner/spinner.css";
import "./button.css";

export type ButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  /** Extra classes for the loading spinner. */
  spinnerClass?: string;
  /**
   * Hover motion, layered over the variant's colour/shadow feedback.
   * Default per variant: primary "sheen", secondary/danger "lift",
   * ghost "underline". "none" keeps only the variant feedback.
   */
  hoverEffect?: "lift" | "sheen" | "underline" | "none";
};

export type ButtonHoverEffect = NonNullable<ButtonProps["hoverEffect"]>;

const variants = {
  primary: "bg-primary text-on-primary shadow-card hover:opacity-90 hover:shadow-popover motion-reduce:hover:shadow-card",
  secondary: "border border-control-border bg-surface text-ink shadow-card hover:bg-subtle hover:shadow-popover motion-reduce:hover:shadow-card",
  ghost: "text-ink hover:bg-subtle",
  danger: "bg-danger text-on-danger shadow-card hover:opacity-90 hover:shadow-popover motion-reduce:hover:shadow-card",
};

const hoverEffectDefaults: Record<NonNullable<ButtonProps["variant"]>, ButtonHoverEffect> = {
  primary: "sheen",
  secondary: "lift",
  ghost: "underline",
  danger: "lift",
};

const hoverEffects: Record<ButtonHoverEffect, string> = {
  lift: "ds-button-lift",
  sheen: "ds-button-sheen",
  underline: "ds-button-underline",
  none: "",
};

const sizes = {
  sm: "min-h-7 px-2.5 py-1 text-sm pointer-coarse:min-h-(--aui-control-sm) pointer-coarse:text-md",
  md: "min-h-8 px-3 py-1 text-base pointer-coarse:min-h-(--aui-control) pointer-coarse:text-md",
  lg: "min-h-10 px-4 py-1.5 text-md pointer-coarse:min-h-(--aui-control-lg) pointer-coarse:text-lg",
};

export function Button(props: ButtonProps) {
  const local = props;
  const buttonProps = omit(props, "variant", "size", "loading", "spinnerClass", "hoverEffect", "class", "children", "type", "disabled", "ref");
  return (
    <button
      {...buttonProps}
      ref={local.ref}
      type={local.type ?? "button"}
      disabled={local.disabled || local.loading}
      aria-busy={(local.loading ? "true" : undefined)}
      class={`ds-ring ds-press ${hoverEffects[local.hoverEffect ?? hoverEffectDefaults[local.variant ?? "primary"]]} inline-flex min-w-0 max-w-full cursor-pointer items-center justify-center gap-2 rounded-md text-center font-medium select-none whitespace-nowrap max-sm:whitespace-normal disabled:cursor-not-allowed ${local.loading ? "" : "disabled:opacity-50"} ${variants[local.variant ?? "primary"]} ${sizes[local.size ?? "md"]} ${local.class ?? ""}`}
    >
      {local.loading && <span class={`ds-spinner ${local.spinnerClass ?? ""}`} aria-hidden="true" />}
      {local.children}
    </button>
  );
}
