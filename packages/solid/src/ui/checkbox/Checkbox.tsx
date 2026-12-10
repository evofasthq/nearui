import { createEffect, createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./checkbox.css";

export type CheckboxProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> & {
  /** Shown next to the box; clicking it toggles. */
  label?: JSX.Element;
  /** A quiet second line under the label, linked with aria-describedby. */
  description?: JSX.Element;
  /** "Some of them" – a dash instead of the check, e.g. for Select all. */
  indeterminate?: boolean;
  /** Marks it invalid (red edge, aria-invalid) and shows the message under it. */
  error?: JSX.Element;
  /** plain: the box and its text. card: a bordered row that is clickable as a whole; checked, it washes. */
  variant?: "plain" | "card";
  /** Extra classes for the visual box. */
  indicatorClass?: string;
  /** Extra classes for the label text. */
  labelClass?: string;
  /** Extra classes for the description text. */
  descriptionClass?: string;
  /** Extra classes for the error message. */
  errorClass?: string;
};

export function Checkbox(props: CheckboxProps) {
  const local = props;
  const uid = createUniqueId();
  const inputId = () => local.id ?? `${uid}-input`;
  const descId = `${uid}-desc`;
  const errorId = `${uid}-error`;
  const showsError = () => local.error != null && local.error !== "" && local.error !== false;
  let inputEl: HTMLInputElement | undefined;

  // Indeterminate is a property, not an attribute.
  createEffect(
    () => local.indeterminate,
    (value) => {
      if (inputEl) inputEl.indeterminate = Boolean(value);
    },
  );

  const shownDescription = () => local.description != null && local.description !== false;
  const describedBy = () =>
    [local["aria-describedby"], shownDescription() ? descId : null, showsError() ? errorId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const inputProps = omit(
    props,
    "label",
    "description",
    "indeterminate",
    "error",
    "variant",
    "indicatorClass",
    "labelClass",
    "descriptionClass",
    "errorClass",
    "class",
    "disabled",
    "id",
    "aria-describedby",
    "ref",
  );

  // A ref callback runs as an effect callback: it must not read props
  // (a parent expression prop may lazily create a memo on read, which throws
  // PRIMITIVE_IN_EFFECT_CALLBACK). The indeterminate effect above applies the
  // current value once the element exists.
  const forwardRef = (el: HTMLInputElement) => {
    inputEl = el;
    const forwarded = local.ref;
    if (typeof forwarded === "function") forwarded(el);
  };

  return (
    <div
      class={`ds-chk ${local.class ?? ""}`}
      data-variant={local.variant === "card" ? "card" : "plain"}
      data-invalid={showsError() ? true : undefined}
      data-disabled={local.disabled || undefined}
    >
      <label class="ds-chk__row" for={inputId()}>
        <span class="ds-chk__control">
          <input
            {...inputProps}
            ref={forwardRef}
            id={inputId()}
            type="checkbox"
            class="ds-chk__input"
            disabled={local.disabled}
            aria-invalid={showsError() ? "true" : undefined}
            aria-describedby={describedBy()}
            data-indeterminate={local.indeterminate || undefined}
          />
          <span class={`ds-chk__box ${local.indicatorClass ?? ""}`} aria-hidden="true">
            <svg class="ds-chk__mark" viewBox="0 0 16 16" width="16" height="16">
              <path class="ds-chk__tick" d="M4 8.5 6.75 11.25 12 5" pathLength={1} />
              <path class="ds-chk__dash" d="M4.5 8h7" pathLength={1} />
            </svg>
          </span>
        </span>
        <Show when={local.label != null || shownDescription()}>
          <span class="ds-chk__text">
            <Show when={local.label != null}>
              <span class={`ds-chk__label ${local.labelClass ?? ""}`}>{local.label}</span>
            </Show>
            <Show when={shownDescription()}>
              <span class={`ds-chk__desc ${local.descriptionClass ?? ""}`} id={descId}>
                {local.description}
              </span>
            </Show>
          </span>
        </Show>
      </label>
      <Show when={showsError()}>
        <p class={`ds-chk__error ${local.errorClass ?? ""}`} id={errorId} aria-live="polite">
          {local.error}
        </p>
      </Show>
    </div>
  );
}
