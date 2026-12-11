import { createEffect } from "solid-js";
import { createOverlayLayer, onOverlayLayerChange } from "./overlay-layer";

const FOCUSABLE =
  'a[href]:not([aria-disabled="true"]),button:not([disabled]):not([aria-disabled="true"]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"]):not([disabled])';

const NON_CONTENT = new Set(["SCRIPT", "STYLE", "LINK", "META", "TEMPLATE", "NOSCRIPT"]);

type ModalFocusOptions = {
  open: () => boolean;
  onEscape: () => void;
  panel: () => HTMLElement | undefined;
  initialFocus?: () => HTMLElement | null | undefined;
  /** Outermost element the modal owns (backdrop wrapper); defaults to the panel. */
  container?: () => HTMLElement | undefined;
};

function focusables(panels: HTMLElement[]): HTMLElement[] {
  const items: HTMLElement[] = [];
  for (const panel of panels) {
    for (const element of Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))) {
      if (element.hidden || element.getClientRects().length === 0) continue;
      if (!items.includes(element)) items.push(element);
    }
  }
  return items;
}

type InertMark = { count: number; inert: string | null; hidden: string | null };

/** Every element the open modals have marked, shared so stacked modals unwind safely. */
const marks = new Map<HTMLElement, InertMark>();

function mark(element: Element) {
  if (!(element instanceof HTMLElement) || NON_CONTENT.has(element.tagName)) return;
  const existing = marks.get(element);
  if (existing) {
    existing.count++;
    return;
  }
  marks.set(element, {
    count: 1,
    inert: element.getAttribute("inert"),
    hidden: element.getAttribute("aria-hidden"),
  });
  element.setAttribute("inert", "");
  element.setAttribute("aria-hidden", "true");
}

function unmark(element: Element) {
  if (!(element instanceof HTMLElement)) return;
  const mark = marks.get(element);
  if (!mark) return;
  if (--mark.count > 0) return;
  marks.delete(element);
  if (mark.inert === null) element.removeAttribute("inert");
  else element.setAttribute("inert", mark.inert);
  if (mark.hidden === null) element.removeAttribute("aria-hidden");
  else element.setAttribute("aria-hidden", mark.hidden);
}

/**
 * Makes everything outside the modal inert until the returned cleanup runs.
 * Siblings are marked level by level, so page content outside the modal
 * wrapper, and any modal opened earlier, stop taking pointer and focus input.
 * Panels portaled from overlays opened inside the modal are exempt. Marks are
 * reference counted and every attribute is restored to its own previous value,
 * so stacked modals unwind in any order without exposing the page.
 *
 * The exemption follows the open overlays, not just the layers registered when
 * the modal opened: a panel portaled from inside the modal afterwards is
 * dropped from the marks as soon as its layer registers, so it never stays
 * inert; an element that leaves the document while marked is unmarked and
 * restored at once, so nothing remains inert outside the modal once removed.
 * Late-marked siblings are only swept in once (at open), so a panel still
 * registering is never caught by a later sweep as it mounts.
 */
function inertBackground(container: HTMLElement, panels: () => HTMLElement[]): () => void {
  const doc = container.ownerDocument;
  if (!container.isConnected || !doc.body) return () => {};

  /** Elements this modal has marked, so it only ever drops its own marks. */
  const owned = new Set<Element>();
  const watched = new Set<Element>();

  const exemptSet = () => {
    const set = new Set<Element>();
    for (const panel of panels()) {
      for (let node: Element | null = panel; node; node = node.parentElement) set.add(node);
    }
    return set;
  };

  const sync = (markNew: boolean) => {
    const exempt = exemptSet();

    for (const element of owned) {
      if (exempt.has(element) || !element.isConnected) {
        owned.delete(element);
        unmark(element);
      }
    }
    if (!markNew) return;

    for (let child: Element = container; child.parentElement; ) {
      const parent = child.parentElement;
      if (parent !== doc.body && parent !== doc.documentElement) watched.add(parent);
      for (const sibling of Array.from(parent.children)) {
        if (sibling === child || exempt.has(sibling) || owned.has(sibling)) continue;
        mark(sibling);
        owned.add(sibling);
      }
      if (parent === doc.body || parent === doc.documentElement) break;
      child = parent;
    }
  };

  sync(true);

  const observer = new MutationObserver(() => sync(false));
  for (const element of watched) observer.observe(element, { childList: true });
  const stop = onOverlayLayerChange(() => sync(false));

  return () => {
    observer.disconnect();
    stop();
    for (const element of owned) unmark(element);
    owned.clear();
  };
}

/**
 * Traps Tab inside an open modal, closes it on Escape, and returns focus to
 * the element that opened it. Shared by Dialog, AlertDialog, Sheet, and
 * Drawer.
 *
 * The modal registers as the newest overlay layer, so it only acts while no
 * overlay opened later is above it: Escape goes to the most recently opened
 * overlay that handles it (a nested popover, color card, or focused tooltip
 * closes before its dialog does), and Tab is trapped by the topmost modal.
 * A control that consumes Escape with `preventDefault()` keeps the modal open
 * too, which is how a nested overlay dismisses itself first.
 *
 * Escape and Tab are handled on `window`: a key event reaches `window` after
 * every `document` and panel handler, so a nested overlay that is not a
 * registry layer at all (a menu opened inside the panel, a nav submenu) gets
 * to consume Escape with `preventDefault()` before the modal decides, and a
 * click or focus escaped to the page is still caught by the trap.
 *
 * The tab stop is resolved on every Tab press across the panel and every
 * overlay portaled from it, so controls added, removed, or disabled while the
 * modal is open are honoured.
 */
export function useModalFocus(options: ModalFocusOptions) {
  const layer = createOverlayLayer({
    active: options.open,
    panel: options.panel,
    escape: true,
    modal: true,
  });

  createEffect(
    // Tracking the container too: it is a ref signal, so registration and the
    // inert background start on the flush that mounts the panel, not one open
    // change too early.
    () => (options.open() ? (options.container?.() ?? options.panel()) : undefined),
    (container) => {
      if (!container) return;

      const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;

      const moveFocusIn = (): boolean => {
        if (!options.open()) return true;
        const panels = layer.panels();
        const active = document.activeElement;
        // Already inside the modal (a nested overlay's own focus, or this
        // effect re-running while open): leave it alone.
        if (active instanceof HTMLElement && (container.contains(active) || panels.some((panel) => panel.contains(active)))) {
          return true;
        }
        const preferred = options.initialFocus?.();
        const target =
          preferred?.isConnected ? preferred : (focusables(panels)[0] ?? options.panel());
        if (!target?.isConnected) return false;
        target.focus();
        return true;
      };

      // The focusable set can still be settling (dynamically mounted content):
      // retry once on the next frame before accepting that focus stays put.
      queueMicrotask(() => {
        if (!moveFocusIn()) requestAnimationFrame(() => moveFocusIn());
      });

      const restoreBackground = inertBackground(container, layer.panels);

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.defaultPrevented) return;

        if (event.key === "Escape") {
          if (!layer.ownsEscape()) return;
          event.preventDefault();
          options.onEscape();
          return;
        }
        if (event.key !== "Tab" || !layer.topModal()) return;

        const panels = layer.panels();
        const items = focusables(panels);
        if (items.length === 0) {
          event.preventDefault();
          panels[0]?.focus();
          return;
        }

        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || !items.includes(active as HTMLElement))) {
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

      window.addEventListener("keydown", onKeyDown);
      return () => {
        window.removeEventListener("keydown", onKeyDown);
        restoreBackground();
        // Re-running while still open (the panel ref settled after the first
        // flush) must not pull focus back out of the modal.
        if (!options.open() && previous?.isConnected) previous.focus();
      };
    },
  );
}
