import { createSignal, createUniqueId, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { X } from "@lucide/solid";
import { useModalFocus } from "../use-modal-focus";

export type SheetSide = "left" | "right" | "top" | "bottom";

export type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  side?: SheetSide;
  children?: JSX.Element;
  footer?: JSX.Element;
  closeLabel?: string;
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

// Safe-area padding rides on the panel, not the inner sections, so the
// surface reaches the physical edge while the header, body and footer clear
// the notch, the home indicator and the landscape side insets.
const sides: Record<SheetSide, string> = {
  right:
    "ds-enter-right inset-y-0 right-0 h-full w-full max-w-sm border-l border-border pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)]",
  left: "ds-enter-left inset-y-0 left-0 h-full w-full max-w-sm border-r border-border pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]",
  top: "ds-enter-top inset-x-0 top-0 max-h-[85dvh] w-full border-b border-border pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]",
  bottom:
    "ds-enter-bottom inset-x-0 bottom-0 max-h-[85dvh] w-full border-t border-border pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]",
};

export function Sheet(props: SheetProps) {
  const id = createUniqueId();
  const [panelEl, setPanelEl] = createSignal<HTMLDivElement>();
  const [rootEl, setRootEl] = createSignal<HTMLDivElement>();

  const close = () => props.onOpenChange(false);

  useModalFocus({
    open: () => props.open,
    onEscape: close,
    panel: panelEl,
    container: rootEl,
  });

  return (
    <Show when={props.open}>
      <div ref={setRootEl} class="fixed inset-0 z-40">
        <button
          type="button"
          aria-label="Close panel"
          tabindex={-1}
          class={`ds-fade-in absolute inset-0 cursor-pointer bg-backdrop ${props.overlayClass ?? ""}`}
          onClick={close}
        />
        <div
          ref={setPanelEl}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${id}-title`}
          aria-describedby={props.description ? `${id}-description` : undefined}
          tabindex={-1}
          data-side={props.side ?? "right"}
          class={`ds-enter absolute flex flex-col overflow-hidden bg-surface shadow-popover ${sides[props.side ?? "right"]} ${props.class ?? ""}`}
        >
          <header class={`flex items-start justify-between gap-4 border-b border-border px-4 py-3 ${props.headerClass ?? ""}`}>
            <div class="min-w-0">
              <h2 id={`${id}-title`} class={`text-md font-medium text-ink [overflow-wrap:anywhere] ${props.titleClass ?? ""}`}>
                {props.title}
              </h2>
              <Show when={props.description}>
                <p id={`${id}-description`} class={`mt-0.5 text-sm text-muted [overflow-wrap:anywhere] ${props.descriptionClass ?? ""}`}>
                  {props.description}
                </p>
              </Show>
            </div>
            <button
              type="button"
              aria-label={props.closeLabel ?? "Close"}
              class={`ds-ring ds-press -mr-1 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted select-none hover:bg-subtle hover:text-ink ${props.closeButtonClass ?? ""}`}
              onClick={close}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </header>
          <div class={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 text-base text-muted [overflow-wrap:anywhere] ${props.contentClass ?? ""}`}>
            {props.children}
          </div>
          <Show when={props.footer}>
            <footer class={`flex flex-wrap items-center justify-end gap-2 border-t border-border px-4 py-3 ${props.footerClass ?? ""}`}>{props.footer}</footer>
          </Show>
        </div>
      </div>
    </Show>
  );
}
