import { createContext,
  createEffect,
  createSignal,
  createUniqueId,
  Show,
  omit,
  useContext,
  type Accessor } from "solid-js";
import { Portal } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { createOverlayLayer } from "../overlay-layer";
import { createPortalTheme, type PortalTheme } from "../theme-scope";
import "./popover.css";

export type PopoverPlacement =
  | "top"
  | "top-start"
  | "top-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "left-start"
  | "left-end"
  | "right"
  | "right-start"
  | "right-end";

type PopoverSide = "top" | "bottom" | "left" | "right";
type PopoverAlign = "start" | "center" | "end";

type PopoverPosition = { top: number; left: number; side: PopoverSide };

export type PopoverProps = {
  /** Accessible name for the panel; it becomes the dialog's aria-label. */
  label: string;
  children: JSX.Element;
  /** Controlled open state. Omit to let the primitive own it. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Preferred side/alignment; flips when there is not enough room. */
  placement?: PopoverPlacement;
  /** Distance in px between the trigger and the panel. Defaults to 6. */
  offset?: number;
  closeOnOutsideClick?: boolean;
  closeOnEscape?: boolean;
  /** Move focus into the panel when it opens. Defaults to true. */
  autoFocus?: boolean;
  class?: string;
};

export type PopoverTriggerProps = Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick" | "onKeyDown"
> & {
  onClick?: (event: MouseEvent) => void;
  onKeyDown?: (event: KeyboardEvent) => void;
};

export type PopoverContentProps = {
  children: JSX.Element;
  class?: string;
  id?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
};

type PopoverContextValue = {
  open: Accessor<boolean>;
  label: string;
  /** Panel id, defaulting to the generated one and following a custom `id`. */
  panelId: Accessor<string>;
  setPanelId: (id: string | undefined) => void;
  triggerId: string;
  position: Accessor<PopoverPosition>;
  positioned: Accessor<boolean>;
  theme: Accessor<PortalTheme>;
  toggle: () => void;
  close: (restoreFocus?: boolean) => void;
  /** Whether Escape currently belongs to this popover rather than an outer overlay. */
  ownsEscape: () => boolean;
  setTriggerEl: (element: HTMLButtonElement) => void;
  setPanelEl: (element: HTMLDivElement | undefined) => void;
};

const PopoverContext = createContext<PopoverContextValue>();

function usePopoverContext() {
  const context = useContext(PopoverContext);
  if (!context) throw new Error("PopoverTrigger and PopoverContent must be used inside <Popover>.");
  return context;
}

const VIEWPORT_PADDING = 8;

export function Popover(props: PopoverProps) {
  const base = createUniqueId();
  const defaultPanelId = `${base}-panel`;
  const triggerId = `${base}-trigger`;

  const [internalOpen, setInternalOpen] = createSignal(props.defaultOpen ?? false);
  const [triggerEl, setTriggerEl] = createSignal<HTMLButtonElement>();
  const [panelEl, setPanelEl] = createSignal<HTMLDivElement>();
  const [position, setPosition] = createSignal<PopoverPosition>({ top: 0, left: 0, side: "bottom" });
  const [positioned, setPositioned] = createSignal(false);
  const [customPanelId, setCustomPanelId] = createSignal<string>();
  const panelId = () => customPanelId() ?? defaultPanelId;

  const isControlled = () => props.open !== undefined;
  const open = () => (isControlled() ? Boolean(props.open) : internalOpen());
  const layer = createOverlayLayer({
    active: open,
    panel: panelEl,
    origin: triggerEl,
    escape: () => props.closeOnEscape !== false,
  });
  const theme = createPortalTheme(triggerEl, open);

  const requestOpen = (next: boolean) => {
    if (next === open()) return;
    if (!isControlled()) setInternalOpen(next);
    props.onOpenChange?.(next);
  };

  const close = (restoreFocus = false) => {
    requestOpen(false);
    setPositioned(false);
    setPanelEl(undefined);
    if (restoreFocus) triggerEl()?.focus({ preventScroll: true });
  };

  const toggle = () => (open() ? close() : requestOpen(true));

  createEffect(
    () => open(),
    (isOpen) => {
      if (!isOpen) {
        setPanelEl(undefined);
        setPositioned(false);
      }
    },
  );

  const updatePosition = (trigger: HTMLButtonElement | undefined, panel: HTMLDivElement | undefined) => {
    if (!trigger || !panel) return;

    const gap = props.offset ?? 6;
    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const width = panelRect.width;
    const height = panelRect.height;
    const viewWidth = window.innerWidth;
    const viewHeight = window.innerHeight;

    const [preferredSide, preferredAlign = "center"] = (props.placement ?? "bottom").split("-") as [
      PopoverSide,
      PopoverAlign?,
    ];

    const spaceAbove = triggerRect.top - gap - VIEWPORT_PADDING;
    const spaceBelow = viewHeight - triggerRect.bottom - gap - VIEWPORT_PADDING;
    const spaceLeft = triggerRect.left - gap - VIEWPORT_PADDING;
    const spaceRight = viewWidth - triggerRect.right - gap - VIEWPORT_PADDING;

    let side = preferredSide;
    if (preferredSide === "bottom" && height > spaceBelow && spaceAbove > spaceBelow) side = "top";
    else if (preferredSide === "top" && height > spaceAbove && spaceBelow > spaceAbove) side = "bottom";
    else if (preferredSide === "right" && width > spaceRight && spaceLeft > spaceRight) side = "left";
    else if (preferredSide === "left" && width > spaceLeft && spaceRight > spaceLeft) side = "right";

    const align: PopoverAlign = preferredAlign === "start" || preferredAlign === "end" ? preferredAlign : "center";
    const centerX = triggerRect.left + triggerRect.width / 2 - width / 2;
    const centerY = triggerRect.top + triggerRect.height / 2 - height / 2;

    let top = 0;
    let left = 0;

    if (side === "bottom" || side === "top") {
      top = side === "bottom" ? triggerRect.bottom + gap : triggerRect.top - height - gap;
      left =
        align === "start"
          ? triggerRect.left
          : align === "end"
            ? triggerRect.right - width
            : centerX;
    } else {
      left = side === "right" ? triggerRect.right + gap : triggerRect.left - width - gap;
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
    setPositioned(true);
  };

  createEffect(
    () => open(),
    (isOpen) => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || props.closeOnEscape === false) return;
      // Escape belongs to the newest open overlay: a nested popover, color card,
      // or focused tooltip above this one closes first, a nested overlay that is
      // not a registry layer (a menu opened inside the panel) consumes Escape
      // with preventDefault() first, and a dialog below this one leaves Escape
      // alone while this popover owns it.
      if (!layer.ownsEscape()) return;
      event.preventDefault();
      close(true);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (props.closeOnOutsideClick === false) return;
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (triggerEl()?.contains(target) || panelEl()?.contains(target) || layer.contains(target)) return;
      close(false);
    };

    const onFocusIn = (event: FocusEvent) => {
      if (props.closeOnOutsideClick === false) return;
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (triggerEl()?.contains(target) || panelEl()?.contains(target) || layer.contains(target)) return;
      close(false);
    };

    const onViewportChange = () => updatePosition(triggerEl(), panelEl());

    // Window, not document: a nested overlay that is not a registry layer
    // (a menu inside the panel) consumes Escape before this one sees it.
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("focusin", onFocusIn, true);
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("focusin", onFocusIn, true);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
    };
    },
  );

  createEffect(
    () => ({ open: open(), panel: panelEl(), trigger: triggerEl() }),
    ({ open: isOpen, panel, trigger }) => {
      if (!isOpen || !panel) return;

      updatePosition(trigger, panel);
      if (props.autoFocus !== false) panel.focus({ preventScroll: true });

      const observer = new ResizeObserver(() => updatePosition(trigger, panel));
      observer.observe(panel);
      if (trigger) observer.observe(trigger);
      return () => observer.disconnect();
    },
  );

  return (
    <PopoverContext
      value={{
        open,
        label: props.label,
        panelId,
        setPanelId: setCustomPanelId,
        triggerId,
        position,
        positioned,
        theme,
        toggle,
        close,
        ownsEscape: layer.ownsEscape,
        setTriggerEl,
        setPanelEl,
      }}
    >
      <div class={`relative inline-flex ${props.class ?? ""}`}>{props.children}</div>
    </PopoverContext>
  );
}

export function PopoverTrigger(props: PopoverTriggerProps) {
  const context = usePopoverContext();
  const local = props;
  const buttonProps = omit(props, "class", "children", "type", "onClick", "onKeyDown", "ref");

  return (
    <button
      {...buttonProps}
      ref={(element) => {
        context.setTriggerEl(element);
        const forwarded = local.ref;
        if (typeof forwarded === "function") forwarded(element);
      }}
      type={local.type ?? "button"}
      id={buttonProps.id ?? context.triggerId}
      aria-haspopup="dialog"
      aria-expanded={(context.open() ? "true" : "false")}
      aria-controls={context.open() ? context.panelId() : undefined}
      class={`ds-ring ds-press inline-flex cursor-pointer items-center gap-2 rounded-md border border-control-border bg-surface px-3 py-1.5 text-base text-ink shadow-card select-none pointer-coarse:min-h-11 hover:bg-subtle ${local.class ?? ""}`}
      onClick={(event) => {
        local.onClick?.(event);
        if (!event.defaultPrevented) context.toggle();
      }}
      onKeyDown={(event) => {
        local.onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          if (!context.open()) context.toggle();
        } else if (event.key === "Escape" && context.open() && context.ownsEscape()) {
          event.preventDefault();
          context.close(true);
        }
      }}
    >
      {local.children}
    </button>
  );
}

export function PopoverContent(props: PopoverContentProps) {
  const context = usePopoverContext();

  // The trigger's aria-controls must name the panel that actually renders,
  // so a consumer-provided id replaces the generated one for both.
  createEffect(
    () => props.id,
    (id) => {
      context.setPanelId(id);
      return () => context.setPanelId(undefined);
    },
  );

  return (
    <Show when={context.open()}>
      <Portal>
        <div
          ref={(element) => context.setPanelEl(element)}
          id={context.panelId()}
          role="dialog"
          aria-label={props["aria-labelledby"] ? undefined : context.label}
          aria-labelledby={props["aria-labelledby"]}
          aria-describedby={props["aria-describedby"]}
          tabindex={-1}
          data-side={context.position().side}
          data-ready={context.positioned() ? "true" : "false"}
          data-theme={context.theme().theme}
          class={`${context.theme().className}ds-popover fixed z-40 overflow-auto rounded-lg border border-border bg-overlay p-3 text-ink shadow-popover ${props.class ?? ""}`}
          style={{
            top: `${context.position().top}px`,
            left: `${context.position().left}px`,
          }}
        >
          {props.children}
        </div>
      </Portal>
    </Show>
  );
}
