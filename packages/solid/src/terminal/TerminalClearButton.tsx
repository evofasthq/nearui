import type { JSX } from "@solidjs/web";
import { Eraser } from "@lucide/solid";
import { useTerminalContext } from "./context";

export type TerminalClearButtonProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "type">;

/** Clears the output via the Terminal `onClear` callback. Renders nothing without one. */
export function TerminalClearButton(props: TerminalClearButtonProps) {
  const { hasClear, onClear } = useTerminalContext("TerminalClearButton");
  const { class: className, children, ...rest } = props;
  if (!hasClear()) return null;
  return (
    <button
      {...rest}
      type="button"
      aria-label={props["aria-label"] ?? "Clear terminal output"}
      title={props["aria-label"] ?? "Clear terminal output"}
      class={`ds-terminal__icon-button ds-ring ${className ?? ""}`}
      onClick={() => onClear()}
    >
      {children ?? <Eraser size={14} stroke-width={1.9} aria-hidden="true" />}
    </button>
  );
}
