import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./switch.css";

export type SwitchProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  description?: string;
  /** Extra classes for the native switch input. */
  inputClass?: string;
  /** Extra classes for the label text. */
  labelClass?: string;
  /** Extra classes for the description text. */
  descriptionClass?: string;
};

export function Switch(props: SwitchProps) {
  const local = props;
  const inputProps = omit(props, "label", "description", "inputClass", "labelClass", "descriptionClass", "class", "disabled");
  return (
    <label class={`inline-flex max-w-full cursor-pointer items-center gap-3 pointer-coarse:min-h-(--aui-control-lg) ${local.disabled ? "cursor-not-allowed opacity-50" : ""} ${local.class ?? ""}`}>
      <input {...inputProps} type="checkbox" disabled={local.disabled} role="switch" class={`ds-ring ds-switch ${local.inputClass ?? ""}`} />
      <span class="grid min-w-0 gap-0.5 [overflow-wrap:anywhere]">
        <span class={`text-base font-medium text-ink pointer-coarse:text-md ${local.labelClass ?? ""}`}>{local.label}</span>
        {local.description && <span class={`text-sm text-muted ${local.descriptionClass ?? ""}`}>{local.description}</span>}
      </span>
    </label>
  );
}
