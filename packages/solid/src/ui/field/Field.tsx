import { createUniqueId, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Label } from "../label/Label";

/** ARIA/id contract for the control rendered by the children render prop. */
export type FieldControl = {
  id: string;
  required: boolean;
  "aria-required": "true" | undefined;
  "aria-invalid": "true" | undefined;
  "aria-describedby": string | undefined;
};

export type FieldProps = {
  label?: JSX.Element;
  description?: JSX.Element;
  error?: JSX.Element;
  required?: boolean;
  id?: string;
  class?: string;
  /** Extra classes for the visible label. */
  labelClass?: string;
  /** Extra classes for the description text. */
  descriptionClass?: string;
  /** Extra classes for the error message. */
  errorClass?: string;
  /** A control, or a render prop that receives the field's ARIA contract. */
  children: JSX.Element | ((control: FieldControl) => JSX.Element);
};

export function Field(props: FieldProps) {
  const generated = `field-${createUniqueId()}`;
  const controlId = () => props.id ?? generated;

  const control: FieldControl = {
    get id() {
      return controlId();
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
      const ids: string[] = [];
      if (props.description) ids.push(`${controlId()}-description`);
      if (props.error) ids.push(`${controlId()}-error`);
      return ids.length > 0 ? ids.join(" ") : undefined;
    },
  };

  return (
    <div class={`grid gap-1.5 ${props.class ?? ""}`}>
      <Show when={props.label}>
        <Label for={controlId()} required={props.required} class={props.labelClass}>
          {props.label}
        </Label>
      </Show>
      {typeof props.children === "function" ? props.children(control) : props.children}
      <Show when={props.description}>
        <p
          id={`${controlId()}-description`}
          class={`ds-fade-in text-sm text-muted [overflow-wrap:anywhere] ${props.descriptionClass ?? ""}`}
        >
          {props.description}
        </p>
      </Show>
      <Show when={props.error}>
        <p id={`${controlId()}-error`} class={`ds-fade-in text-sm text-danger [overflow-wrap:anywhere] ${props.errorClass ?? ""}`}>
          {props.error}
        </p>
      </Show>
    </div>
  );
}
