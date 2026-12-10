import { createEffect } from "solid-js";

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

type ModalFocusOptions = {
  open: () => boolean;
  onEscape: () => void;
  panel: () => HTMLElement | undefined;
  initialFocus?: () => HTMLElement | null | undefined;
};

/**
 * Traps Tab inside an open modal panel, closes it on Escape, and returns focus
 * to the element that opened it. Shared by AlertDialog, Sheet, and Drawer.
 */
export function useModalFocus(options: ModalFocusOptions) {
  createEffect(
    () => options.open(),
    (open) => {
    if (!open) return;

    const previous = document.activeElement as HTMLElement | null;
    const items = Array.from(options.panel()?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);

    queueMicrotask(() => {
      if (!options.open()) return;
      (options.initialFocus?.() ?? items[0] ?? options.panel())?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        options.onEscape();
        return;
      }
      if (event.key !== "Tab") return;

      if (items.length === 0) {
        event.preventDefault();
        options.panel()?.focus();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === options.panel())) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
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
