import { createEffect } from "solid-js";

const FOCUSABLE =
  'a[href]:not([aria-disabled="true"]),button:not([disabled]):not([aria-disabled="true"]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"]):not([disabled])';

type ModalFocusOptions = {
  open: () => boolean;
  onEscape: () => void;
  panel: () => HTMLElement | undefined;
  initialFocus?: () => HTMLElement | null | undefined;
};

function focusables(panel: HTMLElement | undefined): HTMLElement[] {
  if (!panel) return [];
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (element) => !element.hidden && element.getClientRects().length > 0,
  );
}

/**
 * Traps Tab inside an open modal panel, closes it on Escape, and returns focus
 * to the element that opened it. Shared by AlertDialog, Sheet, and Drawer.
 *
 * The tab stop is resolved on every Tab press, so controls added, removed, or
 * disabled while the modal is open are honoured.
 */
export function useModalFocus(options: ModalFocusOptions) {
  createEffect(
    () => options.open(),
    (open) => {
      if (!open) return;

      const previous = document.activeElement as HTMLElement | null;

      queueMicrotask(() => {
        if (!options.open()) return;
        (options.initialFocus?.() ?? focusables(options.panel())[0] ?? options.panel())?.focus();
      });

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          options.onEscape();
          return;
        }
        if (event.key !== "Tab") return;

        const panel = options.panel();
        const items = focusables(panel);
        if (items.length === 0) {
          event.preventDefault();
          panel?.focus();
          return;
        }

        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || active === panel || !items.includes(active as HTMLElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && !items.includes(active as HTMLElement)) {
          event.preventDefault();
          first.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      };

      document.addEventListener("keydown", onKeyDown);
      return () => {
        document.removeEventListener("keydown", onKeyDown);
        previous?.focus();
      };
    },
  );
}
