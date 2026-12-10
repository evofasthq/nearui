import "./spinner.css";

export type SpinnerProps = {
  label?: string;
  size?: "sm" | "lg";
  class?: string;
  /** Additional class for the rotating indicator. */
  indicatorClass?: string;
  /** Additional class for the visible label. */
  labelClass?: string;
};

export function Spinner(props: SpinnerProps) {
  return (
    <span role={props.label ? "status" : undefined} class={`inline-flex items-center gap-2 text-muted ${props.class ?? ""}`}>
      <span class={`ds-spinner ${props.size === "lg" ? "ds-spinner-lg" : ""} ${props.indicatorClass ?? ""}`} aria-hidden="true" />
      {props.label && <span class={`text-sm ${props.labelClass ?? ""}`}>{props.label}</span>}
    </span>
  );
}