import type { JSX } from "@solidjs/web";

export type BubbleVariant = "user" | "assistant" | "system";
export type BubbleCorner = "start" | "end" | "none";

export type BubbleProps = {
  variant?: BubbleVariant;
  /** Bottom corner that squares off toward its author. Defaults by variant. */
  corner?: BubbleCorner;
  children: JSX.Element;
  class?: string;
};

const variants = {
  user: "bg-subtle text-ink",
  assistant: "border border-border bg-surface text-ink",
  system: "bg-transparent text-muted",
};

const corners = {
  start: "rounded-lg rounded-es-sm",
  end: "rounded-lg rounded-ee-sm",
  none: "rounded-lg",
};

export function Bubble(props: BubbleProps) {
  const variant = () => props.variant ?? "assistant";
  const corner = (): BubbleCorner =>
    props.corner ?? (variant() === "user" ? "end" : variant() === "assistant" ? "start" : "none");

  return (
    <div
      data-variant={variant()}
      class={`ds-fade-in min-w-0 max-w-full px-3 py-2 text-base leading-5 [overflow-wrap:anywhere] ${variants[variant()]} ${corners[corner()]} ${props.class ?? ""}`}
    >
      {props.children}
    </div>
  );
}
