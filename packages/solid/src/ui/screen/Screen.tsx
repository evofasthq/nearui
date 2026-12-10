import type { JSX } from "@solidjs/web";
import { Dynamic } from "@solidjs/web";
import { Show } from "solid-js";

export type ScreenProps = {
  sidebar?: JSX.Element;
  header?: JSX.Element;
  footer?: JSX.Element;
  children: JSX.Element;
  class?: string;
  contentClass?: string;
  contentAs?: "main" | "section";
  contentLabel?: string;
};

export function Screen(props: ScreenProps) {
  return (
    <div class={`flex h-full min-h-0 w-full min-w-0 flex-col bg-page text-ink md:flex-row ${props.class ?? ""}`}>
      <Show when={props.sidebar != null}>
        <div class="flex shrink-0 flex-col md:min-h-0 md:flex-row">{props.sidebar}</div>
      </Show>
      <div class="flex min-h-0 min-w-0 flex-1 flex-col">
        {props.header}
        <Dynamic
          component={props.contentAs ?? "main"}
          aria-label={props.contentLabel}
          class={`min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain ${props.contentClass ?? ""}`}
        >
          {props.children}
        </Dynamic>
        {props.footer}
      </div>
    </div>
  );
}
