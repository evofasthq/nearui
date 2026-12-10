export type SeparatorProps = {
  label?: string;
  vertical?: boolean;
  class?: string;
  /** Additional class for the lines either side of a labelled separator. */
  lineClass?: string;
  /** Additional class for the label text. */
  labelClass?: string;
};

export function Separator(props: SeparatorProps) {
  if (props.vertical) {
    return <span role="separator" aria-orientation="vertical" class={`mx-1 inline-block h-5 w-px bg-border ${props.class ?? ""}`} />;
  }
  if (!props.label) return <hr class={`border-0 border-t border-border ${props.class ?? ""}`} />;
  return (
    <div class={`flex min-w-0 items-center gap-3 text-sm text-muted [overflow-wrap:anywhere] ${props.class ?? ""}`} role="separator">
      <span class={`h-px flex-1 bg-border ${props.lineClass ?? ""}`} />
      <span class={`min-w-0 text-center ${props.labelClass ?? ""}`}>{props.label}</span>
      <span class={`h-px flex-1 bg-border ${props.lineClass ?? ""}`} />
    </div>
  );
}