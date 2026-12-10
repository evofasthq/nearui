import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { ButtonHoverEffect } from "../button/Button";
import "../button/button.css";
import "./icon-button.css";

export type IconButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  variant?: "ghost" | "outline" | "solid";
  size?: "sm" | "md";
  pressed?: boolean;
  /**
   * Hover motion, layered over the variant's colour/shadow feedback.
   * Default per variant: solid "sheen", outline "lift", ghost "none":
   * a square icon button has no label for an underline to sit under, and
   * ghost carries no surface to lift or sweep. "none" keeps only the
   * variant feedback.
   */
  hoverEffect?: ButtonHoverEffect;
  /**
   * Reveal `label` as visible text beside the icon on hover/focus.
   * Opt-in, default off: consumers using Tooltip keep their floating
   * label and never get both. The span is aria-hidden; the accessible
   * name stays `aria-label`.
   */
  showLabelOnHover?: boolean;
};

export type IconButtonHoverEffect = ButtonHoverEffect;

const variants = {
  ghost: "text-muted hover:bg-subtle hover:text-ink",
  outline: "border border-control-border bg-surface text-ink shadow-card hover:bg-subtle hover:shadow-popover motion-reduce:hover:shadow-card",
  solid: "bg-primary text-on-primary shadow-card hover:opacity-90 hover:shadow-popover motion-reduce:hover:shadow-card",
};

const hoverEffectDefaults: Record<NonNullable<IconButtonProps["variant"]>, ButtonHoverEffect> = {
  ghost: "none",
  outline: "lift",
  solid: "sheen",
};

const hoverEffects: Record<ButtonHoverEffect, string> = {
  lift: "ds-button-lift",
  sheen: "ds-button-sheen",
  underline: "ds-button-underline",
  none: "",
};

const sizes = {
  sm: "h-7 w-7 pointer-coarse:size-(--aui-control-sm)",
  md: "h-8 w-8 pointer-coarse:size-(--aui-control)",
};

// With the label revealed, a fixed w-* would clip it: the button must grow
// with its content, so the square becomes a minimum and gains inline padding.
const labelSizes = {
  sm: "h-7 min-w-7 px-2 pointer-coarse:h-(--aui-control-sm) pointer-coarse:min-w-(--aui-control-sm)",
  md: "h-8 min-w-8 px-2 pointer-coarse:h-(--aui-control) pointer-coarse:min-w-(--aui-control)",
};

export function IconButton(props: IconButtonProps) {
  const local = props;
  const buttonProps = omit(props, "label", "variant", "size", "pressed", "hoverEffect", "showLabelOnHover", "class", "children", "aria-pressed");
  // A toggle button reports its state; a plain icon action must not claim
  // toggle semantics, so aria-pressed is emitted only when the consumer asks
  // for it (pressed prop or a native aria-pressed).
  const pressed = () =>
    local.pressed === undefined
      ? local["aria-pressed"]
      : local.pressed
        ? "true"
        : "false";
  return (
    <button
      {...buttonProps}
      type={buttonProps.type ?? "button"}
      aria-label={local.label}
      aria-pressed={pressed()}
      class={`ds-ring ds-press ${hoverEffects[local.hoverEffect ?? hoverEffectDefaults[local.variant ?? "ghost"]]} ${local.showLabelOnHover ? "ds-icon-button--label-on-hover" : ""} inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md select-none disabled:cursor-not-allowed disabled:opacity-50 ${local.showLabelOnHover ? labelSizes[local.size ?? "md"] : sizes[local.size ?? "md"]} ${variants[local.variant ?? "ghost"]} ${local.pressed ? "bg-subtle text-ink ds-pressed" : ""} ${local.class ?? ""}`}
    >
      {local.children}
      {local.showLabelOnHover && (
        <span class="ds-icon-button__label" aria-hidden="true">
          <span>{local.label}</span>
        </span>
      )}
    </button>
  );
}
