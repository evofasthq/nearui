import { createEffect, createSignal, onCleanup, Show, Switch, Match } from "solid-js";
import { Check, CircleAlert, Copy } from "@lucide/solid";
import { copyText } from "./clipboard";
import "./copy-button.css";

export type CopyButtonProps = {
  /** Text written to the clipboard. Changing it resets any success/error state. */
  value: string;
  /** Visible label in the idle state. Defaults to "Copy". */
  label?: string;
  copiedLabel?: string;
  errorLabel?: string;
  /** Accessible name; use when the visible label lacks context (e.g. "Copy code"). */
  ariaLabel?: string;
  iconOnly?: boolean;
  /** How long the copied/error state stays visible, in ms. Defaults to 1600. */
  timeout?: number;
  disabled?: boolean;
  class?: string;
  /** Called only after a successful copy, with the copied value. */
  onCopy?: (value: string) => void;
};

type CopyState = "idle" | "copied" | "error";

const RESET_MS = 1600;

export function CopyButton(props: CopyButtonProps) {
  const [state, setState] = createSignal<CopyState>("idle");
  let timer: number | undefined;

  const clearTimer = () => {
    if (timer === undefined) return;
    window.clearTimeout(timer);
    timer = undefined;
  };

  const label = () => {
    if (state() === "copied") return props.copiedLabel ?? "Copied";
    if (state() === "error") return props.errorLabel ?? "Copy failed";
    return props.label ?? "Copy";
  };

  const announcement = () => {
    if (state() === "copied") return "Copied to clipboard";
    if (state() === "error") return "Copy failed";
    return "";
  };

  const handleCopy = async () => {
    const value = props.value;
    const copied = await copyText(value);
    setState(copied ? "copied" : "error");
    clearTimer();
    timer = window.setTimeout(() => {
      setState("idle");
      timer = undefined;
    }, props.timeout ?? RESET_MS);
    if (copied) props.onCopy?.(value);
  };

  createEffect(
    () => props.value,
    () => {
      clearTimer();
      setState("idle");
    },
    { defer: true },
  );

  onCleanup(clearTimer);

  return (
    <>
      <button
        type="button"
        class={`ds-copy-button ${props.class ?? ""}`}
        data-state={state()}
        data-icon-only={props.iconOnly ? "true" : undefined}
        disabled={props.disabled}
        aria-label={props.iconOnly ? (props.ariaLabel ?? label()) : props.ariaLabel}
        onClick={handleCopy}
      >
        <span class="ds-copy-button__icon" aria-hidden="true">
          <Switch fallback={<Copy size={13} stroke-width={1.9} />}>
            <Match when={state() === "copied"}>
              <Check size={13} stroke-width={2} />
            </Match>
            <Match when={state() === "error"}>
              <CircleAlert size={13} stroke-width={2} />
            </Match>
          </Switch>
        </span>
        <Show when={!props.iconOnly}>
          <span class="ds-copy-button__label">{label()}</span>
        </Show>
      </button>
      <span class="ds-copy-button__status" role="status" aria-live="polite">
        {announcement()}
      </span>
    </>
  );
}
