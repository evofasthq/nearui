export type SeparatorProps = { label?: string; vertical?: boolean; class?: string };

export function Separator(props: SeparatorProps) {
  if (props.vertical) {
    return <span role="separator" aria-orientation="vertical" class={`mx-1 inline-block h-5 w-px bg-border ${props.class ?? ""}`} />;
  }
  if (!props.label) return <hr class={`border-0 border-t border-border ${props.class ?? ""}`} />;
  return (
    <div class={`flex items-center gap-3 text-sm text-muted ${props.class ?? ""}`} role="separator">
      <span class="h-px flex-1 bg-border" />
      <span>{props.label}</span>
      <span class="h-px flex-1 bg-border" />
    </div>
  );
}
