import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export type InputGroupProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "class"> & {
  /** Content rendered before the input, such as a scheme or an icon. */
  start?: JSX.Element;
  /** Content rendered after the input, such as a unit or a button. */
  end?: JSX.Element;
  /** Extra classes for the native input element. */
  inputClass?: string;
  /** Extra classes for the leading addon. */
  startClass?: string;
  /** Extra classes for the trailing addon. */
  endClass?: string;
  class?: string;
};

export function InputGroup(props: InputGroupProps) {
  const local = props;
  const inputProps = omit(props, "start", "end", "class", "inputClass", "startClass", "endClass");

  return (
    <div
      class={`ds-inset flex h-9 min-w-0 items-stretch overflow-hidden rounded-md border border-control-border bg-surface shadow-card transition-[border-color,box-shadow] duration-[var(--aui-duration-instant)] ease-[var(--aui-ease)] focus-within:border-focus hover:border-border-strong has-[:disabled]:opacity-50 ${local.class ?? ""}`}
    >
      <Show when={local.start}>
        <span class={`flex shrink-0 items-center gap-1.5 whitespace-nowrap border-r border-border bg-subtle px-2.5 text-sm text-muted ${local.startClass ?? ""}`}>
          {local.start}
        </span>
      </Show>
      <input
        {...inputProps}
        class={`ds-ring-inside h-full min-w-0 flex-1 rounded-none bg-transparent px-3 text-base text-ink placeholder:text-placeholder disabled:cursor-not-allowed ${local.inputClass ?? ""}`}
      />
      <Show when={local.end}>
        <span class={`flex shrink-0 items-center gap-1.5 whitespace-nowrap border-l border-border bg-subtle px-2.5 text-sm text-muted ${local.endClass ?? ""}`}>
          {local.end}
        </span>
      </Show>
    </div>
  );
}
