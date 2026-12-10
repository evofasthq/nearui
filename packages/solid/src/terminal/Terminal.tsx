import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { TerminalContext } from "./context";
import { TerminalHeader } from "./TerminalHeader";
import { TerminalTitle } from "./TerminalTitle";
import { TerminalStatus } from "./TerminalStatus";
import { TerminalActions } from "./TerminalActions";
import { TerminalCopyButton } from "./TerminalCopyButton";
import { TerminalClearButton } from "./TerminalClearButton";
import { TerminalContent } from "./TerminalContent";
import "./terminal.css";

export type TerminalProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> & {
  output: string;
  isStreaming?: boolean;
  autoScroll?: boolean;
  /** Enables the clear button and fires when it is pressed. */
  onClear?: () => void;
  children?: JSX.Element;
};

/**
 * Streaming console output with ANSI colour support.
 * Surface follows the repo tokens in both themes (like CodeBlock). The output
 * pane resolves the palette from its own theme scope (pinned ancestor or
 * data-theme), so nested subtrees and host theme switches both hold.
 * Children must be read from `props` inside the provider: destructuring them
 * in the parent evaluates them under the parent owner, outside this context.
 */
export function Terminal(props: TerminalProps) {
  const local = omit(props, "output", "isStreaming", "autoScroll", "onClear", "children", "class");
  return (
    <TerminalContext
      value={{
        output: () => props.output,
        isStreaming: () => props.isStreaming ?? false,
        autoScroll: () => props.autoScroll ?? true,
        hasClear: () => props.onClear !== undefined,
        onClear: () => props.onClear?.(),
      }}
    >
      <div {...local} class={`ds-terminal ${props.class ?? ""}`}>
        {props.children ?? (
          <>
            <TerminalHeader>
              <TerminalTitle />
              <div class="ds-terminal__header-actions">
                <TerminalStatus />
                <TerminalActions>
                  <TerminalCopyButton />
                  {props.onClear !== undefined ? <TerminalClearButton /> : null}
                </TerminalActions>
              </div>
            </TerminalHeader>
            <TerminalContent />
          </>
        )}
      </div>
    </TerminalContext>
  );
}
