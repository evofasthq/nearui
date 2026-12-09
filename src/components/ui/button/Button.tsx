import { splitProps, type JSX } from "solid-js";
import "../spinner/spinner.css";

export type ButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
};

const variants = {
  primary: "bg-primary text-on-primary hover:opacity-90",
  secondary: "border border-control-border bg-surface text-ink hover:bg-subtle",
  ghost: "text-ink hover:bg-subtle",
  danger: "bg-danger text-on-danger hover:opacity-90",
};

const sizes = {
  sm: "h-7 px-2.5 text-sm",
  md: "h-8 px-3 text-base",
  lg: "h-10 px-4 text-md",
};

export function Button(props: ButtonProps) {
  const [local, buttonProps] = splitProps(props, ["variant", "size", "loading", "class", "children", "type", "disabled", "ref"]);
  return (
    <button
      {...buttonProps}
      ref={local.ref}
      type={local.type ?? "button"}
      disabled={local.disabled || local.loading}
      aria-busy={local.loading || undefined}
      class={`ds-ring inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors duration-[var(--aui-duration-instant)] disabled:cursor-not-allowed ${local.loading ? "" : "disabled:opacity-50"} ${variants[local.variant ?? "primary"]} ${sizes[local.size ?? "md"]} ${local.class ?? ""}`}
    >
      {local.loading && <span class="ds-spinner" aria-hidden="true" />}
      {local.children}
    </button>
  );
}
