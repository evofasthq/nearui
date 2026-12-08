import { splitProps, type JSX } from "solid-js";

export type IconButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  variant?: "ghost" | "outline" | "solid";
  size?: "sm" | "md";
  pressed?: boolean;
};

const variants = {
  ghost: "text-muted hover:bg-subtle hover:text-ink",
  outline: "border border-control-border bg-surface text-ink hover:bg-subtle",
  solid: "bg-primary text-on-primary hover:opacity-90",
};

const sizes = {
  sm: "h-7 w-7",
  md: "h-8 w-8",
};

export function IconButton(props: IconButtonProps) {
  const [local, buttonProps] = splitProps(props, ["label", "variant", "size", "pressed", "class", "children"]);
  return (
    <button
      {...buttonProps}
      type={buttonProps.type ?? "button"}
      aria-label={local.label}
      aria-pressed={local.pressed}
      class={`ds-ring inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors duration-[var(--aui-duration-instant)] disabled:cursor-not-allowed disabled:opacity-50 ${sizes[local.size ?? "md"]} ${variants[local.variant ?? "ghost"]} ${local.pressed ? "bg-subtle text-ink" : ""} ${local.class ?? ""}`}
    >
      {local.children}
    </button>
  );
}
