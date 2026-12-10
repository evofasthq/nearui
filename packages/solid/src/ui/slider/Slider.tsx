import { createSignal, Show } from "solid-js";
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
  const id = `slider-${props.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const clamped = () => Math.min(max(), Math.max(min(), props.value));
  const percent = () => ((clamped() - min()) / (max() - min())) * 100;
  const text = () => (props.format ?? String)(clamped());
  const [dragging, setDragging] = createSignal(false);

  return (
    <div class={`grid gap-2 ${props.class ?? ""}`}>
      <div class="flex items-baseline justify-between gap-3">
        <label for={id} class={`min-w-0 text-base font-medium text-ink [overflow-wrap:anywhere] ${props.labelClass ?? ""}`}>{props.label}</label>
        <output for={id} class={`shrink-0 font-mono text-sm text-muted ${props.valueClass ?? ""}`}>{text()}</output>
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
        class={`ds-slider ds-ring h-5 w-full cursor-pointer rounded-full ${props.inputClass ?? ""}`}
        style={{ "--ds-slider-fill": `${percent()}%` }}
        onPointerDown={() => setDragging(true)}
        onPointerUp={() => setDragging(false)}
        onInput={(event) => props.onChange(Number(event.currentTarget.value))}
        onChange={(event) => props.onChange(Number(event.currentTarget.value))}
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
