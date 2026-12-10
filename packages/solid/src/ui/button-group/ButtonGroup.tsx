import type { JSX } from "@solidjs/web";

export type ButtonGroupProps = {
  children: JSX.Element;
  /** Accessible name for the group. */
  label?: string;
  class?: string;
};

/**
 * Joins direct button children into one hairline-separated row. Buttons keep
 * their own native tab stops and wrap as a unit on narrow screens.
 */
export function ButtonGroup(props: ButtonGroupProps) {
  return (
    <div
      role={props.label ? "group" : undefined}
      aria-label={props.label}
      class={`inline-flex max-w-full flex-wrap [&>*]:relative [&>*]:min-w-0 [&>*]:max-w-full [&>*]:pointer-coarse:min-h-11 [&>*]:whitespace-normal! [&>*]:rounded-none! [&>*:first-child]:rounded-l-md! [&>*:last-child]:rounded-r-md! [&>*+*]:-ml-px [&>*:focus-visible]:z-10 [&>*:hover]:z-10 ${props.class ?? ""}`}
    >
      {props.children}
    </div>
  );
}
