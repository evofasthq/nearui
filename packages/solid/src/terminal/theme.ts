import type { AnsiTheme } from "@nearui/core/ansi";

/**
 * Effective theme of the scope `el` lives in. The nearest ancestor marker
 * wins, so a terminal pinned with `.light`, `.dark`, or `[data-theme]` inside
 * an opposite page follows that pin, and a wrapper that flips it later only
 * needs a re-read. When no marker exists, the element's computed
 * `color-scheme` decides (hosts that theme without the nearui class names).
 */
export function effectiveTheme(el: Element | null): AnsiTheme {
  const view = el?.ownerDocument?.defaultView;
  if (!el || !view) return "light";
  for (let node: Element | null = el; node; node = node.parentElement) {
    const pinned = node.getAttribute("data-theme");
    if (pinned === "dark" || pinned === "light") return pinned;
    if (node.classList.contains("dark")) return "dark";
    if (node.classList.contains("light")) return "light";
  }
  const schemes = view.getComputedStyle(el).colorScheme.split(/\s+/);
  const dark = schemes.includes("dark");
  if (dark && !schemes.includes("light")) return "dark";
  if (dark && view.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
  return "light";
}