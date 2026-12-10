import type { JSX } from "@solidjs/web";
import { Terminal as TerminalGlyph } from "@lucide/solid";

export type TerminalTitleProps = JSX.HTMLAttributes<HTMLDivElement>;

/** Glyph + title. Defaults to "Terminal". */
export function TerminalTitle(props: TerminalTitleProps) {
  const { class: className, children, ...rest } = props;
  return (
    <div {...rest} class={`ds-terminal__title ${className ?? ""}`}>
      <TerminalGlyph size={14} stroke-width={1.9} aria-hidden="true" />
      <span class="ds-terminal__title-text">{children ?? "Terminal"}</span>
    </div>
  );
}
