import { createUniqueId, omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export type TextFieldProps = JSX.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
  /** Extra classes for the wrapper that stacks label, input and message. */
  rootClass?: string;
  /** Extra classes for the visible label. */
  labelClass?: string;
  /** Extra classes for the hint/error message. */
  messageClass?: string;
};

export function TextField(props: TextFieldProps) {
  const local = props;
  const inputProps = omit(props, "label", "hint", "error", "rootClass", "labelClass", "messageClass", "class", "id", "required");
  const base = createUniqueId();
  const id = () => local.id ?? `field-${base}`;
  const messageId = () => `${id()}-message`;

  return (
    <div class={`grid gap-1.5 ${local.rootClass ?? ""}`}>
      <label for={id()} class={`min-w-0 text-base font-medium text-ink [overflow-wrap:anywhere] ${local.labelClass ?? ""}`}>
        {local.label}
        {local.required && <span class="text-danger" aria-hidden="true"> *</span>}
      </label>
      <input
        {...inputProps}
        id={id()}
        required={local.required}
        aria-invalid={(local.error) ? "true" : undefined}
        aria-describedby={local.error || local.hint ? messageId() : undefined}
        class={`ds-ring-inside ds-inset h-9 w-full min-w-0 rounded-md border pointer-coarse:h-(--aui-control-lg) shadow-card transition-[border-color,background-color,box-shadow] duration-[var(--aui-duration-instant)] ease-[var(--aui-ease)] ${local.error ? "border-danger focus:border-danger" : "border-control-border hover:border-border-strong focus:border-focus"} bg-surface px-3 text-base text-ink placeholder:text-placeholder pointer-coarse:text-lg disabled:cursor-not-allowed disabled:opacity-50 ${local.class ?? ""}`}
      />
      {(local.error || local.hint) && (
        <p id={messageId()} class={`ds-fade-in text-sm [overflow-wrap:anywhere] ${local.error ? "text-danger" : "text-muted"} ${local.messageClass ?? ""}`}>
          {local.error ?? local.hint}
        </p>
      )}
    </div>
  );
}
