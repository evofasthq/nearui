import type { JSX } from "@solidjs/web";

export type TerminalHeaderProps = JSX.HTMLAttributes<HTMLDivElement>;

/** Title row above the output. */
export function TerminalHeader(props: TerminalHeaderProps) {
  const { class: className, children, ...rest } = props;
  return (
    <div {...rest} class={`ds-terminal__header ${className ?? ""}`}>
      {children}
    </div>
  );
}
