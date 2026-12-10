import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./scroll-area.css";

export type ScrollAreaOrientation = "vertical" | "horizontal" | "both";

export type ScrollAreaProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children" | "onScroll"> & {
  children: JSX.Element;
  /** Extra classes for the scrolling viewport. */
  viewportClass?: string;
  /** Axes that may scroll. Defaults to "vertical". */
  orientation?: ScrollAreaOrientation;
  /** Accessible name of the keyboard-scrollable region. */
  ariaLabel?: string;
  /** Set -1 when the content already provides its own focus targets. */
  tabIndex?: number;
  onScroll?: (event: Event & { currentTarget: HTMLDivElement }) => void;
  viewportRef?: (element: HTMLDivElement) => void;
};

/**
 * A constrained panes with native, token-themed scrolling. The viewport is a
 * focusable region, so arrow keys, Page Up/Down, Home and End work without a
 * scripted scrollbar.
 */
export function ScrollArea(props: ScrollAreaProps) {
  const local = props;
  const rootProps = omit(props, "children", "class", "viewportClass", "orientation", "ariaLabel", "tabIndex", "onScroll", "viewportRef");

  const orientation = () => local.orientation ?? "vertical";

  return (
    <div {...rootProps} class={`ds-scroll-area ${local.class ?? ""}`}>
      <div
        ref={(element) => local.viewportRef?.(element)}
        role="region"
        aria-label={local.ariaLabel ?? "Scrollable content"}
        tabindex={local.tabIndex ?? 0}
        class={`ds-scroll-area__viewport ds-ring-inside ${local.viewportClass ?? ""}`}
        data-orientation={orientation()}
        onScroll={(event) => local.onScroll?.(event)}
      >
        {local.children}
      </div>
    </div>
  );
}
