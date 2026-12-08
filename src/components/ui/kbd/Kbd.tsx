import type { JSX } from "solid-js";

export type KbdProps = { children: JSX.Element; class?: string };

export function Kbd(props: KbdProps) {
  return (
    <kbd class={`inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-border-strong bg-subtle px-1 font-mono text-xs text-ink ${props.class ?? ""}`}>
      {props.children}
    </kbd>
  );
}
