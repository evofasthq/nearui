import { createUniqueId, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./radio.css";

export type RadioProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  description?: string;
};

export function Radio(props: RadioProps) {
  const local = props;
  const uid = createUniqueId();
  const labelId = `${uid}-label`;
  const descId = `${uid}-desc`;
  const showsDescription = () => local.description != null && local.description !== "";
  const describedBy = () =>
    [local["aria-describedby"], showsDescription() ? descId : null].filter(Boolean).join(" ") || undefined;
  const inputProps = omit(props, "label", "description", "class", "disabled", "aria-describedby", "aria-labelledby");
  return (
    <label class={`group inline-flex max-w-full cursor-pointer items-start gap-2.5 pointer-coarse:min-h-(--aui-control-lg) ${local.disabled ? "cursor-not-allowed opacity-50" : ""} ${local.class ?? ""}`}>
      <input
        {...inputProps}
        type="radio"
        disabled={local.disabled}
        aria-labelledby={local["aria-labelledby"] ?? labelId}
        aria-describedby={describedBy()}
        class="ds-ring ds-radio mt-0.5"
      />
      <span class="grid min-w-0 gap-0.5 [overflow-wrap:anywhere]">
        <span id={labelId} class="text-base font-medium text-ink pointer-coarse:text-md">{local.label}</span>
        {showsDescription() && (
          <span id={descId} class="text-sm text-muted">
            {local.description}
          </span>
        )}
      </span>
    </label>
  );
}
