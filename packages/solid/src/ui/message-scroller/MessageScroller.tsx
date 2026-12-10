import { createEffect, createSignal, onSettled, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ArrowDown } from "@lucide/solid";

export type MessageScrollerProps = {
  children: JSX.Element;
  /** Accessible name for the scroll region. */
  label?: string;
  /** Follow new content while the reader is at the bottom. Defaults to true. */
  autoScroll?: boolean;
  /** Distance from the bottom, in pixels, that still counts as at the bottom. */
  threshold?: number;
  /** Change this value to jump to the newest content, e.g. after sending a message. */
  followKey?: unknown;
  class?: string;
  /** Additional class for the scrollable viewport. */
  viewportClass?: string;
  /** Additional class for the content stack inside the viewport. */
  contentClass?: string;
  /** Additional class for the scroll-to-latest button. */
  buttonClass?: string;
};

export function MessageScroller(props: MessageScrollerProps) {
  let viewportEl: HTMLDivElement | undefined;
  let contentEl: HTMLDivElement | undefined;
  let stick = true;
  let scrollingToBottom = false;
  let scrollTimer: number | undefined;
  let announceTimer: number | undefined;

  const [atBottom, setAtBottom] = createSignal(true);
  const [pending, setPending] = createSignal(0);
  const [announcement, setAnnouncement] = createSignal("");

  const threshold = () => props.threshold ?? 32;
  const autoScroll = () => props.autoScroll !== false;
  const reducedMotion = () =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const atEnd = (element: HTMLDivElement) =>
    element.scrollHeight - element.clientHeight - element.scrollTop <= threshold();

  function scrollToBottom(behavior: ScrollBehavior) {
    const element = viewportEl;
    if (!element) return;
    stick = true;
    setAtBottom(true);
    setPending(0);
    scrollingToBottom = behavior === "smooth" && !reducedMotion();
    element.scrollTo({ top: element.scrollHeight, behavior: scrollingToBottom ? "smooth" : "auto" });
    window.clearTimeout(scrollTimer);
    if (!scrollingToBottom) return;
    scrollTimer = window.setTimeout(() => {
      scrollingToBottom = false;
    }, 500);
  }

  function announceNew(count: number) {
    window.clearTimeout(announceTimer);
    setAnnouncement("");
    announceTimer = window.setTimeout(() => {
      setAnnouncement(count === 1 ? "1 new message" : `${count} new messages`);
    }, 80);
  }

  function handleScroll(event: Event & { currentTarget: HTMLDivElement }) {
    const element = event.currentTarget;
    if (atEnd(element)) {
      stick = true;
      scrollingToBottom = false;
      setAtBottom(true);
      setPending(0);
      return;
    }
    if (scrollingToBottom) return;
    stick = false;
    setAtBottom(false);
  }

  onSettled(() => {
    if (!viewportEl || !contentEl) return;
    if (autoScroll()) viewportEl.scrollTop = viewportEl.scrollHeight;
    setAtBottom(atEnd(viewportEl));

    const resizeObserver = new ResizeObserver(() => {
      if (!viewportEl) return;
      const end = atEnd(viewportEl);
      if (stick && autoScroll()) {
        viewportEl.scrollTop = viewportEl.scrollHeight;
      } else {
        if (!end) stick = false;
        setAtBottom(end);
      }
    });
    resizeObserver.observe(contentEl);
    resizeObserver.observe(viewportEl);

    const mutationObserver = new MutationObserver((records) => {
      let added = 0;
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) added++;
        }
      }
      if (added === 0) return;

      if (stick && autoScroll()) {
        scrollToBottom("auto");
        announceNew(added);
        return;
      }

      const end = viewportEl ? atEnd(viewportEl) : false;
      if (!end) {
        const next = pending() + added;
        setPending(next);
        setAtBottom(false);
        announceNew(next);
      } else {
        announceNew(added);
      }
    });
    mutationObserver.observe(contentEl, { childList: true, subtree: true });

    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      window.clearTimeout(scrollTimer);
      window.clearTimeout(announceTimer);
    };
  });

  createEffect(
    () => props.followKey,
    (followKey) => {
      if (followKey !== undefined) scrollToBottom("smooth");
    },
    { defer: true },
  );

  const buttonLabel = () =>
    pending() === 0
      ? "Scroll to latest message"
      : pending() === 1
        ? "1 new message. Scroll to latest."
        : `${pending()} new messages. Scroll to latest.`;

  return (
    <div class={`relative flex min-h-0 min-w-0 flex-1 flex-col ${props.class ?? ""}`}>
      <div
        ref={viewportEl}
        role="region"
        aria-label={props.label ?? "Messages"}
        tabindex={0}
        class={`ds-ring-inside min-h-0 flex-1 overflow-y-auto overscroll-contain ${props.viewportClass ?? ""}`}
        onScroll={handleScroll}
        onWheel={() => {
          scrollingToBottom = false;
        }}
        onTouchStart={() => {
          scrollingToBottom = false;
        }}
      >
        <div ref={contentEl} class={`flex min-w-0 flex-col gap-4 p-4 pb-16 ${props.contentClass ?? ""}`}>
          {props.children}
        </div>
      </div>

      <Show when={!atBottom()}>
        <button
          type="button"
          aria-label={buttonLabel()}
          class={`ds-ring ds-fade-in absolute bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-10 flex h-11 w-11 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-ink shadow-popover transition-[background-color,scale] duration-[var(--aui-duration-instant)] ease-[var(--aui-ease)] select-none hover:bg-subtle active:scale-95 motion-reduce:active:scale-100 motion-reduce:transition-none ${props.buttonClass ?? ""}`}
          onClick={() => scrollToBottom("smooth")}
        >
          <ArrowDown size={16} aria-hidden="true" />
        </button>
      </Show>

      <div class="sr-only" aria-live="polite" aria-atomic="true">
        {announcement()}
      </div>
    </div>
  );
}
