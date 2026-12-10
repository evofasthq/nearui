import { For } from "solid-js";
import type { JSX } from "@solidjs/web";

export type SegmentedOption = { value: string; label: string; icon?: JSX.Element };

export type SegmentedControlProps = {
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  class?: string;
  /** Extra classes added to every option button. */
  optionClass?: string;
};

export function SegmentedControl(props: SegmentedControlProps) {
  const buttons: HTMLButtonElement[] = [];

  const hasSelection = () => props.options.some((option) => option.value === props.value);

  const move = (index: number) => {
    const next = (index + props.options.length) % props.options.length;
    props.onChange(props.options[next].value);
    buttons[next]?.focus();
  };

  return (
    <div role="radiogroup" aria-label={props.label} class={`inline-flex max-w-full flex-wrap gap-0.5 rounded-md border border-control-border bg-subtle p-0.5 ${props.class ?? ""}`}>
      <For each={props.options}>
        {(option, index) => {
          const selected = () => option.value === props.value;
          return (
            <button
              ref={(element) => (buttons[index()] = element)}
              type="button"
              role="radio"
              aria-checked={(selected() ? "true" : "false")}
              tabindex={(selected() || (!hasSelection() && index() === 0)) ? 0 : -1}
              class={`ds-ring ds-press inline-flex h-7 shrink-0 pointer-coarse:min-h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-sm px-2.5 text-base select-none ${
                selected() ? "bg-surface font-medium text-ink shadow-card" : "text-muted hover:text-ink"
              } ${props.optionClass ?? ""}`}
              onClick={() => props.onChange(option.value)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                  event.preventDefault();
                  move(index() + 1);
                } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                  event.preventDefault();
                  move(index() - 1);
                } else if (event.key === "Home") {
                  event.preventDefault();
                  move(0);
                } else if (event.key === "End") {
                  event.preventDefault();
                  move(props.options.length - 1);
                }
              }}
            >
              {option.icon}
              {option.label}
            </button>
          );
        }}
      </For>
    </div>
  );
}
