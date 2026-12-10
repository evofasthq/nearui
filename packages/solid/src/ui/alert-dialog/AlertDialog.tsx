import { createSignal, createUniqueId, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { TriangleAlert } from "@lucide/solid";
import { Button } from "../button/Button";
import { useModalFocus } from "../use-modal-focus";

export type AlertDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  onCancel?: () => void;
  title: string;
  description?: string;
  children?: JSX.Element;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  class?: string;
  /** Extra classes for the backdrop layer. */
  overlayClass?: string;
  /** Extra classes for the icon-and-copy block. */
  contentClass?: string;
  /** Extra classes for the destructive icon badge. */
  iconClass?: string;
  /** Extra classes for the heading. */
  titleClass?: string;
  /** Extra classes for the description. */
  descriptionClass?: string;
  /** Extra classes for the action row. */
  actionsClass?: string;
  /** Extra classes for the cancel button. */
  cancelButtonClass?: string;
  /** Extra classes for the confirm button. */
  confirmButtonClass?: string;
};

export function AlertDialog(props: AlertDialogProps) {
  const id = createUniqueId();
  const [panelEl, setPanelEl] = createSignal<HTMLDivElement>();
  const [rootEl, setRootEl] = createSignal<HTMLDivElement>();
  let cancelButton: HTMLButtonElement | undefined;

  const cancel = () => {
    props.onCancel?.();
    props.onOpenChange(false);
  };

  useModalFocus({
    open: () => props.open,
    // Escape stays swallowed: only the actions can dismiss an alert.
    onEscape: () => {},
    panel: panelEl,
    container: rootEl,
    initialFocus: () => cancelButton,
  });

  return (
    <Show when={props.open}>
      <div ref={setRootEl} class="fixed inset-0 z-40 flex items-center justify-center p-4">
        <div aria-hidden="true" class={`ds-fade-in absolute inset-0 bg-backdrop backdrop-blur-[var(--aui-blur)] ${props.overlayClass ?? ""}`} />
        <div
          ref={setPanelEl}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={`${id}-title`}
          aria-describedby={props.description || props.children ? `${id}-description` : undefined}
          tabindex={-1}
          class={`ds-pop-in relative flex max-h-[85dvh] w-full max-w-sm flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-popover ${props.class ?? ""}`}
        >
          <div class={`flex min-h-0 gap-3 overflow-y-auto overscroll-contain px-4 pt-4 ${props.contentClass ?? ""}`}>
            <Show when={props.destructive}>
              <span class={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-danger-soft text-danger ${props.iconClass ?? ""}`} aria-hidden="true">
                <TriangleAlert size={14} />
              </span>
            </Show>
            <div class="min-w-0 flex-1">
              <h2 id={`${id}-title`} class={`text-md font-medium text-ink [overflow-wrap:anywhere] ${props.titleClass ?? ""}`}>
                {props.title}
              </h2>
              <Show when={props.description || props.children}>
                <div id={`${id}-description`} class={`mt-1 text-sm text-muted [overflow-wrap:anywhere] ${props.descriptionClass ?? ""}`}>
                  <Show when={props.description}>
                    <p>{props.description}</p>
                  </Show>
                  {props.children}
                </div>
              </Show>
            </div>
          </div>
          <div class={`mt-4 flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border px-4 py-3 ${props.actionsClass ?? ""}`}>
            <Button
              ref={(element) => (cancelButton = element)}
              variant="secondary"
              onClick={cancel}
              class={`pointer-coarse:min-h-11 ${props.cancelButtonClass ?? ""}`}
            >
              {props.cancelLabel ?? "Cancel"}
            </Button>
            <Button
              variant={props.destructive ? "danger" : "primary"}
              onClick={() => props.onConfirm()}
              loading={props.loading}
              class={`pointer-coarse:min-h-11 ${props.confirmButtonClass ?? ""}`}
            >
              {props.confirmLabel ?? "Confirm"}
            </Button>
          </div>
        </div>
      </div>
    </Show>
  );
}
