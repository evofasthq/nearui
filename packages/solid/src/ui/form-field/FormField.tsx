import { createUniqueId, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

/** ARIA/id contract for the control rendered by the `children` render prop. */
export type FormFieldControl = {
  id: string;
  required: boolean;
  "aria-required": "true" | undefined;
  "aria-invalid": "true" | undefined;
  "aria-describedby": string | undefined;
};

export type FormFieldProps = {
  label: JSX.Element;
  hint?: JSX.Element;
  error?: JSX.Element;
  required?: boolean;
  id?: string;
  class?: string;
  /** Extra classes for the visible label. */
  labelClass?: string;
  /** Extra classes for the hint/error message. */
  messageClass?: string;
  children: (control: FormFieldControl) => JSX.Element;
};

export function FormField(props: FormFieldProps) {
  const generated = `field-${createUniqueId()}`;

  // Getters keep the control descriptor reactive when `hint`/`error` change.
  const control: FormFieldControl = {
    get id() {
      return props.id ?? generated;
    },
    get required() {
      return Boolean(props.required);
    },
    get "aria-required"() {
      return props.required ? "true" : undefined;
    },
    get "aria-invalid"() {
      return props.error ? "true" : undefined;
    },
    get "aria-describedby"() {
      return props.error || props.hint ? `${props.id ?? generated}-message` : undefined;
    },
  };

  return (
    <div class={`grid gap-1.5 ${props.class ?? ""}`}>
      <label for={props.id ?? generated} class={`min-w-0 text-base font-medium text-ink [overflow-wrap:anywhere] ${props.labelClass ?? ""}`}>
        {props.label}
        <Show when={props.required}>
          <span class="text-danger" aria-hidden="true"> *</span>
        </Show>
      </label>
      {props.children(control)}
      <Show when={props.error || props.hint}>
        <p id={`${props.id ?? generated}-message`} class={`ds-fade-in text-sm [overflow-wrap:anywhere] ${props.error ? "text-danger" : "text-muted"} ${props.messageClass ?? ""}`}>
          {props.error ?? props.hint}
        </p>
      </Show>
    </div>
  );
}
