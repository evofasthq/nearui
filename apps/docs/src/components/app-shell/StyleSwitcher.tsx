import { createSignal, createEffect, For } from "solid-js";
import { Blend, Circle, Layers, Squircle } from "@lucide/solid";
import { SegmentedControl, type SegmentedOption } from "../ui/segmented-control/SegmentedControl";
import { Tooltip } from "../ui/tooltip/Tooltip";

export type UiStyle = "classic" | "glass" | "neu" | "clay";

export const UI_STYLES: UiStyle[] = ["classic", "glass", "neu", "clay"];

const STORAGE_KEY = "nearui-style";

/** Read the persisted style once; falls back to classic for anything unknown. */
export function readStoredStyle(): UiStyle {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return UI_STYLES.includes(stored as UiStyle) ? (stored as UiStyle) : "classic";
  } catch {
    return "classic";
  }
}

/** Apply style + mode to <html> and mirror both into localStorage. */
export function applyUiStyle(style: UiStyle, dark: boolean) {
  document.documentElement.dataset.style = style;
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem(STORAGE_KEY, style);
    localStorage.setItem("nearui-dark", dark ? "1" : "0");
  } catch {
    // Storage can be unavailable (private mode); the style still applies for this session.
  }
}

const OPTIONS: SegmentedOption[] = [
  { value: "classic", label: "Classic", icon: <Layers size={14} aria-hidden="true" /> },
  { value: "glass", label: "Glass", icon: <Blend size={14} aria-hidden="true" /> },
  { value: "neu", label: "Neu", icon: <Circle size={14} aria-hidden="true" /> },
  { value: "clay", label: "Clay", icon: <Squircle size={14} aria-hidden="true" /> },
];

export function StyleSwitcher(props: { value: UiStyle; onChange: (style: UiStyle) => void }) {
  return (
    <>
      <label class="shrink-0 xl:hidden">
        <span class="sr-only">Design style</span>
        <select class="ds-ring h-11 max-w-24 rounded-md border border-control-border bg-surface px-2 text-sm text-ink" value={props.value} onChange={(event) => props.onChange(event.currentTarget.value as UiStyle)}>
          <For each={OPTIONS}>{(option) => <option value={option.value}>{option.label}</option>}</For>
        </select>
      </label>
      <div class="hidden xl:block">
        <Tooltip label="Design style" align="end">
          <SegmentedControl label="Design style" options={OPTIONS} value={props.value} onChange={(value) => props.onChange(value as UiStyle)} class="shrink-0" />
        </Tooltip>
      </div>
    </>
  );
}

/**
 * Owns the style + dark signals for the app shell. The header (StyleSwitcher +
 * sun/moon) and the Dialog both read from this; raw setters stay valid because
 * Solid 2.0 signals are functions, never destructured here.
 */
export function useUiStyle() {
  const [style, setStyle] = createSignal<UiStyle>(readStoredStyle());
  const [dark, setDark] = createSignal(() => {
    try {
      const stored = localStorage.getItem("nearui-dark");
      if (stored === "1") return true;
      if (stored === "0") return false;
    } catch {
      // fall through to the default
    }
    return true;
  });

  createEffect(
    () => ({ style: style(), dark: dark() }),
    ({ style, dark }) => applyUiStyle(style, dark),
  );

  return { style, setStyle, dark, setDark };
}
