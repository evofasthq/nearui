import { splitProps, type JSX } from "solid-js";
import "./select.css";

export type SelectProps = JSX.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function Select(props: SelectProps) {
  const [local, selectProps] = splitProps(props, ["label", "hint", "error", "class", "id", "required"]);
  const id = local.id ?? `field-${local.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const messageId = `${id}-message`;

  return (
    <div class="grid gap-1.5">
      <label for={id} class="text-base font-medium text-ink">
        {local.label}
        {local.required && <span class="text-danger"> *</span>}
      </label>
      <select
        {...selectProps}
        id={id}
        required={local.required}
        aria-invalid={local.error ? "true" : undefined}
        aria-describedby={local.error || local.hint ? messageId : undefined}
        class={`ds-select ds-ring-inside h-9 w-full appearance-none rounded-md border ${local.error ? "border-danger" : "border-control-border"} bg-surface pl-3 pr-8 text-base text-ink disabled:cursor-not-allowed disabled:opacity-50 ${local.class ?? ""}`}
      />
      {(local.error || local.hint) && (
        <p id={messageId} class={`text-sm ${local.error ? "text-danger" : "text-muted"}`}>
          {local.error ?? local.hint}
        </p>
      )}
    </div>
  );
}
