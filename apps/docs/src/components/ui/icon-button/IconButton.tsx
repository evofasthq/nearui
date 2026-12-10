import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export type IconButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  variant?: "ghost" | "outline" | "solid";
  size?: "sm" | "md";
  pressed?: boolean;
};

const variants = {
  ghost: "text-muted hover:bg-subtle hover:text-ink",
  outline: "border border-control-border bg-surface text-ink shadow-card hover:bg-subtle hover:shadow-popover motion-reduce:hover:shadow-card",
  solid: "bg-primary text-on-primary shadow-card hover:opacity-90 hover:shadow-popover motion-reduce:hover:shadow-card",
};

const sizes = {
  sm: "h-7 w-7 pointer-coarse:size-(--aui-control-sm)",
  md: "h-8 w-8 pointer-coarse:size-(--aui-control)",
};

export function IconButton(props: IconButtonProps) {
  const local = props;
  const buttonProps = omit(props, "label", "variant", "size", "pressed", "class", "children");
  return (
    <button
      {...buttonProps}
      type={buttonProps.type ?? "button"}
      aria-label={local.label}
      aria-pressed={(local.pressed ? "true" : "false")}
      class={`ds-ring ds-press inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md select-none disabled:cursor-not-allowed disabled:opacity-50 ${sizes[local.size ?? "md"]} ${variants[local.variant ?? "ghost"]} ${local.pressed ? "bg-subtle text-ink ds-pressed" : ""} ${local.class ?? ""}`}
    >
      {local.children}
    </button>
  );
}
