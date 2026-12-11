const TABBABLE = "a[href], button, input, select, textarea, [tabindex]";

/**
 * Moves focus to the tab stop after (or before) an open menu that is about to
 * close, so consuming Tab never strands focus on `body` or on the element the
 * menu is about to unmount. The pivot's whole subtree is skipped, so the menu
 * leaves as one widget instead of walking its own items; inert background is
 * skipped too, because focusing it silently fails inside a dialog. Returns
 * false when nothing was focusable, so the caller can fall back to its trigger.
 */
export function focusTabStop(
  pivot: Element | null | undefined,
  panel: Element | null | undefined,
  backward = false,
): boolean {
  if (!pivot) return false;

  const stops = Array.from(document.querySelectorAll<HTMLElement>(TABBABLE)).filter((element) => {
    if (pivot.contains(element) || panel?.contains(element)) return false;
    if (element.hasAttribute("disabled") || element.getAttribute("aria-disabled") === "true") return false;
    if (element.getAttribute("aria-hidden") === "true") return false;
    if (element.closest("[inert]")) return false;
    const tabindex = element.getAttribute("tabindex");
    if (tabindex !== null && Number(tabindex) < 0) return false;
    return element.getClientRects().length > 0;
  });

  const ordered = stops.filter((element) =>
    backward
      ? Boolean(pivot.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_PRECEDING)
      : Boolean(pivot.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING),
  );

  const target = backward ? ordered[ordered.length - 1] : ordered[0];
  if (target) {
    target.focus();
    return true;
  }
  if (pivot instanceof HTMLElement) {
    pivot.focus();
    return document.activeElement === pivot;
  }
  return false;
}