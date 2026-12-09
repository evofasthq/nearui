import { createSignal } from "solid-js";

export type DisclosureOptions = {
  /** Controlled open state. Returning undefined leaves the component uncontrolled. */
  open?: () => boolean | undefined;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function createDisclosure(options: DisclosureOptions) {
  const [uncontrolled, setUncontrolled] = createSignal(options.defaultOpen ?? false);
  const isOpen = () => options.open?.() ?? uncontrolled();
  const setOpen = (next: boolean) => {
    if (options.open?.() === undefined) setUncontrolled(next);
    options.onOpenChange?.(next);
  };
  return { isOpen, setOpen, toggle: () => setOpen(!isOpen()) };
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "";
  const total = Math.round(seconds);
  if (total < 60) return `${total}s`;
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return rest ? `${minutes}m ${rest}s` : `${minutes}m`;
}
