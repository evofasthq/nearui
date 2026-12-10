import { createSignal, createUniqueId, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { X } from "@lucide/solid";
import { useModalFocus } from "../use-modal-focus";

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: JSX.Element;
  footer?: JSX.Element;
  closeLabel?: string;
  /** CSS selector, scoped to the panel, for the element focused on open. */
  initialFocusSelector?: string;
  class?: string;
  /** Extra classes for the backdrop layer. */
  overlayClass?: string;
  /** Extra classes for the header. */
  headerClass?: string;
  /** Extra classes for the heading. */
  titleClass?: string;
  /** Extra classes for the description. */
  descriptionClass?: string;
  /** Extra classes for the body. */
  contentClass?: string;
  /** Extra classes for the footer. */
  footerClass?: string;
  /** Extra classes for the close button. */
  closeButtonClass?: string;
};

export function Dialog(props: DialogProps) {
  const id = createUniqueId();
  const [panelEl, setPanelEl] = createSignal<HTMLDivElement>();
  const [rootEl, setRootEl] = createSignal<HTMLDivElement>();

  useModalFocus({
    open: () => props.open,
    onEscape: () => props.onClose(),
    panel: panelEl,
    container: rootEl,
    initialFocus: () =>
      props.initialFocusSelector ? panelEl()?.querySelector<HTMLElement>(props.initialFocusSelector) : undefined,
  });

  return (
    <Show when={props.open}>
      <div ref={setRootEl} class="fixed inset-0 z-30 flex items-end justify-center sm:items-center">
        <button
          type="button"
          aria-label="Close dialog"
          tabindex={-1}
          class={`ds-fade-in absolute inset-0 cursor-pointer bg-backdrop ${props.overlayClass ?? ""}`}
          onClick={() => props.onClose()}
        />
        <div
          ref={setPanelEl}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${id}-title`}
          aria-describedby={props.description ? `${id}-description` : undefined}
          tabindex={-1}
          class={`ds-enter-scale ds-glass relative m-0 flex max-h-[85dvh] w-full flex-col rounded-t-lg border border-border bg-surface pb-[env(safe-area-inset-bottom)] shadow-popover sm:m-4 sm:max-w-md sm:rounded-lg sm:pb-0 ${props.class ?? ""}`}
        >
          <header class={`flex shrink-0 items-start justify-between gap-4 border-b border-border px-4 py-3 ${props.headerClass ?? ""}`}>
            <div class="min-w-0">
              <h2 id={`${id}-title`} class={`text-md font-medium text-ink [overflow-wrap:anywhere] ${props.titleClass ?? ""}`}>{props.title}</h2>
              <Show when={props.description}>
                <p id={`${id}-description`} class={`mt-0.5 text-sm text-muted [overflow-wrap:anywhere] ${props.descriptionClass ?? ""}`}>{props.description}</p>
              </Show>
            </div>
            <button
              type="button"
              aria-label={props.closeLabel ?? "Close"}
              class={`ds-ring ds-press relative -mr-1 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted select-none pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-[''] hover:bg-subtle hover:text-ink ${props.closeButtonClass ?? ""}`}
              onClick={() => props.onClose()}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </header>
          <div class={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 text-base text-muted [overflow-wrap:anywhere] ${props.contentClass ?? ""}`}>{props.children}</div>
          <Show when={props.footer}>
            <footer class={`flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border px-4 py-3 ${props.footerClass ?? ""}`}>{props.footer}</footer>
          </Show>
        </div>
      </div>
    </Show>
  );
}
