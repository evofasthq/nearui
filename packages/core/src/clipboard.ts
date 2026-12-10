/**
 * Copies text with the async Clipboard API when it is available and permitted,
 * falling back to a temporary textarea + execCommand for insecure contexts.
 * Never throws: the boolean is the only result callers need.
 */
export async function copyText(value: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Permission or focus errors fall through to the legacy path.
    }
  }

  if (typeof document === "undefined") return false;

  try {
    const active = document.activeElement;
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, value.length);
    const copied = document.execCommand("copy");
    textarea.remove();
    if (active instanceof HTMLElement) active.focus();
    return copied;
  } catch {
    return false;
  }
}
