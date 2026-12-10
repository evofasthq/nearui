import type { JSX } from "@solidjs/web";

export type SnippetTextProps = JSX.HTMLAttributes<HTMLSpanElement>;

/** Prefix label inside a SnippetAddon, e.g. the `$` prompt. */
export function SnippetText(props: SnippetTextProps) {
  const { class: className, children, ...rest } = props;
  return (
    <span {...rest} class={`ds-snippet__addon-text ${className ?? ""}`}>
      {children}
    </span>
  );
}
