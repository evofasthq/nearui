import { createMemo, Show, type JSX } from "solid-js";
import { Terminal } from "lucide-solid";
import { CopyButton } from "./CopyButton";
import "./code-block.css";

export type CodeBlockProps = {
  /** Exact text placed in the code area and on the clipboard. */
  code: string;
  /** Language label shown in the header. Defaults to "text". */
  language?: string;
  /** Optional file name, shown before the language. */
  filename?: string;
  /** Show a non-selectable line-number gutter. */
  showLineNumbers?: boolean;
  /** Wrap long lines instead of scrolling horizontally. */
  wrap?: boolean;
  /** Caps the scrollable area. Numbers are pixels; strings use CSS units. */
  maxHeight?: number | string;
  /** Set false to omit the copy control. */
  copyable?: boolean;
  /** Called after a successful copy. */
  onCopy?: (code: string) => void;
  /** Extra controls rendered before the copy button. */
  actions?: JSX.Element;
  /** Accessible name for the figure. */
  ariaLabel?: string;
  class?: string;
};

export function CodeBlock(props: CodeBlockProps) {
  const language = () => props.language ?? "text";

  const lineNumbers = createMemo(() => {
    let count = 1;
    for (let index = 0; index < props.code.length; index += 1) {
      if (props.code.charCodeAt(index) === 10) count += 1;
    }
    let output = "";
    for (let line = 1; line <= count; line += 1) {
      output += line === 1 ? String(line) : `\n${line}`;
    }
    return output;
  });

  const maxHeightStyle = () => {
    if (props.maxHeight === undefined) return undefined;
    const value = typeof props.maxHeight === "number" ? `${props.maxHeight}px` : props.maxHeight;
    return { "--ds-code-block-max-height": value };
  };

  return (
    <figure
      class={`ds-code-block ${props.class ?? ""}`}
      aria-label={props.ariaLabel ?? `${props.filename ?? language()} code`}
      style={maxHeightStyle()}
    >
      <div class="ds-code-block__header">
        <div class="ds-code-block__meta">
          <Terminal class="ds-code-block__icon" size={14} stroke-width={1.8} aria-hidden="true" />
          <Show when={props.filename}>
            <span class="ds-code-block__filename">{props.filename}</span>
          </Show>
          <span class="ds-code-block__language" data-primary={props.filename ? undefined : "true"}>
            {language()}
          </span>
        </div>
        <div class="ds-code-block__actions">
          {props.actions}
          <Show when={props.copyable !== false}>
            <CopyButton
              value={props.code}
              label="Copy"
              ariaLabel={`Copy ${props.filename ?? language()} code`}
              onCopy={props.onCopy}
            />
          </Show>
        </div>
      </div>

      <div class="ds-code-block__body" data-wrap={props.wrap ? "true" : undefined}>
        <Show when={props.showLineNumbers}>
          <pre class="ds-code-block__gutter" aria-hidden="true">
            {lineNumbers()}
          </pre>
        </Show>
        <pre class="ds-code-block__code" tabIndex={0}>
          <code>{props.code}</code>
        </pre>
      </div>
    </figure>
  );
}
