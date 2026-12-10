import { createContext,
  createEffect,
  createSignal,
  createUniqueId,
  onCleanup,
  Show,
  useContext } from "solid-js";
import type { JSX } from "@solidjs/web";

export type HoverCardSide = "top" | "bottom" | "left" | "right";

export type HoverCardProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  openDelay?: number;
  closeDelay?: number;
  children: JSX.Element;
  class?: string;
};

export type HoverCardTriggerProps = {
  children: JSX.Element;
  class?: string;
};

export type HoverCardContentProps = {
  label: string;
  side?: HoverCardSide;
  children: JSX.Element;
  class?: string;
};

type HoverCardContextValue = {
  isOpen: () => boolean;
  setOpen: (open: boolean) => void;
  scheduleOpen: () => void;
  scheduleClose: () => void;
  cancelTimers: () => void;
  trigger: () => HTMLElement | undefined;
  setTrigger: (element: HTMLElement) => void;
  root: () => HTMLDivElement | undefined;
  setRoot: (element: HTMLDivElement) => void;
  contentId: string;
};

const HoverCardContext = createContext<HoverCardContextValue>();

function useHoverCard() {
  const context = useContext(HoverCardContext);
  if (!context) throw new Error("HoverCard parts must be used inside HoverCard.");
  return context;
}

const sideClasses: Record<HoverCardSide, string> = {
  top: "bottom-full mb-2",
  bottom: "top-full mt-2",
  left: "right-full top-1/2 -translate-y-1/2 mr-2",
  right: "left-full top-1/2 -translate-y-1/2 ml-2",
};

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** The focusable element inside the trigger, making the wrapper itself focusable when there is none. */
function firstFocusable(trigger: HTMLElement | undefined): HTMLElement | undefined {
  if (!trigger) return undefined;
  const found = trigger.querySelector<HTMLElement>(FOCUSABLE);
  if (found) return found;
  trigger.tabIndex = -1;
  return trigger;
}


export function HoverCard(props: HoverCardProps) {
  const [uncontrolled, setUncontrolled] = createSignal(props.defaultOpen ?? false);
  const [root, setRoot] = createSignal<HTMLDivElement>();
  const [trigger, setTrigger] = createSignal<HTMLElement>();
  const contentId = createUniqueId();
  const isOpen = () => props.open ?? uncontrolled();
  let opener: HTMLElement | undefined;

  let openTimer: number | undefined;
  let closeTimer: number | undefined;

  const cancelTimers = () => {
    window.clearTimeout(openTimer);
    window.clearTimeout(closeTimer);
  };

  const setOpen = (next: boolean) => {
    cancelTimers();
    if (props.open === undefined) setUncontrolled(next);
    if (isOpen() !== next) props.onOpenChange?.(next);
  };

  const scheduleOpen = () => {
    if (isOpen()) return;
    cancelTimers();
    openTimer = window.setTimeout(() => {
      if (props.open === undefined) setUncontrolled(true);
      props.onOpenChange?.(true);
    }, props.openDelay ?? 180);
  };

  const scheduleClose = () => {
    if (!isOpen()) return;
    cancelTimers();
    closeTimer = window.setTimeout(() => {
      if (root()?.contains(document.activeElement)) return;
      if (props.open === undefined) setUncontrolled(false);
      props.onOpenChange?.(false);
    }, props.closeDelay ?? 140);
  };

  createEffect(
    () => isOpen(),
    (isOpenNow, wasOpen) => {
    if (!isOpenNow) return;

    // The trigger wrapper is a plain span; remember the element that actually
    // had focus so Escape can return focus to the button or link, not to it.
    if (wasOpen === false) {
      const focused = document.activeElement;
      opener = root()?.contains(focused) && focused !== root() ? (focused as HTMLElement) : undefined;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      const hadFocus = root()?.contains(document.activeElement);
      setOpen(false);
      if (hadFocus) (opener?.isConnected ? opener : firstFocusable(trigger()))?.focus();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!root()?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
    },
  );

  onCleanup(cancelTimers);

  const context: HoverCardContextValue = {
    isOpen,
    setOpen,
    scheduleOpen,
    scheduleClose,
    cancelTimers,
    trigger,
    setTrigger,
    root,
    setRoot,
    contentId,
  };

  return (
    <HoverCardContext value={context}>
      <div
        ref={setRoot}
        class={`relative inline-flex ${props.class ?? ""}`}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") cancelTimers();
        }}
        onPointerLeave={(event) => {
          // A touch tap lifts the finger straight off; closing here would undo
          // the open the same tap caused.
          if (event.pointerType !== "touch") scheduleClose();
        }}
        onFocusOut={(event) => {
          const next = event.relatedTarget as Node | null;
          if (!next || !event.currentTarget.contains(next)) setOpen(false);
        }}
      >
        {props.children}
      </div>
    </HoverCardContext>
  );
}

export function HoverCardTrigger(props: HoverCardTriggerProps) {
  const card = useHoverCard();

  return (
    <span
      ref={card.setTrigger}
      class={`inline-flex ${props.class ?? ""}`}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") card.scheduleOpen();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") card.scheduleClose();
      }}
      onFocusIn={() => card.setOpen(true)}
      onClick={() => {
        if (!card.isOpen()) card.setOpen(true);
      }}
    >
      {props.children}
    </span>
  );
}

export function HoverCardContent(props: HoverCardContentProps) {
  const card = useHoverCard();
  const [resolvedSide, setResolvedSide] = createSignal<HoverCardSide>(props.side ?? "bottom");
  const [leftOffset, setLeftOffset] = createSignal<number | null>(null);
  let content: HTMLDivElement | undefined;

  createEffect(
    () => ({ open: card.isOpen(), side: props.side ?? "bottom" }),
    ({ open, side: requested }) => {
    if (!open) return;
    setResolvedSide(requested);
    setLeftOffset(null);
    queueMicrotask(() => {
      const rect = content?.getBoundingClientRect();
      const triggerRect = card.trigger()?.getBoundingClientRect();
      const rootRect = card.root()?.getBoundingClientRect();
      if (!rect || !triggerRect || !rootRect) return;
      if (requested === "top" || requested === "bottom") {
        const desired = Math.min(
          Math.max(triggerRect.left + triggerRect.width / 2 - rect.width / 2, 8),
          Math.max(8, window.innerWidth - 8 - rect.width),
        );
        setLeftOffset(desired - rootRect.left);
      }
      if (requested === "bottom" && rect.bottom > window.innerHeight - 8 && triggerRect.top > rect.height + 8) {
        setResolvedSide("top");
      } else if (requested === "top" && rect.top < 8 && triggerRect.bottom + rect.height + 8 < window.innerHeight) {
        setResolvedSide("bottom");
      } else if (requested === "right" && rect.right > window.innerWidth - 8 && triggerRect.left > rect.width + 8) {
        setResolvedSide("left");
      } else if (requested === "left" && rect.left < 8 && triggerRect.right + rect.width + 8 < window.innerWidth) {
        setResolvedSide("right");
      }
    });
    },
  );

  return (
    <Show when={card.isOpen()}>
      <div
        ref={content}
        id={card.contentId}
        role="dialog"
        aria-label={props.label}
        data-side={resolvedSide()}
        class={`ds-fade-in absolute z-20 max-h-[calc(100dvh_-_2rem)] w-72 max-w-[calc(100vw_-_2rem)] overflow-y-auto overscroll-contain rounded-md border border-border bg-surface p-3 shadow-popover ${sideClasses[resolvedSide()]} ${
          (resolvedSide() === "top" || resolvedSide() === "bottom") && leftOffset() === null
            ? "left-1/2 -translate-x-1/2"
            : ""
        } ${props.class ?? ""}`}
        style={
          leftOffset() !== null && (resolvedSide() === "top" || resolvedSide() === "bottom")
            ? { left: `${leftOffset()}px` }
            : undefined
        }
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") card.cancelTimers();
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch") card.scheduleClose();
        }}
      >
        {props.children}
      </div>
    </Show>
  );
}
