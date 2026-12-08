import { splitProps, type JSX } from "solid-js";
import "./checkbox.css";

export type CheckboxProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  description?: string;
};

export function Checkbox(props: CheckboxProps) {
  const [local, inputProps] = splitProps(props, ["label", "description", "class", "disabled"]);
  return (
    <label class={`inline-flex cursor-pointer items-start gap-2.5 ${local.disabled ? "cursor-not-allowed opacity-50" : ""} ${local.class ?? ""}`}>
      <input {...inputProps} type="checkbox" disabled={local.disabled} class="ds-checkbox mt-0.5" />
      <span class="grid gap-0.5">
        <span class="text-base font-medium text-ink">{local.label}</span>
        {local.description && <span class="text-sm text-muted">{local.description}</span>}
      </span>
    </label>
  );
}
