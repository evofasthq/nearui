import type { JSX } from "@solidjs/web";

export type KbdProps = { children: JSX.Element; class?: string };

export function Kbd(props: KbdProps) {
  return (
    <kbd class={`inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-border bg-subtle px-1 font-mono text-xs text-ink shadow-[inset_0_-1px_0_var(--aui-border)] ${props.class ?? ""}`}>
      {props.children}
    </kbd>
  );
}
