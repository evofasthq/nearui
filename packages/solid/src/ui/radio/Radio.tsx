import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./radio.css";

export type RadioProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  description?: string;
  /** Extra classes for the native radio input. */
  inputClass?: string;
  /** Extra classes for the label text. */
  labelClass?: string;
  /** Extra classes for the description text. */
  descriptionClass?: string;
};

export function Radio(props: RadioProps) {
  const local = props;
  const inputProps = omit(props, "label", "description", "inputClass", "labelClass", "descriptionClass", "class", "disabled");
  return (
    <label class={`group inline-flex max-w-full cursor-pointer items-start gap-2.5 pointer-coarse:min-h-(--aui-control-lg) ${local.disabled ? "cursor-not-allowed opacity-50" : ""} ${local.class ?? ""}`}>
      <input {...inputProps} type="radio" disabled={local.disabled} class={`ds-ring ds-radio mt-0.5 ${local.inputClass ?? ""}`} />
      <span class="grid min-w-0 gap-0.5 [overflow-wrap:anywhere]">
        <span class={`text-base font-medium text-ink pointer-coarse:text-md ${local.labelClass ?? ""}`}>{local.label}</span>
        {local.description && <span class={`text-sm text-muted ${local.descriptionClass ?? ""}`}>{local.description}</span>}
      </span>
    </label>
  );
}
