import type { JSX } from "@solidjs/web";

export type EmptyStateProps = {
  title: string;
  description: string;
  action?: JSX.Element;
  icon?: JSX.Element;
  framed?: boolean;
  class?: string;
  /** Additional class for the icon tile. */
  iconClass?: string;
  /** Additional class for the title. */
  titleClass?: string;
  /** Additional class for the description. */
  descriptionClass?: string;
  /** Additional class for the action row. */
  actionClass?: string;
};

export function EmptyState(props: EmptyStateProps) {
  return (
    <div
      class={`ds-fade-in flex flex-col items-center gap-2 px-4 py-8 text-center ${props.framed ? "rounded-lg border border-border bg-surface shadow-card" : ""} ${props.class ?? ""}`}
    >
      {props.icon && (
        <span class={`mb-1 flex h-9 w-9 items-center justify-center rounded-md bg-subtle text-muted ${props.iconClass ?? ""}`} aria-hidden="true">
          {props.icon}
        </span>
      )}
      <p class={`text-base font-medium text-ink [overflow-wrap:anywhere] ${props.titleClass ?? ""}`}>{props.title}</p>
      <p class={`max-w-sm text-sm text-muted [overflow-wrap:anywhere] ${props.descriptionClass ?? ""}`}>{props.description}</p>
      {props.action && <div class={`mt-1.5 flex max-w-full flex-wrap justify-center gap-2 ${props.actionClass ?? ""}`}>{props.action}</div>}
    </div>
  );
}