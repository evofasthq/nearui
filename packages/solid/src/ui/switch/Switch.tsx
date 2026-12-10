import { createUniqueId, omit } from "solid-js";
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
  const uid = createUniqueId();
  const labelId = `${uid}-label`;
  const descId = `${uid}-desc`;
  const showsDescription = () => local.description != null && local.description !== "";
  // The label element wraps the input for click-to-toggle, which would fold
  // the description into the accessible name. aria-labelledby names only the
  // label span; the description is announced separately through
  // aria-describedby, and a consumer aria-describedby is kept alongside it.
  const describedBy = () =>
    [local["aria-describedby"], showsDescription() ? descId : null].filter(Boolean).join(" ") || undefined;
  const inputProps = omit(
    props,
    "label",
    "description",
    "inputClass",
    "labelClass",
    "descriptionClass",
    "class",
    "disabled",
    "aria-describedby",
    "aria-labelledby",
  );
  return (
    <label class={`inline-flex max-w-full cursor-pointer items-center gap-3 pointer-coarse:min-h-(--aui-control-lg) ${local.disabled ? "cursor-not-allowed opacity-50" : ""} ${local.class ?? ""}`}>
      <input
        {...inputProps}
        type="checkbox"
        disabled={local.disabled}
        role="switch"
        aria-labelledby={local["aria-labelledby"] ?? labelId}
        aria-describedby={describedBy()}
        class={`ds-ring ds-switch ${local.inputClass ?? ""}`}
      />
      <span class="grid min-w-0 gap-0.5 [overflow-wrap:anywhere]">
        <span id={labelId} class={`text-base font-medium text-ink pointer-coarse:text-md ${local.labelClass ?? ""}`}>{local.label}</span>
        {showsDescription() && (
          <span id={descId} class={`text-sm text-muted ${local.descriptionClass ?? ""}`}>
            {local.description}
          </span>
        )}
      </span>
    </label>
  );
}
