import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { SnippetContext } from "./context";
import { SnippetInput } from "./SnippetInput";
import { SnippetAddon } from "./SnippetAddon";
import { SnippetCopyButton } from "./SnippetCopyButton";
import "./snippet.css";

export type SnippetProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> & {
  code: string;
  children?: JSX.Element;
};

/**
 * Lightweight inline code display for terminal commands and short references.
 * The repo InputGroup always owns its input, so Snippet mirrors its surface
 * (border, shadow-card, radius) on its own shell and keeps the Vue parts API.
 * With no children it renders the plain input + copy button.
 * Children must be read from `props` inside the provider: destructuring them
 * in the parent evaluates them under the parent owner, outside this context.
 */
export function Snippet(props: SnippetProps) {
  const local = omit(props, "code", "children", "class");
  return (
    <SnippetContext value={{ code: () => props.code }}>
      <div {...local} class={`ds-snippet ds-inset ${props.class ?? ""}`}>
        {props.children ?? (
          <>
            <SnippetInput />
            <SnippetAddon align="inline-end">
              <SnippetCopyButton />
            </SnippetAddon>
          </>
        )}
      </div>
    </SnippetContext>
  );
}
