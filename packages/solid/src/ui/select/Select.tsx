import { createUniqueId, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ChevronDown } from "@lucide/solid";

export type SelectProps = JSX.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  hint?: string;
  error?: string;
  /** Extra classes for the wrapper that stacks label, control and message. */
  rootClass?: string;
  /** Extra classes for the visible label. */
  labelClass?: string;
  /** Extra classes for the hint/error message. */
  messageClass?: string;
  /** Extra classes for the dropdown chevron. */
  iconClass?: string;
};

export function Select(props: SelectProps) {
  const local = props;
  const selectProps = omit(props, "label", "hint", "error", "rootClass", "labelClass", "messageClass", "iconClass", "class", "id", "required");
  const base = createUniqueId();
  const id = () => local.id ?? `field-${base}`;
  const messageId = () => `${id()}-message`;

  return (
    <div class={`grid gap-1.5 ${local.rootClass ?? ""}`}>
      <label for={id()} class={`min-w-0 text-base font-medium text-ink [overflow-wrap:anywhere] ${local.labelClass ?? ""}`}>
        {local.label}
        {local.required && <span class="text-danger" aria-hidden="true"> *</span>}
      </label>
      <div class="group relative">
        <select
          {...selectProps}
          id={id()}
          required={local.required}
          aria-invalid={(local.error) ? "true" : undefined}
          aria-describedby={local.error || local.hint ? messageId() : undefined}
          class={`ds-ring-inside ds-inset h-9 w-full cursor-pointer appearance-none peer pointer-coarse:h-(--aui-control-lg) rounded-md border shadow-card transition-[border-color,background-color,box-shadow] duration-[var(--aui-duration-instant)] ease-[var(--aui-ease)] ${local.error ? "border-danger focus:border-danger" : "border-control-border hover:border-border-strong focus:border-focus"} bg-surface pl-3 pr-8 text-base text-ink pointer-coarse:text-lg disabled:cursor-not-allowed disabled:opacity-50 ${local.class ?? ""}`}
        />
        <ChevronDown
          size={12}
          stroke-width={3}
          aria-hidden="true"
          class={`pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted transition-colors duration-[var(--aui-duration-instant)] group-hover:text-ink group-focus-within:text-ink peer-disabled:opacity-50 ${local.iconClass ?? ""}`}
        />
      </div>
      {(local.error || local.hint) && (
        <p id={messageId()} class={`ds-fade-in text-sm [overflow-wrap:anywhere] ${local.error ? "text-danger" : "text-muted"} ${local.messageClass ?? ""}`}>
          {local.error ?? local.hint}
        </p>
      )}
    </div>
  );
}
