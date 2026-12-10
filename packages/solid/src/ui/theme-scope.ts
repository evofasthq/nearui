import { createEffect, createSignal, type Accessor } from "solid-js";

/**
 * Theme a portal panel has to carry with it.
 *
 * Tokens switch on an ancestor (`.dark`, `.light`, or `[data-theme]`), but a
 * portal renders under `document.body`. When the theme lives on an app
 * container rather than on `<html>`/`<body>`, copying the nearest marker onto
 * the panel keeps the panel on the trigger's theme. Root-level themes need no
 * marker: the portal already inherits them.
 */
export type PortalTheme = { className: string; theme?: string };

const SCOPE = ".dark, .light, [data-theme]";

function readMarker(element: Element): PortalTheme {
  const theme = element.getAttribute("data-theme");
  if (theme) return { className: "", theme };
  return { className: element.classList.contains("dark") ? "dark " : element.classList.contains("light") ? "light " : "" };
}

function scopedTheme(element: Element | null | undefined): Element | null {
  if (!element) return null;
  const doc = element.ownerDocument;
  if (element === doc.documentElement || element === doc.body) return null;
  const scope = element.closest(SCOPE);
  return !scope || scope === doc.documentElement || scope === doc.body ? null : scope;
}

/** Reactive theme markers for a panel portaled out of `source`'s subtree. */
export function createPortalTheme(
  source: () => Element | null | undefined,
  active: () => boolean,
): Accessor<PortalTheme> {
  const [theme, setTheme] = createSignal<PortalTheme>({ className: "" });

  createEffect(
    () => scopedTheme(active() ? source() : null),
    (scope) => {
      if (!scope) {
        setTheme({ className: "" });
        return;
      }
      let current = readMarker(scope);
      setTheme(current);
      const observer = new MutationObserver(() => {
        const next = readMarker(scope);
        if (next.className === current.className && next.theme === current.theme) return;
        current = next;
        setTheme(next);
      });
      observer.observe(scope, { attributes: true, attributeFilter: ["class", "data-theme"] });
      return () => observer.disconnect();
    },
  );

  return theme;
}