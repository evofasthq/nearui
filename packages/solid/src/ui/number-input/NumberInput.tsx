import { createSignal, Show } from "solid-js";

export type NumberInputProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  hint?: string;
  class?: string;
  /** Extra classes for the visible label. */
  labelClass?: string;
  /** Extra classes for the bordered stepper container. */
  fieldClass?: string;
  /** Extra classes for the text input. */
  inputClass?: string;
  /** Extra classes added to both step buttons. */
  buttonClass?: string;
  /** Extra classes for the unit suffix. */
  unitClass?: string;
  /** Extra classes for the hint. */
  hintClass?: string;
};

export function NumberInput(props: NumberInputProps) {
  const id = `number-${props.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const messageId = `${id}-message`;
  const [draft, setDraft] = createSignal<string | null>(null);
  const min = () => props.min ?? Number.NEGATIVE_INFINITY;
  const max = () => props.max ?? Number.POSITIVE_INFINITY;
  const clamp = (value: number) => Math.min(max(), Math.max(min(), value));

  const commit = (raw: string) => {
    const parsed = Number(raw);
    setDraft(null);
    if (raw.trim() === "" || Number.isNaN(parsed)) return;
    props.onChange(clamp(parsed));
  };

  const bump = (direction: 1 | -1) => {
    setDraft(null);
    props.onChange(clamp(props.value + direction * (props.step ?? 1)));
  };

  return (
    <div class={`grid gap-1.5 ${props.class ?? ""}`}>
      <label for={id} class={`min-w-0 text-base font-medium text-ink [overflow-wrap:anywhere] ${props.labelClass ?? ""}`}>{props.label}</label>
      <div class={`ds-ring-inside ds-inset flex h-9 w-fit max-w-full items-center overflow-hidden rounded-md border border-control-border bg-surface shadow-card transition-[border-color,box-shadow] duration-[var(--aui-duration-instant)] focus-within:border-focus hover:border-border-strong ${props.fieldClass ?? ""}`}>
        <button
          type="button"
          aria-label={`Decrease ${props.label}`}
          class={`ds-press h-full w-8 cursor-pointer text-base text-ink select-none hover:bg-subtle active:bg-border disabled:cursor-not-allowed disabled:opacity-40 ${props.buttonClass ?? ""}`}
          disabled={props.value <= min()}
          onClick={() => bump(-1)}
        >
          −
        </button>
        <input
          id={id}
          type="text"
          inputmode="numeric"
          role="spinbutton"
          aria-valuenow={props.value}
          aria-valuemin={Number.isFinite(min()) ? min() : undefined}
          aria-valuemax={Number.isFinite(max()) ? max() : undefined}
          aria-describedby={props.hint ? messageId : undefined}
          value={draft() ?? String(props.value)}
          class={`w-16 border-x border-border bg-transparent px-2 text-center text-base tabular-nums text-ink ${props.inputClass ?? ""}`}
          onInput={(event) => setDraft(event.currentTarget.value)}
          onBlur={(event) => commit(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              commit(event.currentTarget.value);
              event.currentTarget.blur();
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              bump(1);
            } else if (event.key === "ArrowDown") {
              event.preventDefault();
              bump(-1);
            }
          }}
        />
        <button
          type="button"
          aria-label={`Increase ${props.label}`}
          class={`ds-press h-full w-8 cursor-pointer text-base text-ink select-none hover:bg-subtle active:bg-border disabled:cursor-not-allowed disabled:opacity-40 ${props.buttonClass ?? ""}`}
          disabled={props.value >= max()}
          onClick={() => bump(1)}
        >
          +
        </button>
        <Show when={props.unit}>
          <span class={`border-l border-border px-2 text-sm text-muted ${props.unitClass ?? ""}`}>{props.unit}</span>
        </Show>
      </div>
      <Show when={props.hint}>
        <p id={messageId} class={`ds-fade-in text-sm text-muted [overflow-wrap:anywhere] ${props.hintClass ?? ""}`}>{props.hint}</p>
      </Show>
    </div>
  );
}
