import { Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useTerminalContext } from "./context";

export type TerminalStatusProps = JSX.HTMLAttributes<HTMLDivElement>;

/** Sheen bar shown only while output is streaming. */
export function TerminalStatus(props: TerminalStatusProps) {
  const { class: className, children, ...rest } = props;
  const { isStreaming } = useTerminalContext("TerminalStatus");
  return (
    <Show when={isStreaming()}>
      <div {...rest} role="status" aria-label="Streaming output" class={`ds-terminal__status ${className ?? ""}`}>
        {children ?? <span class="ds-motion-sheen ds-terminal__status-bar" aria-hidden="true" />}
      </div>
    </Show>
  );
}
