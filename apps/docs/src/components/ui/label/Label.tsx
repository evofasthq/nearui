import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export type LabelProps = JSX.LabelHTMLAttributes<HTMLLabelElement> & {
  /** Shows a danger-toned marker that is hidden from assistive technology. */
  required?: boolean;
};

export function Label(props: LabelProps) {
  const local = props;
  const labelProps = omit(props, "required", "class", "children");

  return (
    <label
      {...labelProps}
      class={`block min-w-0 text-base font-medium text-ink [overflow-wrap:anywhere] ${local.class ?? ""}`}
    >
      {local.children}
      <Show when={local.required}>
        <span class="text-danger" aria-hidden="true"> *</span>
        <span class="sr-only"> (required)</span>
      </Show>
    </label>
  );
}
