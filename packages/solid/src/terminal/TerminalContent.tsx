import { createEffect, createMemo, createSignal, For, onCleanup, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useTerminalContext } from "./context";
import { parseAnsi, type AnsiSegment } from "./ansi";

export type TerminalContentProps = JSX.HTMLAttributes<HTMLDivElement>;

/**
 * Scrollable output pane. Parses ANSI into styled spans, auto-scrolls on new
 * output (when enabled), and shows a block cursor while streaming.
 * Re-parses when the theme class flips so ANSI hues follow light/dark.
 */
export function TerminalContent(props: TerminalContentProps) {
  const { class: className, ...rest } = props;
  const { output, isStreaming, autoScroll } = useTerminalContext("TerminalContent");
  const [themeTick, setThemeTick] = createSignal(0);
  let pane: HTMLDivElement | undefined;

  if (typeof document !== "undefined") {
    const observer = new MutationObserver(() => setThemeTick((n) => n + 1));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    onCleanup(() => observer.disconnect());
  }

  const segments = createMemo<AnsiSegment[]>(() => {
    themeTick();
    return parseAnsi(output());
  });

  createEffect(
    () => ({ text: output(), stick: autoScroll() }),
    ({ text, stick }) => {
      if (!stick) return;
      void text;
      queueMicrotask(() => {
        if (pane) pane.scrollTop = pane.scrollHeight;
      });
    },
  );

  return (
    <div
      {...rest}
      ref={pane}
      tabindex={0}
      aria-label={props["aria-label"] ?? "Terminal output"}
      class={`ds-terminal__content ${className ?? ""}`}
    >
      {props.children ?? (
        <pre class="ds-terminal__output">
          <code>
            <For each={segments()}>
              {(segment) => (
                <span
                  style={{
                    color: segment.fg,
                    background: segment.bg,
                    "font-weight": segment.bold ? "600" : undefined,
                    "font-style": segment.italic ? "italic" : undefined,
                    "text-decoration": segment.underline ? "underline" : undefined,
                    opacity: segment.dim ? "0.65" : undefined,
                  }}
                >
                  {segment.text}
                </span>
              )}
            </For>
            <Show when={isStreaming()}>
              <span class="ds-terminal__cursor" aria-hidden="true" />
            </Show>
          </code>
        </pre>
      )}
    </div>
  );
}
