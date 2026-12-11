import { Show, createSignal, createUniqueId, omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export type TextAreaProps = JSX.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  hint?: string;
  error?: string;
  /** Extra classes for the wrapper that stacks label, textarea and messages. */
  rootClass?: string;
  /** Extra classes for the visible label. */
  labelClass?: string;
  /** Extra classes for the hint/error message. */
  messageClass?: string;
  /** Extra classes for the character counter. */
  counterClass?: string;
};

export function TextArea(props: TextAreaProps) {
  const local = props;
  const areaProps = omit(props, "label", "hint", "error", "rootClass", "labelClass", "messageClass", "counterClass", "class", "id", "required", "maxlength");
  const base = createUniqueId();
  const id = () => local.id ?? `field-${base}`;
  const messageId = () => `${id()}-message`;
  const [typedLength, setTypedLength] = createSignal<number>();
  const used = () => (typeof areaProps.value === "string" ? areaProps.value.length : typedLength());

  return (
    <div class={`grid gap-1.5 ${local.rootClass ?? ""}`}>
      <label for={id()} class={`min-w-0 text-base font-medium text-ink [overflow-wrap:anywhere] ${local.labelClass ?? ""}`}>
        {local.label}
        {local.required && <span class="text-danger" aria-hidden="true"> *</span>}
      </label>
      <textarea
        {...areaProps}
        id={id()}
        required={local.required}
        maxlength={local.maxlength}
        onInput={(event) => {
          setTypedLength(event.currentTarget.value.length);
          const forward = areaProps.onInput;
          if (!forward) return;
          if (typeof forward === "function") forward(event);
          else forward[0](forward[1], event);
        }}
        aria-invalid={(local.error) ? "true" : undefined}
        aria-describedby={local.error || local.hint ? messageId() : undefined}
        class={`ds-ring-inside ds-inset min-h-20 w-full min-w-0 resize-y rounded-md border shadow-card transition-[border-color,background-color,box-shadow] duration-[var(--aui-duration-instant)] ease-[var(--aui-ease)] ${local.error ? "border-danger focus:border-danger" : "border-control-border hover:border-border-strong focus:border-focus"} bg-surface px-3 py-2 text-base leading-5 text-ink placeholder:text-placeholder pointer-coarse:text-lg disabled:cursor-not-allowed disabled:opacity-50 ${local.class ?? ""}`}
      />
      <div class="flex items-start justify-between gap-3">
        <Show when={local.error || local.hint}>
          <p id={messageId()} class={`ds-fade-in min-w-0 text-sm [overflow-wrap:anywhere] pointer-coarse:text-base ${local.error ? "text-danger" : "text-muted"} ${local.messageClass ?? ""}`}>
            {local.error ?? local.hint}
          </p>
        </Show>
        <Show when={local.maxlength && used() !== undefined}>
          <span class={`ml-auto shrink-0 text-sm text-muted ${local.counterClass ?? ""}`}>
            {used()}/{local.maxlength}
          </span>
        </Show>
      </div>
    </div>
  );
}
