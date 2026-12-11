import { For } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Star } from "@lucide/solid";
import "./rating.css";

export type RatingSize = "sm" | "md" | "lg";

export type RatingProps = {
  /** Current rating, clamped to 0–max. */
  value: number;
  /** Called with the next rating; 0 means cleared. */
  onChange?: (value: number) => void;
  /** Number of stars. Defaults to 5. */
  max?: number;
  /** Accessible name for the group. Defaults to "Rating". */
  label?: string;
  size?: RatingSize;
  readOnly?: boolean;
  disabled?: boolean;
  class?: string;
  /** Extra classes added to every star button. */
  starClass?: string;
  /** Extra classes for the star icon. */
  iconClass?: string;
};

export function Rating(props: RatingProps) {
  const max = () => Math.max(1, Math.trunc(props.max ?? 5));
  const label = () => props.label ?? "Rating";
  const inert = () => props.disabled || props.readOnly;

  const value = () => {
    const raw = Number.isFinite(props.value) ? props.value : 0;
    return Math.min(max(), Math.max(0, Math.round(raw)));
  };

  const stars: (HTMLButtonElement | undefined)[] = [];

  const emit = (next: number) => {
    if (inert()) return;
    const clamped = Math.min(max(), Math.max(0, next));
    if (clamped !== value()) props.onChange?.(clamped);
  };

  const focusStar = (index: number) => {
    stars[Math.min(max() - 1, Math.max(0, index))]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    if (inert()) return;
    const current = value();

    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp": {
        event.preventDefault();
        const next = Math.min(max(), current + 1);
        emit(next);
        queueMicrotask(() => focusStar(value() > 0 ? value() - 1 : 0));
        break;
      }
      case "ArrowLeft":
      case "ArrowDown": {
        event.preventDefault();
        const next = Math.max(0, current - 1);
        emit(next);
        queueMicrotask(() => focusStar(value() > 0 ? value() - 1 : 0));
        break;
      }
      case "Home": {
        event.preventDefault();
        emit(0);
        queueMicrotask(() => focusStar(0));
        break;
      }
      case "End": {
        event.preventDefault();
        emit(max());
        queueMicrotask(() => focusStar(value() > 0 ? value() - 1 : 0));
        break;
      }
      case "Enter":
      case " ": {
        event.preventDefault();
        emit(current === index + 1 ? 0 : index + 1);
        queueMicrotask(() => focusStar(value() > 0 ? value() - 1 : 0));
        break;
      }
      case "Backspace":
      case "Delete": {
        event.preventDefault();
        emit(0);
        queueMicrotask(() => focusStar(0));
        break;
      }
    }
  };

  const tabIndex = (index: number) => {
    if (props.disabled) return -1;
    return index === (value() > 0 ? value() - 1 : 0) ? 0 : -1;
  };

  return (
    <div
      role="radiogroup"
      aria-label={label()}
      aria-orientation="horizontal"
      aria-readonly={(props.readOnly ? "true" : undefined)}
      aria-disabled={(props.disabled ? "true" : undefined)}
      data-size={props.size ?? "md"}
      class={`ds-rating ${props.class ?? ""}`}
    >
      <For each={Array.from({ length: max() }, (_, index) => index + 1)}>
        {(star, index) => (
          <button
            ref={(element) => (stars[index()] = element)}
            type="button"
            role="radio"
            aria-checked={(value() === star ? "true" : "false")}
            aria-label={star === 1 ? "1 star" : `${star} stars`}
            tabindex={tabIndex(index())}
            disabled={props.disabled}
            data-filled={star <= value() ? "true" : "false"}
            class={`ds-ring ds-rating__star ${props.starClass ?? ""}`}
            onClick={() => emit(value() === star ? 0 : star)}
            onKeyDown={(event) => onKeyDown(event, index())}
          >
            <Star class={`ds-rating__icon ${props.iconClass ?? ""}`} aria-hidden="true" />
          </button>
        )}
      </For>
    </div>
  );
}
