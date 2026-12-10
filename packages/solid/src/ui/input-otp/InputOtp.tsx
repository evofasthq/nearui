import { createEffect, createMemo, createSignal, createUniqueId, For } from "solid-js";

export type InputOtpProps = {
  /** Number of single-character inputs. Defaults to 6. */
  length?: number;
  /** Controlled code. Omit to let the component own the value. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Called once when every slot is filled. */
  onComplete?: (value: string) => void;
  /** Accessible name for the group and the basis of each input's name. */
  label?: string;
  id?: string;
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  class?: string;
  /** Extra classes added to every character input. */
  slotClass?: string;
};

const sanitize = (text: string) => text.replace(/[^0-9a-zA-Z]/g, "");

const toChars = (raw: string, length: number) =>
  Array.from({ length }, (_, index) => raw[index] ?? "");

export function InputOtp(props: InputOtpProps) {
  const count = () => Math.max(1, Math.floor(props.length ?? 6));
  const base = `otp-${createUniqueId()}`;
  const groupId = props.id ?? base;

  const [internal, setInternal] = createSignal<string[]>(
    toChars(props.defaultValue ?? "", Math.max(1, Math.floor(props.length ?? 6))),
  );

  const chars = createMemo(() => {
    const length = count();
    const source = props.value !== undefined ? toChars(props.value, length) : internal();
    return Array.from({ length }, (_, index) => source[index] ?? "");
  });

  const inputs: HTMLInputElement[] = [];

  const setChars = (next: string[]) => {
    const length = count();
    if (props.value === undefined) setInternal(next.slice(0, length));
    props.onChange?.(next.slice(0, length).join(""));
  };

  const focusAt = (index: number) => {
    const bounded = Math.max(0, Math.min(index, count() - 1));
    queueMicrotask(() => {
      const input = inputs[bounded];
      input?.focus();
      input?.select();
    });
  };

  let lastComplete = "";
  createEffect(
    () => chars(),
    (current) => {
    const code = current.join("");
    const full = current.every((char) => char.length > 0);
    if (full && code !== lastComplete) {
      lastComplete = code;
      props.onComplete?.(code);
    } else if (!full) {
      lastComplete = "";
    }
    },
  );

  const fillFrom = (start: number, text: string) => {
    const clean = sanitize(text);
    if (!clean) return;

    const next = chars().slice();
    let cursor = start;
    for (const char of clean) {
      if (cursor >= count()) break;
      next[cursor] = char;
      cursor += 1;
    }
    setChars(next);
    focusAt(cursor);
  };

  const handleInput = (index: number, raw: string) => {
    if (raw.length > 1) {
      fillFrom(index, raw);
      return;
    }

    const next = chars().slice();
    next[index] = sanitize(raw).slice(-1);
    setChars(next);
    if (next[index]) focusAt(index + 1);
  };

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      const next = chars().slice();
      if (next[index]) {
        next[index] = "";
        setChars(next);
      } else if (index > 0) {
        next[index - 1] = "";
        setChars(next);
        focusAt(index - 1);
      }
      return;
    }

    if (event.key === "Delete") {
      event.preventDefault();
      const next = chars().slice();
      next[index] = "";
      setChars(next);
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusAt(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusAt(index + 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusAt(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusAt(count() - 1);
    }
  };

  return (
    <div
      id={`${groupId}-group`}
      role="group"
      aria-label={props.label ?? "One-time code"}
      class={`flex max-w-full flex-wrap items-center gap-1.5 ${props.class ?? ""}`}
    >
      <For each={Array.from({ length: count() }, (_, index) => index)}>
        {(index) => (
          <input
            ref={(element) => (inputs[index] = element)}
            id={`${groupId}-${index + 1}`}
            name={props.name ? `${props.name}-${index + 1}` : undefined}
            type="text"
            maxlength={1}
            autocomplete={index === 0 ? "one-time-code" : "off"}
            value={chars()[index] ?? ""}
            disabled={props.disabled}
            aria-invalid={(props.invalid) ? "true" : undefined}
            aria-label={`${props.label ?? "One-time code"}, character ${index + 1} of ${count()}`}
            class={`ds-ring ds-inset h-9 w-9 shrink-0 rounded-md border bg-surface text-center text-md text-ink pointer-coarse:size-(--aui-control-lg) pointer-coarse:text-lg shadow-card transition-[border-color,background-color,box-shadow] duration-[var(--aui-duration-instant)] ease-[var(--aui-ease)] placeholder:text-placeholder disabled:cursor-not-allowed disabled:opacity-50 ${props.invalid ? "border-danger" : "border-control-border hover:border-border-strong focus:border-focus"} ${props.slotClass ?? ""}`}
            onInput={(event) => handleInput(index, event.currentTarget.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onPaste={(event) => {
              event.preventDefault();
              fillFrom(index, event.clipboardData?.getData("text") ?? "");
            }}
            onFocus={(event) => event.currentTarget.select()}
          />
        )}
      </For>
    </div>
  );
}
