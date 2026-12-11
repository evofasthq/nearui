import { createEffect,
  createSignal,
  createUniqueId,
  onCleanup,
  Show } from "solid-js";
import { Portal } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { createOverlayLayer } from "../overlay-layer";
import { createPortalTheme } from "../theme-scope";
import "./tooltip.css";

export type TooltipSide = "top" | "bottom" | "left" | "right";
export type TooltipAlign = "start" | "center" | "end";

export type TooltipProps = {
  label: string;
  children: JSX.Element;
  class?: string;
  style?: JSX.CSSProperties;
  side?: TooltipSide;
  align?: TooltipAlign;
  /** Hover delay in ms before the panel appears. Focus opens immediately. */
  delay?: number;
  /** Extra classes for the element wrapping the trigger content. */
  triggerClass?: string;
  /** Extra classes for the floating panel. */
  panelClass?: string;
};

const GAP = 6;
const VIEWPORT_PADDING = 8;
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type TooltipPosition = { top: number; left: number; side: TooltipSide };

export function Tooltip(props: TooltipProps) {
  const id = createUniqueId();
  const [open, setOpen] = createSignal(false);
  const [triggerEl, setTriggerEl] = createSignal<HTMLElement>();
  const [panelEl, setPanelEl] = createSignal<HTMLElement>();
  const [position, setPosition] = createSignal<TooltipPosition>({ top: 0, left: 0, side: props.side ?? "top" });
  const [ready, setReady] = createSignal(false);
  const theme = createPortalTheme(triggerEl, open);
  let rootEl: HTMLElement | undefined;

  // Escape belongs to the tooltip only while its trigger or panel holds
  // focus; a hover-only tooltip leaves Escape to the dialog underneath.
  const layer = createOverlayLayer({
    active: open,
    panel: panelEl,
    origin: () => rootEl,
    escape: () => {
      const active = document.activeElement;
      return Boolean(active && (rootEl?.contains(active) || panelEl()?.contains(active)));
    },
  });

  let openTimer: number | undefined;
  let closeTimer: number | undefined;

  const cancelTimers = () => {
    window.clearTimeout(openTimer);
    window.clearTimeout(closeTimer);
  };

  const scheduleOpen = () => {
    if (open()) return;
    cancelTimers();
    openTimer = window.setTimeout(() => setOpen(true), props.delay ?? 350);
  };

  const scheduleClose = () => {
    cancelTimers();
    if (!open()) return;
    closeTimer = window.setTimeout(() => {
      setOpen(false);
      setReady(false);
    }, 100);
  };

  onCleanup(cancelTimers);

  // The first focusable descendant, or the trigger wrapper itself when the
  // trigger holds no control: the wrapper gets tabindex="-1" (see below) so
  // focus can return to it when the panel itself had focus.
  const control = () => rootEl?.querySelector<HTMLElement>(FOCUSABLE) ?? triggerEl();

  /** Closes without the close delay and returns focus to the trigger's control. */
  const dismiss = () => {
    cancelTimers();
    const hadFocus = Boolean(panelEl()?.contains(document.activeElement));
    setOpen(false);
    setReady(false);
    if (hadFocus) control()?.focus({ preventScroll: true });
  };

  const updatePosition = () => {
    const trigger = triggerEl();
    const panel = panelEl();
    if (!trigger || !panel) return;

    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const width = panelRect.width;
    const height = panelRect.height;
    const viewWidth = window.innerWidth;
    const viewHeight = window.innerHeight;

    const preferredSide = props.side ?? "top";
    const spaceAbove = triggerRect.top - GAP - VIEWPORT_PADDING;
    const spaceBelow = viewHeight - triggerRect.bottom - GAP - VIEWPORT_PADDING;
    const spaceLeft = triggerRect.left - GAP - VIEWPORT_PADDING;
    const spaceRight = viewWidth - triggerRect.right - GAP - VIEWPORT_PADDING;

    let side = preferredSide;
    if (preferredSide === "bottom" && height > spaceBelow && spaceAbove > spaceBelow) side = "top";
    else if (preferredSide === "top" && height > spaceAbove && spaceBelow > spaceAbove) side = "bottom";
    else if (preferredSide === "right" && width > spaceRight && spaceLeft > spaceRight) side = "left";
    else if (preferredSide === "left" && width > spaceLeft && spaceRight > spaceLeft) side = "right";

    const align = props.align ?? "center";
    const centerX = triggerRect.left + triggerRect.width / 2 - width / 2;
    const centerY = triggerRect.top + triggerRect.height / 2 - height / 2;

    let top = 0;
    let left = 0;
    if (side === "bottom" || side === "top") {
      top = side === "bottom" ? triggerRect.bottom + GAP : triggerRect.top - height - GAP;
      left =
        align === "start"
          ? triggerRect.left
          : align === "end"
            ? triggerRect.right - width
            : centerX;
    } else {
      left = side === "right" ? triggerRect.right + GAP : triggerRect.left - width - GAP;
      top =
        align === "start"
          ? triggerRect.top
          : align === "end"
            ? triggerRect.bottom - height
            : centerY;
    }

    const maxLeft = Math.max(VIEWPORT_PADDING, viewWidth - width - VIEWPORT_PADDING);
    const maxTop = Math.max(VIEWPORT_PADDING, viewHeight - height - VIEWPORT_PADDING);
    left = Math.max(VIEWPORT_PADDING, Math.min(left, maxLeft));
    top = Math.max(VIEWPORT_PADDING, Math.min(top, maxTop));

    setPosition({ top, left, side });
    setReady(true);
  };

  createEffect(
    () => open(),
    (isOpen) => {
      if (!isOpen) {
        setPanelEl(undefined);
        setReady(false);
        return;
      }
      queueMicrotask(updatePosition);

      const onViewportChange = () => updatePosition();
      const onPointerDown = (event: PointerEvent) => {
        if (event.pointerType !== "touch") return;
        const target = event.target;
        if (!(target instanceof Node)) return;
        if (rootEl?.contains(target) || panelEl()?.contains(target)) return;
        setOpen(false);
        setReady(false);
      };
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== "Escape" || event.defaultPrevented) return;
        if (!layer.ownsEscape()) return;
        event.preventDefault();
        dismiss();
      };
      // Window, not document: a nested overlay that is not a registry layer
      // (a menu inside the panel) consumes Escape before this one sees it.
      window.addEventListener("resize", onViewportChange);
      window.addEventListener("scroll", onViewportChange, true);
      document.addEventListener("pointerdown", onPointerDown, true);
      window.addEventListener("keydown", onKeyDown);

      const observer = new ResizeObserver(updatePosition);
      const panel = panelEl();
      const trigger = triggerEl();
      if (panel) observer.observe(panel);
      if (trigger) observer.observe(trigger);

      return () => {
        window.removeEventListener("resize", onViewportChange);
        window.removeEventListener("scroll", onViewportChange, true);
        document.removeEventListener("pointerdown", onPointerDown, true);
        window.removeEventListener("keydown", onKeyDown);
        observer.disconnect();
      };
    },
  );

  // Keep an existing description (hint, error message) and add the tooltip
  // to it; restore the trigger's own value when the tooltip goes away. A
  // trigger with no focusable descendant keeps its tab position on the wrapper
  // (tabindex -1, restored on cleanup) so Escape dismissal can return focus.
  createEffect(
    () => triggerEl(),
    () => {
      const wrapper = triggerEl();
      if (!wrapper) return;
      let detach = () => {};
      const attach = () => {
        const target = wrapper.querySelector<HTMLElement>(FOCUSABLE) ?? wrapper;
        const previous = target.getAttribute("aria-describedby");
        const tokens = previous ? previous.split(/\s+/).filter(Boolean) : [];
        if (!tokens.includes(id)) target.setAttribute("aria-describedby", [...tokens, id].join(" "));
        const addedTabIndex = target === wrapper && target.getAttribute("tabindex") === null;
        if (addedTabIndex) target.setAttribute("tabindex", "-1");
        detach = () => {
          if (previous === null) target.removeAttribute("aria-describedby");
          else target.setAttribute("aria-describedby", previous);
          if (addedTabIndex) target.removeAttribute("tabindex");
        };
      };
      attach();
      const observer = new MutationObserver(() => {
        detach();
        attach();
      });
      observer.observe(wrapper, { childList: true, subtree: true });
      return () => {
        observer.disconnect();
        detach();
      };
    },
  );

  return (
    <span
      ref={(element) => {
        rootEl = element;
      }}
      class={`ds-tooltip ${props.class ?? ""}`}
      style={props.style}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") scheduleOpen();
      }}
      onPointerLeave={(event) => {
        // A tap lifts the finger straight off the trigger; the outside-tap
        // listener below owns dismissal on touch instead.
        if (event.pointerType !== "touch") scheduleClose();
      }}
      onFocusIn={() => {
        cancelTimers();
        setOpen(true);
      }}
      onPointerDown={(event) => {
        // Touch has no hover; a tap on the trigger is what brings the tooltip.
        if (event.pointerType !== "touch") return;
        cancelTimers();
        setOpen(true);
      }}
      onFocusOut={(event) => {
        const next = event.relatedTarget as Node | null;
        if (!next || !event.currentTarget.contains(next)) scheduleClose();
      }}
    >
      <span ref={setTriggerEl} class={`inline-flex ${props.triggerClass ?? ""}`}>
        {props.children}
      </span>
      <Show when={open()}>
        <Portal>
          <span
            ref={setPanelEl}
            role="tooltip"
            id={id}
            data-side={position().side}
            data-ready={ready() ? "true" : "false"}
            data-theme={theme().theme}
            class={`${theme().className}ds-tooltip-panel ${props.panelClass ?? ""}`}
            style={{ top: `${position().top}px`, left: `${position().left}px` }}
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") cancelTimers();
            }}
            onPointerLeave={(event) => {
              if (event.pointerType !== "touch") scheduleClose();
            }}
          >
            {props.label}
          </span>
        </Portal>
      </Show>
    </span>
  );
}
