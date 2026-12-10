import { createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  For,
  Show } from "solid-js";
import { ChevronDown } from "@lucide/solid";

export type ComboboxOption = { value: string; label: string; disabled?: boolean };

export type ComboboxProps = {
  options: ComboboxOption[];
  /** Controlled selected option value. Omit to let the component own it. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  /** Visible label bound to the text input. */
  label: string;
  placeholder?: string;
  /** Message shown when the query matches no option. */
  emptyMessage?: string;
  disabled?: boolean;
  id?: string;
  class?: string;
  /** Extra classes for the visible label. */
  labelClass?: string;
  /** Extra classes for the text input. */
  inputClass?: string;
  /** Extra classes for the dropdown chevron. */
  iconClass?: string;
  /** Extra classes for the popup panel. */
  panelClass?: string;
  /** Extra classes for the scrolling listbox inside the panel. */
  listClass?: string;
  /** Extra classes added to every option row. */
  optionClass?: string;
  /** Extra classes for the no-matches message. */
  emptyClass?: string;
};

export function Combobox(props: ComboboxProps) {
  const base = `combobox-${createUniqueId()}`;
  const inputId = props.id ?? `${base}-input`;
  const listboxId = `${base}-listbox`;

  const [open, setOpen] = createSignal(false);
  const [internalValue, setInternalValue] = createSignal<string | null>(props.defaultValue ?? null);
  const [active, setActive] = createSignal(0);

  const currentValue = () => (props.value !== undefined ? props.value : internalValue());
  const selectedLabel = () =>
    props.options.find((option) => option.value === currentValue())?.label ?? "";

  // Writable derived seed: follows the selected label until the user types,
  // instead of a one-time body read of the (possibly reactive) value prop.
  const [query, setQuery] = createSignal(() => selectedLabel());

  let rootEl: HTMLDivElement | undefined;
  let inputEl: HTMLInputElement | undefined;

  createEffect(
    () => ({ open: open(), label: selectedLabel() }),
    ({ open: isOpen, label }) => {
      if (isOpen) return;
      setQuery(label);
    },
  );

  const filtered = createMemo(() => {
    if (query() === selectedLabel()) return props.options;
    const needle = query().trim().toLowerCase();
    if (!needle) return props.options;
    return props.options.filter((option) => option.label.toLowerCase().includes(needle));
  });

  const moveActive = (step: 1 | -1) => {
    const options = filtered();
    const total = options.length;
    if (total === 0) return;
    setActive((current) => {
      let next = current;
      for (let attempt = 0; attempt < total; attempt++) {
        next = (next + step + total) % total;
        if (!options[next].disabled) return next;
      }
      return current;
    });
  };

  const activeDescendant = () => {
    const option = filtered()[active()];
    return open() && option && !option.disabled ? `${base}-option-${active()}` : undefined;
  };

  createEffect(
    () => ({ open: open(), options: filtered() }),
    ({ open: isOpen, options }) => {
      if (!isOpen) return;
      const index = options.findIndex((option) => !option.disabled);
      setActive(index === -1 ? 0 : index);
    },
  );

  const emit = (next: string | null) => {
    if (props.value === undefined) setInternalValue(next);
    props.onChange?.(next);
  };

  const choose = (option: ComboboxOption) => {
    if (option.disabled) return;
    emit(option.value);
    setQuery(option.label);
    setOpen(false);
    inputEl?.focus();
  };

  createEffect(
    () => ({ open: open(), active: active() }),
    ({ open: isOpen, active: current }) => {
      if (!isOpen) return;
      document.getElementById(`${base}-option-${current}`)?.scrollIntoView({ block: "nearest" });
    },
  );

  createEffect(
    () => open(),
    (isOpen) => {
      if (!isOpen) return;

      const onPointerDown = (event: PointerEvent) => {
        const target = event.target;
        if (!(target instanceof Node)) return;
        if (rootEl?.contains(target)) return;
        setOpen(false);
      };

      document.addEventListener("pointerdown", onPointerDown, true);
      return () => document.removeEventListener("pointerdown", onPointerDown, true);
    },
  );

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open()) {
        setOpen(true);
        return;
      }

      if (filtered().length === 0) return;
      moveActive(event.key === "ArrowDown" ? 1 : -1);
      return;
    }

    if (!open()) return;

    if (event.key === "Enter") {
      event.preventDefault();
      const option = filtered()[active()];
      if (option && !option.disabled) choose(option);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === "Home") {
      event.preventDefault();
      const index = filtered().findIndex((option) => !option.disabled);
      setActive(index === -1 ? 0 : index);
    } else if (event.key === "End") {
      event.preventDefault();
      const options = filtered();
      let index = options.length - 1;
      while (index >= 0 && options[index].disabled) index--;
      setActive(index < 0 ? 0 : index);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div class={`grid gap-1.5 ${props.class ?? ""}`}>
      <label
        for={inputId}
        class={`min-w-0 text-base font-medium text-ink [overflow-wrap:anywhere] ${props.labelClass ?? ""}`}
      >
        {props.label}
      </label>
      <div ref={(element) => (rootEl = element)} class="group relative min-w-0">
        <input
          ref={(element) => (inputEl = element)}
          id={inputId}
          type="text"
          role="combobox"
          autocomplete="off"
          spellcheck={false}
          aria-expanded={(open() ? "true" : "false")}
          aria-controls={open() ? listboxId : undefined}
          aria-haspopup="listbox"
          aria-autocomplete="list"
          aria-activedescendant={activeDescendant()}
          disabled={props.disabled}
          placeholder={props.placeholder}
          value={query()}
          class={`ds-ring-inside ds-inset h-9 w-full min-w-0 rounded-md border border-control-border bg-surface px-3 pr-8 text-base text-ink shadow-card transition-[border-color,background-color,box-shadow] duration-[var(--aui-duration-instant)] ease-[var(--aui-ease)] placeholder:text-placeholder focus:border-focus disabled:cursor-not-allowed disabled:opacity-50 group-hover:border-border-strong ${props.inputClass ?? ""}`}
          onInput={(event) => {
            setQuery(event.currentTarget.value);
            setOpen(true);
          }}
          onClick={() => setOpen(true)}
          onKeyDown={handleKeyDown}
        />
        <ChevronDown
          size={12}
          stroke-width={3}
          aria-hidden="true"
          class={`pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted transition-colors duration-[var(--aui-duration-instant)] group-focus-within:text-ink group-hover:text-ink ${props.iconClass ?? ""}`}
        />
        <Show when={open()}>
          <div
            id={listboxId}
            class={`ds-enter ds-enter-bottom absolute top-full left-0 z-40 mt-1 w-full overflow-hidden rounded-lg border border-border bg-overlay text-ink shadow-popover ${props.panelClass ?? ""}`}
          >
            <Show
              when={filtered().length > 0}
              fallback={
                <p role="status" class={`ds-fade-in px-3 py-2 text-sm text-muted [overflow-wrap:anywhere] ${props.emptyClass ?? ""}`}>
                  {props.emptyMessage ?? "No matches"}
                </p>
              }
            >
              <div
                role="listbox"
                aria-label={props.label}
                class={`max-h-56 overflow-auto py-1 ${props.listClass ?? ""}`}
              >
                <For each={filtered()}>
                  {(option, index) => (
                    <div
                      id={`${base}-option-${index()}`}
                      role="option"
                      aria-selected={(option.value === currentValue() ? "true" : "false")}
                      aria-disabled={(option.disabled ? "true" : undefined)}
                      class={`mx-1 flex items-center gap-2 rounded-sm px-2 py-1.5 text-base transition-[background-color,color] duration-[var(--aui-duration-instant)] ease-[var(--aui-ease)] [overflow-wrap:anywhere] ${
                        option.disabled
                          ? "cursor-not-allowed text-muted opacity-50"
                          : index() === active()
                            ? "cursor-pointer bg-subtle text-ink"
                            : "cursor-pointer text-muted"
                      } ${props.optionClass ?? ""}`}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseMove={() => {
                        if (!option.disabled) setActive(index());
                      }}
                      onClick={() => choose(option)}
                    >
                      {option.label}
                    </div>
                  )}
                </For>
              </div>
            </Show>
          </div>
        </Show>
      </div>
    </div>
  );
}
