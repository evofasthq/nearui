import { createUniqueId, type JSX } from "solid-js";
import "./tooltip.css";

export type TooltipProps = { label: string; children: JSX.Element; class?: string; align?: "start" | "center" | "end" };

export function Tooltip(props: TooltipProps) {
  const id = createUniqueId();
  return (
    <span class={`ds-tooltip ${props.class ?? ""}`}>
      <span aria-describedby={id} class="inline-flex">
        {props.children}
      </span>
      <span role="tooltip" id={id} data-align={props.align ?? "center"} class="ds-tooltip-panel">
        {props.label}
      </span>
    </span>
  );
}
