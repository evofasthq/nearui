import { createSignal, createUniqueId, Show } from "solid-js";
import "./slider.css";

export type SliderProps = {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
  hint?: string;
  disabled?: boolean;
  /**
   * Fill colour of the track, from the matching --aui-* token.
   * "default" keeps the primary fill.
   */
  variant?: "default" | "success" | "warning" | "danger" | "info";
  /**
   * Thumb treatment. "filled" paints the thumb with the variant fill;
   * "ring" keeps the surface thumb and draws a thick accent outline
   * on hover and :focus-visible.
   */
  thumb?: "default" | "filled" | "ring";
  class?: string;
  /** Extra classes for the visible label. */
  labelClass?: string;
  /** Extra classes for the formatted value readout. */
  valueClass?: string;
  /** Extra classes for the native range input. */
  inputClass?: string;
  /** Extra classes for the hint. */
  hintClass?: string;
};

export function Slider(props: SliderProps) {
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const step = () => props.step ?? 1;
  const id = `slider-${createUniqueId()}`;
  const clamped = () => Math.min(max(), Math.max(min(), props.value));
  const percent = () => {
    const range = max() - min();
    return range === 0 ? 0 : ((clamped() - min()) / range) * 100;
  };
  const text = () => (props.format ?? String)(clamped());
  const [dragging, setDragging] = createSignal(false);

  return (
    <div class={`grid gap-2 ${props.class ?? ""}`}>
      <div class="flex items-baseline justify-between gap-3">
        <label for={id} class={`min-w-0 text-base font-medium text-ink [overflow-wrap:anywhere] ${props.labelClass ?? ""}`}>{props.label}</label>
        <output for={id} class={`max-w-[50%] shrink-0 truncate font-mono text-sm text-muted ${props.valueClass ?? ""}`}>{text()}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min()}
        max={max()}
        step={step()}
        value={clamped()}
        aria-describedby={props.hint ? `${id}-hint` : undefined}
        aria-valuetext={text()}
        disabled={props.disabled}
        class={`ds-slider ds-slider--${props.variant ?? "default"} ds-slider-thumb--${props.thumb ?? "default"} ds-ring h-5 w-full cursor-pointer rounded-full pointer-coarse:h-(--aui-control) disabled:cursor-not-allowed ${props.inputClass ?? ""}`}
        style={{ "--ds-slider-fill": `${percent()}%` }}
        onPointerDown={() => setDragging(true)}
        onPointerUp={() => setDragging(false)}
        onInput={(event) => props.onChange(Number(event.currentTarget.value))}
      />
      <Show when={props.hint}>
        <p id={`${id}-hint`} class={`ds-fade-in text-sm text-muted [overflow-wrap:anywhere] ${props.hintClass ?? ""}`}>{props.hint}</p>
      </Show>
      <Show when={dragging()}>
        <span class="sr-only" aria-live="polite">{text()}</span>
      </Show>
    </div>
  );
}
