import type { JSX } from "@solidjs/web";

export type TerminalActionsProps = JSX.HTMLAttributes<HTMLDivElement>;

/** Button group at the end of the header (copy, clear). */
export function TerminalActions(props: TerminalActionsProps) {
  const { class: className, children, ...rest } = props;
  return (
    <div {...rest} class={`ds-terminal__actions ${className ?? ""}`}>
      {children}
    </div>
  );
}
