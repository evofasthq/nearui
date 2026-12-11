import { createMemo, createSignal, createUniqueId, For, onSettled, Show } from "solid-js";

export type ChartKind = "line" | "bar";

export type ChartTone = "info" | "success" | "warning" | "danger" | "purple" | "teal";

export type ChartSeries = {
  label: string;
  /** One value per label. Missing or non-finite values are left out. */
  values: number[];
  tone?: ChartTone;
};

export type ChartProps = {
  kind: ChartKind;
  title: string;
  description?: string;
  labels: string[];
  series: ChartSeries[];
  /** Visible label under the category axis. */
  xLabel?: string;
  /** Visible label beside the value axis. */
  yLabel?: string;
  formatValue?: (value: number) => string;
  /** Plot height in pixels. Defaults to 200. */
  height?: number;
  class?: string;
  /** Additional class for the title and description block. */
  captionClass?: string;
  /** Additional class for the chart title. */
  titleClass?: string;
  /** Additional class for the chart description. */
  descriptionClass?: string;
  /** Additional class for the measured plot container. */
  plotClass?: string;
  /** Additional class for the svg element. */
  svgClass?: string;
  /** Additional class for the axis group holding gridlines, ticks and labels. */
  axisClass?: string;
  /** Additional class for the legend list. */
  legendClass?: string;
  /** Additional class for each legend entry. */
  legendItemClass?: string;
  /** Additional class for each legend color swatch. */
  swatchClass?: string;
  /** Additional class for the "no data" message. */
  emptyClass?: string;
};

const toneColors: Record<ChartTone, string> = {
  info: "var(--aui-info)",
  success: "var(--aui-success)",
  warning: "var(--aui-warning)",
  danger: "var(--aui-danger)",
  purple: "var(--aui-purple)",
  teal: "var(--aui-teal)",
};

const toneRotation: ChartTone[] = ["info", "success", "warning", "purple", "teal", "danger"];

const layout = { top: 12, right: 16, bottom: 34 };

/**
 * An SVG line or bar chart with visible axes, a text legend and a
 * visually-hidden table of the same values. The caller supplies all data and
 * the chart never animates on its own.
 */
export function Chart(props: ChartProps) {
  const titleId = createUniqueId();
  const descId = createUniqueId();
  let container: HTMLDivElement | undefined;
  const [width, setWidth] = createSignal(480);
  const [hovered, setHovered] = createSignal<string>();
  const [pointer, setPointer] = createSignal({ x: 0, y: 0 });
  const [activeIndex, setActiveIndex] = createSignal<number>();
  const movePointer = (event: PointerEvent) => {
    const rect = container!.getBoundingClientRect();
    setPointer({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  };

  onSettled(() => {
    if (!container) return;
    const measure = () => setWidth(Math.max(240, Math.round(container!.getBoundingClientRect().width)));
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  });

  const height = () => Math.max(120, props.height ?? 200);
  const innerWidth = () => Math.max(80, width() - left() - layout.right);
  const innerHeight = () => Math.max(60, height() - layout.top - layout.bottom);
  const count = () => props.labels.length;
  const colorFor = (series: ChartSeries, index: number) => toneColors[series.tone ?? toneRotation[index % toneRotation.length]];

  const format = (value: number) => {
    const custom = props.formatValue?.(value);
    if (custom !== undefined) return custom;
    return Math.abs(value) >= 1000 ? value.toLocaleString() : String(Math.round(value * 10) / 10);
  };

  // Reserve the gutter the widest tick label needs, capped so the plot keeps
  // most of a phone's width. A y-axis caption needs a few px more at the edge.
  const left = () => {
    const longest = ticks().reduce((max, tick) => Math.max(max, format(tick).length), 3);
    return Math.min(Math.max(longest * 6.6 + 12, props.yLabel ? 46 : 34), width() * 0.4);
  };

  const bounds = createMemo(() => {
    let min = 0;
    let max = 0;
    for (const series of props.series) {
      const limit = Math.min(series.values.length, count());
      for (let index = 0; index < limit; index += 1) {
        const value = series.values[index];
        if (!Number.isFinite(value)) continue;
        if (value < min) min = value;
        if (value > max) max = value;
      }
    }
    return max === min ? { min, max: min + 1 } : { min, max };
  });

  const ticks = createMemo(() =>
    Array.from({ length: 5 }, (_, index) => bounds().min + ((bounds().max - bounds().min) * index) / 4),
  );

  const xAt = (index: number) => left() + (innerWidth() / Math.max(1, count())) * (index + 0.5);
  const yAt = (value: number) =>
    layout.top + innerHeight() * (1 - (value - bounds().min) / (bounds().max - bounds().min));

  const band = () => innerWidth() / Math.max(1, count());
  const groupWidth = () => band() * 0.72;
  const barWidth = () => groupWidth() / Math.max(1, props.series.length);
  const barX = (index: number, seriesIndex: number) =>
    left() + index * band() + (band() - groupWidth()) / 2 + seriesIndex * barWidth();

  // Show fewer category labels as the plot narrows so they never collide.
  const labelStep = () => Math.max(1, Math.ceil(count() / Math.max(2, Math.floor(innerWidth() / 64))));

  const pointText = (index: number) => {
    const label = props.labels[index] ?? "";
    const values = props.series
      .map((series) => ({ label: series.label, value: series.values[index] }))
      .filter((entry) => Number.isFinite(entry.value))
      .map((entry) => `${entry.label}: ${format(entry.value)}`);
    return values.length > 0 ? `${label}: ${values.join("; ")}` : `${label}: no data`;
  };

  const showPoint = (index: number) => {
    const last = count() - 1;
    if (last < 0) return;
    const next = Math.max(0, Math.min(last, index));
    const first = props.series.find((series) => Number.isFinite(series.values[next]));
    setActiveIndex(next);
    setPointer({
      x: xAt(next),
      y: first ? yAt(first.values[next]) : layout.top + innerHeight() / 2,
    });
    setHovered(pointText(next));
  };

  const linePoints = (series: ChartSeries) =>
    series.values
      .map((value, index) =>
        index < count() && Number.isFinite(value) ? `${xAt(index)},${yAt(value)}` : null,
      )
      .filter((point): point is string => point !== null)
      .join(" ");

  return (
    <figure class={`min-w-0 ${props.class ?? ""}`}>
      <figcaption class={`mb-2 min-w-0 ${props.captionClass ?? ""}`}>
        <p class={`text-base font-medium text-ink [overflow-wrap:anywhere] ${props.titleClass ?? ""}`}>{props.title}</p>
        <Show when={props.description}>
          <p class={`text-sm text-muted [overflow-wrap:anywhere] ${props.descriptionClass ?? ""}`}>{props.description}</p>
        </Show>
      </figcaption>
      <Show
        when={count() > 0}
        fallback={
          <p class={`rounded-lg border border-border bg-surface px-4 py-8 text-center text-sm text-muted ${props.emptyClass ?? ""}`}>
            No data to chart.
          </p>
        }
      >
        <div ref={container} class={`relative w-full min-w-0 ${props.plotClass ?? ""}`}>
          <svg
            class={props.svgClass}
            width="100%"
            height={height()}
            viewBox={`0 0 ${width()} ${height()}`}
            role="group"
            aria-roledescription="chart"
            aria-labelledby={titleId}
            aria-describedby={descId}
            tabindex={0}
            onFocus={() => {
              if (activeIndex() === undefined) showPoint(0);
            }}
            onBlur={() => {
              setActiveIndex(undefined);
              setHovered(undefined);
            }}
            onKeyDown={(event) => {
              const last = count() - 1;
              if (last < 0) return;
              if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                event.preventDefault();
                showPoint((activeIndex() ?? -1) + 1);
              } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                event.preventDefault();
                showPoint((activeIndex() ?? 0) - 1);
              } else if (event.key === "Home") {
                event.preventDefault();
                showPoint(0);
              } else if (event.key === "End") {
                event.preventDefault();
                showPoint(last);
              } else if (event.key === "Escape") {
                event.preventDefault();
                setActiveIndex(undefined);
                setHovered(undefined);
              }
            }}
          >
            <title id={titleId}>{props.title}</title>
            <desc id={descId}>
              {props.description ??
                `${props.kind === "line" ? "Line" : "Bar"} chart with ${count()} categories and ${props.series.length} series.`}
            </desc>
            <g class={`text-xs ${props.axisClass ?? ""}`}>
              <For each={ticks()}>
                {(tick) => (
                  <g>
                    <line
                      x1={left()}
                      x2={width() - layout.right}
                      y1={yAt(tick)}
                      y2={yAt(tick)}
                      stroke="var(--aui-border)"
                      stroke-width={1}
                    />
                    <text x={left() - 8} y={yAt(tick) + 3} text-anchor="end" class="fill-muted">
                      {format(tick)}
                    </text>
                  </g>
                )}
              </For>

              <Show when={props.kind === "bar"}>
                <For each={props.series}>
                  {(series, seriesIndex) => (
                    <For each={props.labels}>
                      {(_, index) => (
                        <Show when={Number.isFinite(series.values[index()])}>
                          <rect
                            class="cursor-pointer"
                            x={barX(index(), seriesIndex())}
                            y={Math.min(yAt(series.values[index()]), yAt(0))}
                            width={Math.max(1, barWidth() - 1.5)}
                            height={Math.max(0, Math.abs(yAt(series.values[index()]) - yAt(0)))}
                            rx={2}
                            fill={colorFor(series, seriesIndex())}
                            onPointerMove={movePointer}
                            onPointerEnter={(event) => { movePointer(event); setHovered(`${props.labels[index()]} · ${series.label}: ${format(series.values[index()])}`); }}
                            onPointerLeave={() => setHovered(undefined)}
                          >
                            <title>{`${props.labels[index()]} · ${series.label}: ${format(series.values[index()])}`}</title>
                          </rect>
                        </Show>
                      )}
                    </For>
                  )}
                </For>
              </Show>

              <Show when={props.kind === "line"}>
                <For each={props.series}>
                  {(series, seriesIndex) => (
                    <>
                      <polyline
                        class="cursor-pointer"
                        points={linePoints(series)}
                        fill="none"
                        stroke={colorFor(series, seriesIndex())}
                        stroke-width={2}
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      <For each={series.values}>
                        {(value, index) => (
                          <Show when={Number.isFinite(value) && index() < count()}>
                            <g onPointerEnter={(event) => { movePointer(event); setHovered(`${props.labels[index()]} · ${series.label}: ${format(value)}`); }} onPointerMove={movePointer} onPointerLeave={() => setHovered(undefined)}>
                              <circle cx={xAt(index())} cy={yAt(value)} r={2.5} fill={colorFor(series, seriesIndex())} />
                              <circle class="cursor-pointer" cx={xAt(index())} cy={yAt(value)} r={10} fill="transparent" />
                            </g>
                          </Show>
                        )}
                      </For>
                    </>
                  )}
                </For>
              </Show>

              <For each={props.labels}>
                {(label, index) => (
                  <Show when={index() % labelStep() === 0}>
                    <text
                      x={xAt(index())}
                      y={layout.top + innerHeight() + 16}
                      text-anchor="middle"
                      class="fill-muted"
                    >
                      {label}
                    </text>
                  </Show>
                )}
              </For>

              <Show when={props.yLabel}>
                <text
                  x={12}
                  y={layout.top + innerHeight() / 2}
                  transform={`rotate(-90 12 ${layout.top + innerHeight() / 2})`}
                  text-anchor="middle"
                  class="fill-muted"
                >
                  {props.yLabel}
                </text>
              </Show>
              <Show when={props.xLabel}>
                <text
                  x={left() + innerWidth() / 2}
                  y={height() - 4}
                  text-anchor="middle"
                  class="fill-muted"
                >
                  {props.xLabel}
                </text>
              </Show>
            </g>
          </svg>
          <span class="sr-only" role="status" aria-live="polite">
            {activeIndex() === undefined ? "" : pointText(activeIndex()!)}
          </span>
          <Show when={hovered()}>
            <div
              class="pointer-events-none absolute z-10 w-max max-w-48 rounded-sm border border-border bg-surface px-2 py-1 text-sm text-ink shadow-popover [overflow-wrap:anywhere]"
              style={{
                left: `${Math.min(Math.max(pointer().x, 96), Math.max(96, width() - 96))}px`,
                top: `${pointer().y}px`,
                transform: `translate(-50%, ${pointer().y < 56 ? "12px" : "calc(-100% - 12px)"})`,
              }}
              aria-hidden="true"
            >
              {hovered()}
            </div>
          </Show>
        </div>

        <ul class={`mt-2 flex flex-wrap gap-x-4 gap-y-1 ${props.legendClass ?? ""}`} aria-label="Legend">
          <For each={props.series}>
            {(series, index) => (
              <li class={`inline-flex min-w-0 items-center gap-1.5 text-sm text-muted ${props.legendItemClass ?? ""}`}>
                <span
                  class={`h-2 w-2 shrink-0 rounded-sm ${props.swatchClass ?? ""}`}
                  style={{ background: colorFor(series, index()) }}
                  aria-hidden="true"
                />
                <span class="[overflow-wrap:anywhere]">{series.label}</span>
              </li>
            )}
          </For>
        </ul>

        <table class="sr-only">
          <caption>{props.title} data</caption>
          <thead>
            <tr>
              <th scope="col">Label</th>
              <For each={props.series}>{(series) => <th scope="col">{series.label}</th>}</For>
            </tr>
          </thead>
          <tbody>
            <For each={props.labels}>
              {(label, index) => (
                <tr>
                  <th scope="row">{label}</th>
                  <For each={props.series}>
                    {(series) => (
                      <td>
                        {Number.isFinite(series.values[index()]) ? format(series.values[index()]) : "—"}
                      </td>
                    )}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </Show>
    </figure>
  );
}
