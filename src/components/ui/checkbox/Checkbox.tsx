import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Check } from "@lucide/solid";
import "./checkbox.css";

export type CheckboxProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  description?: string;
};

export function Checkbox(props: CheckboxProps) {
  const local = props;
  const inputProps = omit(props, "label", "description", "class", "disabled");
  return (
    <label class={`group inline-flex max-w-full cursor-pointer items-start gap-2.5 ${local.disabled ? "cursor-not-allowed opacity-50" : ""} ${local.class ?? ""}`}>
      <span class="relative mt-0.5 inline-flex shrink-0">
        <input {...inputProps} type="checkbox" disabled={local.disabled} class="ds-checkbox peer" />
        <Check
          size={12}
          stroke-width={3}
          aria-hidden="true"
          class="pointer-events-none absolute inset-0 m-auto text-on-primary opacity-0 transition-[opacity,scale] duration-[var(--aui-duration-quick)] ease-[var(--aui-spring)] peer-checked:scale-100 peer-checked:opacity-100 scale-50 motion-reduce:transition-none"
        />
      </span>
      <span class="grid min-w-0 gap-0.5 [overflow-wrap:anywhere]">
        <span class="text-base font-medium text-ink">{local.label}</span>
        {local.description && <span class="text-sm text-muted">{local.description}</span>}
      </span>
    </label>
  );
}
