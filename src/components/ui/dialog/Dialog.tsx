import { createEffect, createUniqueId, onCleanup, Show, type JSX } from "solid-js";
import { X } from "lucide-solid";

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: JSX.Element;
  footer?: JSX.Element;
  closeLabel?: string;
  class?: string;
};

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export function Dialog(props: DialogProps) {
  const id = createUniqueId();
  let panel: HTMLDivElement | undefined;

  createEffect(() => {
    if (!props.open) return;

    const previous = document.activeElement as HTMLElement | null;
    const focusables = () => Array.from(panel?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    (focusables()[0] ?? panel)?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        props.onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    onCleanup(() => {
      document.removeEventListener("keydown", onKeyDown);
      previous?.focus();
    });
  });

  return (
    <Show when={props.open}>
      <div class="fixed inset-0 z-30 flex items-end justify-center sm:items-center">
        <button
          type="button"
          aria-label="Close dialog"
          tabindex={-1}
          class="ds-fade-in absolute inset-0 cursor-pointer bg-backdrop"
          onClick={() => props.onClose()}
        />
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${id}-title`}
          aria-describedby={props.description ? `${id}-description` : undefined}
          tabindex={-1}
          class={`ds-enter-scale relative m-0 flex max-h-[85dvh] w-full flex-col rounded-t-lg border border-border bg-surface pb-[env(safe-area-inset-bottom)] shadow-popover sm:m-4 sm:max-w-md sm:rounded-lg sm:pb-0 ${props.class ?? ""}`}
        >
          <header class="flex items-start justify-between gap-4 border-b border-border px-4 py-3">
            <div class="min-w-0">
              <h2 id={`${id}-title`} class="text-md font-medium text-ink [overflow-wrap:anywhere]">{props.title}</h2>
              <Show when={props.description}>
                <p id={`${id}-description`} class="mt-0.5 text-sm text-muted [overflow-wrap:anywhere]">{props.description}</p>
              </Show>
            </div>
            <button
              type="button"
              aria-label={props.closeLabel ?? "Close"}
              class="ds-ring ds-press -mr-1 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted select-none hover:bg-subtle hover:text-ink"
              onClick={() => props.onClose()}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </header>
          <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 text-base text-muted [overflow-wrap:anywhere]">{props.children}</div>
          <Show when={props.footer}>
            <footer class="flex flex-wrap items-center justify-end gap-2 border-t border-border px-4 py-3">{props.footer}</footer>
          </Show>
        </div>
      </div>
    </Show>
  );
}
