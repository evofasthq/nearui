import { createEffect, createMemo, createSignal, For, onSettled, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { parseAnsi, type AnsiSegment, type AnsiTheme } from "./ansi";
import { useTerminalContext } from "./context";
import { effectiveTheme } from "./theme";

export type TerminalContentProps = JSX.HTMLAttributes<HTMLDivElement>;

/**
 * Scrollable output pane. Parses ANSI into styled spans, auto-scrolls on new
 * output (when enabled), and shows a block cursor while streaming.
 * The ANSI palette follows the theme of this pane's own scope: a pinned
 * `.light` / `.dark` / `[data-theme]` ancestor wins, so a terminal nested in a
 * dark card inside a light page (or the reverse) still colours correctly, and
 * the pane re-parses when that scope changes.
 */
export function TerminalContent(props: TerminalContentProps) {
  const { class: className, ...rest } = props;
  const { output, isStreaming, autoScroll } = useTerminalContext("TerminalContent");
  const [theme, setTheme] = createSignal<AnsiTheme>("light");
  let pane: HTMLDivElement | undefined;

  onSettled(() => {
    if (!pane) return;
    const doc = pane.ownerDocument;
    const sync = () => setTheme(effectiveTheme(pane!));
    sync();
    // Only this pane's ancestor chain can change its theme: a sibling's class
    // flip is irrelevant, and a subtree-wide observer would watch every node.
    const observer = new MutationObserver(sync);
    for (let node: Element | null = pane; node; node = node.parentElement) {
      observer.observe(node, { attributes: true, attributeFilter: ["class", "data-theme"] });
    }
    const media = doc.defaultView?.matchMedia("(prefers-color-scheme: dark)");
    media?.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      media?.removeEventListener("change", sync);
    };
  });

  const segments = createMemo<AnsiSegment[]>(() => parseAnsi(output(), { theme: theme() }));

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