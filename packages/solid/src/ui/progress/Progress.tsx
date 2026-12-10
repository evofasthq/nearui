export type ProgressProps = {
  value: number;
  max?: number;
  label: string;
  hint?: string;
  class?: string;
  /** Additional class for the label and percentage row. */
  headerClass?: string;
  /** Additional class for the label. */
  labelClass?: string;
  /** Additional class for the percentage. */
  valueClass?: string;
  /** Additional class for the track. */
  trackClass?: string;
  /** Additional class for the filled bar. */
  indicatorClass?: string;
  /** Additional class for the hint. */
  hintClass?: string;
};

export function Progress(props: ProgressProps) {
  const max = () => props.max ?? 100;
  const percent = () => Math.min(100, Math.max(0, (props.value / max()) * 100));
  const current = () => Math.min(max(), Math.max(0, props.value));

  return (
    <div class={`grid gap-1.5 ${props.class ?? ""}`}>
      <div class={`flex items-baseline justify-between gap-3 ${props.headerClass ?? ""}`}>
        <span class={`min-w-0 text-base font-medium text-ink [overflow-wrap:anywhere] ${props.labelClass ?? ""}`}>{props.label}</span>
        <span class={`shrink-0 text-sm text-muted ${props.valueClass ?? ""}`}>{Math.round(percent())}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={props.label}
        aria-valuemin={0}
        aria-valuemax={max()}
        aria-valuenow={Math.round(current())}
        class={`h-1.5 overflow-hidden rounded-full bg-subtle ${props.trackClass ?? ""}`}
      >
        <div
          class={`h-full rounded-full bg-primary transition-[width] duration-[var(--aui-duration-standard)] motion-reduce:transition-none ${props.indicatorClass ?? ""}`}
          style={{ width: `${percent()}%` }}
        />
      </div>
      {props.hint && <p class={`text-sm text-muted [overflow-wrap:anywhere] ${props.hintClass ?? ""}`}>{props.hint}</p>}
    </div>
  );
}