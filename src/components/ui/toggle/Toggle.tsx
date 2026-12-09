import { createSignal, omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export type ToggleProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Controlled pressed state. Omit to let the toggle own it. */
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  size?: "sm" | "md";
};

const sizes = {
  sm: "h-7 px-2 text-sm",
  md: "h-8 px-2.5 text-base",
};

export function Toggle(props: ToggleProps) {
  const local = props;
  const buttonProps = omit(props, "pressed", "defaultPressed", "onPressedChange", "size", "class", "children", "onClick", "disabled", "type");
  const [internal, setInternal] = createSignal(props.defaultPressed ?? false);

  const isPressed = () => local.pressed ?? internal();

  return (
    <button
      {...buttonProps}
      type={local.type ?? "button"}
      disabled={local.disabled}
      aria-pressed={(isPressed() ? "true" : "false")}
      class={`ds-ring ds-press inline-flex max-w-full cursor-pointer items-center justify-center gap-2 rounded-md border font-medium select-none [overflow-wrap:anywhere] disabled:cursor-not-allowed disabled:opacity-50 ${sizes[local.size ?? "md"]} ${
        isPressed()
          ? "border-border-strong bg-subtle text-ink shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)]"
          : "border-control-border bg-surface text-muted shadow-card hover:bg-subtle hover:text-ink"
      } ${local.class ?? ""}`}
      onClick={(event) => {
        if (typeof local.onClick === "function") local.onClick(event);
        if (event.defaultPrevented) return;
        const next = !isPressed();
        if (local.pressed === undefined) setInternal(next);
        local.onPressedChange?.(next);
      }}
    >
      {local.children}
    </button>
  );
}
