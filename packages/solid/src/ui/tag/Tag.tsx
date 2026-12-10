import { createUniqueId, For, Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { X } from "@lucide/solid";

export type TagProps = {
  children: JSX.Element;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  removeLabel?: string;
  onRemove?: () => void;
  class?: string;
  /** Additional class for the remove button. */
  removeClass?: string;
};

const tones = {
  neutral: "bg-subtle text-ink",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

export function Tag(props: TagProps) {
  const local = props;
  const tagProps = omit(props, "children", "tone", "removeLabel", "onRemove", "removeClass", "class");
  return (
    <span
      {...tagProps}
      class={`ds-pop-in inline-flex max-w-full min-w-0 items-center gap-1 rounded-sm px-2 py-0.5 text-sm ring-1 ring-border ring-inset [overflow-wrap:anywhere] ${tones[local.tone ?? "neutral"]} ${local.class ?? ""}`}
    >
      {local.children}
      <Show when={local.onRemove}>
        <button
          type="button"
          aria-label={local.removeLabel ?? "Remove"}
          class={`ds-ring -mr-1 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-sm opacity-70 transition-[opacity,background-color,scale] duration-[var(--aui-duration-instant)] ease-[var(--aui-ease)] pointer-coarse:-mr-2 pointer-coarse:h-11 pointer-coarse:w-11 hover:bg-surface hover:opacity-100 active:scale-90 motion-reduce:active:scale-100 motion-reduce:transition-none ${local.removeClass ?? ""}`}
          onClick={() => local.onRemove?.()}
        >
          <X size={12} aria-hidden="true" />
        </button>
      </Show>
    </span>
  );
}

export type TagInputProps = {
  label: string;
  values: string[];
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
  placeholder?: string;
  hint?: string;
  validate?: (value: string) => string | undefined;
  class?: string;
  /** Additional class for the visible label. */
  labelClass?: string;
  /** Additional class for the bordered field that holds the tags and input. */
  fieldClass?: string;
  /** Additional class for the text input. */
  inputClass?: string;
  /** Additional class for the hint or help text. */
  hintClass?: string;
};

export function TagInput(props: TagInputProps) {
  const id = `tags-${createUniqueId()}`;
  const messageId = `${id}-message`;
  let input: HTMLInputElement | undefined;

  return (
    <div class={`grid gap-1.5 ${props.class ?? ""}`}>
      <label for={id} class={`text-base font-medium text-ink ${props.labelClass ?? ""}`}>{props.label}</label>
      <div class={`ds-inset flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-control-border bg-surface px-2 py-1 shadow-card transition-[border-color,box-shadow] duration-[var(--aui-duration-instant)] focus-within:border-focus hover:border-border-strong ${props.fieldClass ?? ""}`}>
        <For each={props.values}>
          {(value) => <Tag tone="neutral" removeLabel={`Remove ${value}`} onRemove={() => props.onRemove(value)}>{value}</Tag>}
        </For>
        <input
          ref={input}
          id={id}
          type="text"
          value=""
          aria-describedby={props.hint ? messageId : undefined}
          placeholder={props.values.length === 0 ? (props.placeholder ?? "Add a tag") : undefined}
          class={`ds-ring-inside h-6 min-w-24 flex-1 bg-transparent px-1 text-base text-ink placeholder:text-placeholder ${props.inputClass ?? ""}`}
          onKeyDown={(event) => {
            const field = event.currentTarget;
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              const value = field.value.trim();
              if (!value) return;
              const error = props.validate?.(value);
              if (error) {
                field.setCustomValidity(error);
                field.reportValidity();
                return;
              }
              field.setCustomValidity("");
              props.onAdd(value);
              field.value = "";
            } else if (event.key === "Backspace" && field.value === "" && props.values.length > 0) {
              event.preventDefault();
              const last = props.values[props.values.length - 1];
              props.onRemove(last);
              input?.focus();
            }
          }}
          onInput={(event) => event.currentTarget.setCustomValidity("")}
        />
      </div>
      <p id={messageId} class={`text-sm text-muted ${props.hintClass ?? ""}`}>{props.hint ?? "Press Enter or comma to add."}</p>
    </div>
  );
}