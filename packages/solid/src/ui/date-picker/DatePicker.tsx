import { createEffect, createSignal, createUniqueId, Show } from "solid-js";
import { CalendarDays, X } from "@lucide/solid";
import { Calendar } from "../calendar/Calendar";
import { Label } from "../label/Label";

export type DatePickerProps = {
  /** Controlled selected date. Omit to let the date picker own it. */
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  /** Visible label bound to the trigger. */
  label: string;
  placeholder?: string;
  /** Accessible name for the clear button. */
  clearLabel?: string;
  /** Formats the selected date shown in the trigger. */
  format?: (date: Date) => string;
  disabled?: boolean;
  id?: string;
  class?: string;
  /** Extra classes for the trigger button. */
  triggerClass?: string;
  /** Extra classes for the calendar icon inside the trigger. */
  iconClass?: string;
  /** Extra classes for the clear button. */
  clearClass?: string;
  /** Extra classes for the popup panel. */
  panelClass?: string;
  /** Extra classes forwarded to the embedded calendar. */
  calendarClass?: string;
};

export function DatePicker(props: DatePickerProps) {
  const base = `date-picker-${createUniqueId()}`;
  const triggerId = props.id ?? `${base}-trigger`;
  const panelId = `${base}-panel`;

  const [open, setOpen] = createSignal(false);
  const [panelOffset, setPanelOffset] = createSignal(0);
  const [internalValue, setInternalValue] = createSignal<Date | null>(
    props.defaultValue ? new Date(props.defaultValue) : null,
  );

  const selected = () => (props.value !== undefined ? props.value : internalValue());
  const formatValue = (date: Date) =>
    props.format
      ? props.format(date)
      : date.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
        });

  let rootEl: HTMLDivElement | undefined;
  let triggerEl: HTMLButtonElement | undefined;
  let panelEl: HTMLDivElement | undefined;

  const emit = (next: Date | null) => {
    if (props.value === undefined) setInternalValue(next);
    props.onChange?.(next);
  };

  const close = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) queueMicrotask(() => triggerEl?.focus());
  };

  const selectDate = (date: Date) => {
    emit(date);
    close(true);
  };

  createEffect(
    () => open(),
    (isOpen) => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (rootEl?.contains(target)) return;
      setOpen(false);
    };

    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (rootEl?.contains(target)) return;
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      close(true);
    };

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("focusin", handleFocusIn, true);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("focusin", handleFocusIn, true);
      document.removeEventListener("keydown", handleKeyDown);
    };
    },
  );

  createEffect(
    () => open(),
    (isOpen) => {
    if (!isOpen) return;
    setPanelOffset(0);
    const placePanel = () => {
      if (!panelEl || !rootEl) return;
      const margin = 8;
      const left = rootEl.getBoundingClientRect().left;
      const maxLeft = Math.max(margin, window.innerWidth - margin - panelEl.offsetWidth);
      setPanelOffset(Math.max(margin, Math.min(left, maxLeft)) - left);
    };

    requestAnimationFrame(() => {
      if (!open()) return;
      placePanel();
      const target = panelEl?.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]');
      (target ?? panelEl)?.focus({ preventScroll: true });
    });

    window.addEventListener("resize", placePanel);
    return () => window.removeEventListener("resize", placePanel);
    },
  );

  return (
    <div class={`grid gap-1.5 ${props.class ?? ""}`}>
      <Label for={triggerId}>{props.label}</Label>
      <div ref={(element) => (rootEl = element)} class="relative min-w-0">
        <button
          ref={(element) => (triggerEl = element)}
          id={triggerId}
          type="button"
          disabled={props.disabled}
          aria-haspopup="dialog"
          aria-expanded={(open() ? "true" : "false")}
          aria-controls={open() ? panelId : undefined}
          class={`ds-ring ds-press ds-inset flex h-9 w-full cursor-pointer items-center gap-2 rounded-md border border-control-border bg-surface px-3 text-left text-base text-ink shadow-card select-none hover:border-border-strong hover:bg-subtle focus:border-focus disabled:cursor-not-allowed disabled:opacity-50 ${
            selected() ? "pr-9" : ""
          } ${props.triggerClass ?? ""}`}
          onClick={() => setOpen(!open())}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              if (!open()) setOpen(true);
            } else if (event.key === "Escape" && open()) {
              event.preventDefault();
              close(true);
            }
          }}
        >
          <CalendarDays size={14} aria-hidden="true" class={`shrink-0 text-muted ${props.iconClass ?? ""}`} />
          <span
            class={`min-w-0 flex-1 truncate ${selected() ? "" : "text-placeholder"}`}
          >
            {selected() ? formatValue(selected() as Date) : (props.placeholder ?? "Pick a date")}
          </span>
        </button>
        <Show when={selected() && !props.disabled}>
          <button
            type="button"
            aria-label={props.clearLabel ?? "Clear date"}
            class={`ds-ring ds-press absolute top-1/2 right-1 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm text-muted select-none pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-[''] hover:bg-subtle hover:text-ink ${props.clearClass ?? ""}`}
            onClick={() => {
              emit(null);
              close(true);
            }}
          >
            <X size={12} stroke-width={2.5} aria-hidden="true" />
          </button>
        </Show>

        <Show when={open()}>
          <div
            ref={(element) => (panelEl = element)}
            id={panelId}
            role="dialog"
            aria-label={`${props.label} calendar`}
            tabindex={-1}
            style={{ left: `${panelOffset()}px` }}
            class={`ds-enter ds-enter-bottom absolute top-full z-40 mt-1 max-h-[calc(100dvh_-_2rem)] w-72 max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-lg border border-border bg-overlay p-3 text-ink shadow-popover ${props.panelClass ?? ""}`}
          >
            <Calendar
              value={selected()}
              onChange={selectDate}
              label={`${props.label} calendar`}
              class={props.calendarClass}
            />
          </div>
        </Show>
      </div>
    </div>
  );
}
