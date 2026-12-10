import { createSignal, createUniqueId, onCleanup, onSettled, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export type ResizableProps = {
  start: JSX.Element;
  end: JSX.Element;
  /** Accessible name of the resize separator. */
  label?: string;
  /** Initial width of the start pane as a percentage. Defaults to 50. */
  defaultSize?: number;
  /** Smallest width of the start pane as a percentage. Defaults to 20. */
  min?: number;
  /** Largest width of the start pane as a percentage. Defaults to 80. */
  max?: number;
  class?: string;
  /** Additional class for the start pane. */
  startClass?: string;
  /** Additional class for the end pane. */
  endClass?: string;
  /** Additional class for the resize separator, horizontal when the panes stack. */
  separatorClass?: string;
  /** Additional class for the grip inside the vertical separator. */
  handleClass?: string;
};

/**
 * Two panes with a draggable separator. Below 640px the panes stack and the
 * resize control gives way to a plain divider.
 */
export function Resizable(props: ResizableProps) {
  const startId = createUniqueId();
  const endId = createUniqueId();
  const min = () => Math.min(95, Math.max(0, props.min ?? 20));
  const max = () => Math.max(min(), Math.min(100, props.max ?? 80));
  const clamp = (value: number) => Math.min(max(), Math.max(min(), value));
  const [size, setSize] = createSignal(clamp(props.defaultSize ?? 50));
  const [dragging, setDragging] = createSignal(false);

  const query = typeof window === "undefined" ? undefined : window.matchMedia("(min-width: 640px)");
  const [wide, setWide] = createSignal(query?.matches ?? true);

  onSettled(() => {
    const media = query;
    if (!media) return;
    const update = () => setWide(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  });

  let container: HTMLDivElement | undefined;
  let pointerActive = false;

  const resizeFromPointer = (event: PointerEvent) => {
    const rect = container?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    setSize(clamp(((event.clientX - rect.left) / rect.width) * 100));
  };

  const endDrag = (element: HTMLDivElement, pointerId: number) => {
    if (!pointerActive) return;
    pointerActive = false;
    setDragging(false);
    if (element.hasPointerCapture(pointerId)) element.releasePointerCapture(pointerId);
  };

  const label = () => props.label ?? "Resize panels";

  return (
    <Show
      when={wide()}
      fallback={
        <div class={`flex flex-col ${props.class ?? ""}`}>
          <div class={`min-w-0 ${props.startClass ?? ""}`}>{props.start}</div>
          <div role="separator" aria-orientation="horizontal" class={`h-px bg-border ${props.separatorClass ?? ""}`} />
          <div class={`min-w-0 ${props.endClass ?? ""}`}>{props.end}</div>
        </div>
      }
    >
      <div ref={container} class={`flex min-w-0 ${dragging() ? "select-none" : ""} ${props.class ?? ""}`}>
        <div id={startId} class={`min-w-0 shrink-0 ${props.startClass ?? ""}`} style={{ width: `${size()}%` }}>
          {props.start}
        </div>
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={label()}
          aria-valuenow={Math.round(size())}
          aria-valuemin={Math.round(min())}
          aria-valuemax={Math.round(max())}
          aria-valuetext={`${Math.round(size())}% for the start pane`}
          aria-controls={`${startId} ${endId}`}
          tabindex={0}
          class={`ds-ring group relative flex w-2 shrink-0 pointer-coarse:w-6 cursor-col-resize touch-none items-center justify-center rounded-sm ${
            dragging() ? "bg-subtle" : ""
          } ${props.separatorClass ?? ""}`}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.preventDefault();
            pointerActive = true;
            setDragging(true);
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (pointerActive) resizeFromPointer(event);
          }}
          onPointerUp={(event) => endDrag(event.currentTarget, event.pointerId)}
          onPointerCancel={(event) => endDrag(event.currentTarget, event.pointerId)}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              setSize(clamp(size() - (event.shiftKey ? 10 : 2)));
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              setSize(clamp(size() + (event.shiftKey ? 10 : 2)));
            } else if (event.key === "Home") {
              event.preventDefault();
              setSize(min());
            } else if (event.key === "End") {
              event.preventDefault();
              setSize(max());
            }
          }}
        >
          <span
            aria-hidden="true"
            class={`h-8 w-px rounded-full transition-colors duration-[var(--aui-duration-instant)] ease-[var(--aui-ease)] ${dragging() ? "bg-primary" : "bg-border-strong group-hover:bg-muted"} ${props.handleClass ?? ""}`}
          />
        </div>
        <div id={endId} class={`min-w-0 flex-1 ${props.endClass ?? ""}`}>
          {props.end}
        </div>
      </div>
    </Show>
  );
}
