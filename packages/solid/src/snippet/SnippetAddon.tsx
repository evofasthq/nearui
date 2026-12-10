import type { JSX } from "@solidjs/web";

export type SnippetAddonProps = JSX.HTMLAttributes<HTMLDivElement> & {
  align?: "inline-start" | "inline-end";
};

/** Leading or trailing slot inside Snippet (prefix text, copy button). */
export function SnippetAddon(props: SnippetAddonProps) {
  const { align, class: className, children, ...rest } = props;
  return (
    <div
      {...rest}
      data-align={align ?? "inline-start"}
      class={`ds-snippet__addon ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
