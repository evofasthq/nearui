import { createContext,
  createEffect,
  createSignal,
  onSettled,
  Show,
  useContext,
  type Accessor } from "solid-js";
import { Portal } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { ArrowDown, ChatBubble } from "./icons";
import { createParticleField, type ParticleField } from "./particles";
import "./conversation.css";

type ConversationApi = {
  atBottom: Accessor<boolean>;
  overlay: Accessor<HTMLDivElement | undefined>;
  scrollToBottom: () => void;
};

const ConversationContext = createContext<ConversationApi>();

function useConversation() {
  const api = useContext(ConversationContext);
  if (!api) throw new Error("Conversation components must be used inside <Conversation>.");
  return api;
}

export type ConversationProps = {
  children: JSX.Element;
  class?: string;
  /** Follow new content while the reader is at the bottom. Defaults to true. */
  autoScroll?: boolean;
  /** Animate streamed response text as particles. Defaults to true. */
  particles?: boolean;
  /** Distance from the bottom, in px, that still counts as at the bottom. */
  threshold?: number;
  /** Change this value to jump to the newest turn, e.g. after the reader sends a message. */
  followKey?: unknown;
  /** Accessible name of the scrollable log. Defaults to "Conversation". */
  label?: string;
  /** Extra classes for the scrollable viewport (`role="log"`). */
  viewportClass?: string;
};

export function Conversation(props: ConversationProps) {
  let viewportEl: HTMLDivElement | undefined;
  let canvasEl: HTMLCanvasElement | undefined;
  const [atBottom, setAtBottom] = createSignal(true);
  const [overlay, setOverlay] = createSignal<HTMLDivElement>();

  let stick = true;
  let reducedMotion = false;
  let followFrame = 0;
  let mutationFrame = 0;
  let field: ParticleField | null = null;
  let particleTimer: number | undefined;
  let particleResponse: Element | undefined;

  function showParticles(response: Element) {
    viewportEl?.setAttribute("data-dissolving", "stream");
    if (particleResponse !== response) particleResponse?.removeAttribute("data-particle-active");
    particleResponse = response;
    response.setAttribute("data-particle-active", "true");
    clearTimeout(particleTimer);
    particleTimer = window.setTimeout(() => {
      viewportEl?.removeAttribute("data-dissolving");
      particleResponse?.removeAttribute("data-particle-active");
      particleResponse = undefined;
    }, 500);
  }

  function follow() {
    followFrame = 0;
    const viewport = viewportEl;
    if (!viewport || !stick) return;
    const target = viewport.scrollHeight - viewport.clientHeight;
    const diff = target - viewport.scrollTop;
    if (reducedMotion) {
      viewport.scrollTop = target;
      return;
    }
    if (diff <= 0.5) {
      viewport.scrollTop = target;
      return;
    }
    viewport.scrollTop += Math.max(1, diff * 0.3);
    followFrame = requestAnimationFrame(follow);
  }

  function jumpToBottom(focus: boolean) {
    const viewport = viewportEl;
    if (!viewport) return;
    stick = true;
    setAtBottom(true);
    if (reducedMotion) viewport.scrollTop = viewport.scrollHeight;
    else if (!followFrame) followFrame = requestAnimationFrame(follow);
    if (focus) viewport.focus({ preventScroll: true });
  }

  function scrollToBottom() {
    jumpToBottom(true);
  }

  createEffect(
    () => props.followKey,
    (value, previous) => {
      if (previous === undefined || value === previous) return;
      jumpToBottom(false);
    },
  );

  function onScroll() {
    const viewport = viewportEl;
    if (!viewport) return;
    const distance = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
    const next = distance <= (props.threshold ?? 40);
    if (!followFrame) stick = next;
    setAtBottom(next);
  }

  function interruptFollow() {
    if (!followFrame) return;
    cancelAnimationFrame(followFrame);
    followFrame = 0;
    stick = false;
  }

  onSettled(() => {
    const viewport = viewportEl;
    if (!viewport) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion = motion.matches;
    const onMotionChange = () => {
      reducedMotion = motion.matches;
      if (!reducedMotion) return;
      if (followFrame) {
        cancelAnimationFrame(followFrame);
        followFrame = 0;
      }
      const node = viewportEl;
      if (node && stick && props.autoScroll !== false) node.scrollTop = node.scrollHeight;
    };
    motion.addEventListener("change", onMotionChange);

    if (props.particles !== false && canvasEl) field = createParticleField(canvasEl);

    viewport.scrollTop = viewport.scrollHeight;

    const observer = new MutationObserver(() => {
      if (mutationFrame) return;
      mutationFrame = requestAnimationFrame(() => {
        mutationFrame = 0;
        const node = viewportEl;
        if (!node) return;
        if (props.autoScroll === false || !stick) return;
        const response = node.querySelector('[data-streaming="true"]');
        if (props.particles !== false && response && field?.stream(response)) showParticles(response);
        if (reducedMotion) {
          node.scrollTop = node.scrollHeight;
          return;
        }
        if (!followFrame) followFrame = requestAnimationFrame(follow);
      });
    });
    observer.observe(viewport, { childList: true, characterData: true, subtree: true });

    return () => {
      observer.disconnect();
      motion.removeEventListener("change", onMotionChange);
      if (followFrame) cancelAnimationFrame(followFrame);
      if (mutationFrame) cancelAnimationFrame(mutationFrame);
      clearTimeout(particleTimer);
      particleResponse?.removeAttribute("data-particle-active");
      field?.destroy();
      field = null;
    };
  });

  const api: ConversationApi = { atBottom, overlay, scrollToBottom };

  return (
    <ConversationContext value={api}>
      <div class={`cnv ${props.class ?? ""}`}>
        <div
          ref={(el) => (viewportEl = el)}
          class={`cnv__viewport ${props.viewportClass ?? ""}`}
          role="log"
          aria-label={props.label ?? "Conversation"}
          tabindex={0}
          onScroll={onScroll}
          onWheel={(event) => { if (event.deltaY < 0) interruptFollow(); }}
          onTouchStart={interruptFollow}
          onKeyDown={(event) => { if (["ArrowUp", "PageUp", "Home"].includes(event.key)) interruptFollow(); }}
        >
          {props.children}
        </div>
        <Show when={props.particles !== false}>
          <canvas ref={(el) => (canvasEl = el)} class="cnv__particles" aria-hidden="true" />
        </Show>
        <div ref={(el) => setOverlay(el)} class="cnv__overlay" />
      </div>
    </ConversationContext>
  );
}

export function ConversationContent(props: { children: JSX.Element; class?: string }) {
  return <div class={`cnv__content ${props.class ?? ""}`}>{props.children}</div>;
}

export function ConversationScrollButton(props: { label?: string; class?: string }) {
  const api = useConversation();
  const label = () => props.label ?? "Scroll to latest message";
  return (
    <Show when={api.overlay()}>
      {(host) => (
        <Portal mount={host()}>
          <Show when={!api.atBottom()}>
            <button
              type="button"
              class={`cnv__scroll-btn ${props.class ?? ""}`}
              aria-label={label()}
              title={label()}
              onClick={() => api.scrollToBottom()}
            >
              <ArrowDown />
            </button>
          </Show>
        </Portal>
      )}
    </Show>
  );
}

export function ConversationEmptyState(props: {
  title?: string;
  description?: string;
  icon?: JSX.Element;
  children?: JSX.Element;
  class?: string;
}) {
  const title = () => props.title ?? "Start a conversation";
  const description = () => props.description ?? "Messages will appear here as the conversation progresses.";
  return (
    <div class={`cnv__empty ${props.class ?? ""}`}>
      <span class="cnv__empty-icon" aria-hidden="true">
        {props.icon ?? <ChatBubble />}
      </span>
      <p class="cnv__empty-title">{title()}</p>
      <p class="cnv__empty-desc">{description()}</p>
      {props.children}
    </div>
  );
}
