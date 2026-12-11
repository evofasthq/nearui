import { createSignal, For, Show } from "solid-js";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "@lucide/solid";
import "./toast.css";

export type ToastTone = "info" | "success" | "warning" | "danger";

export type ToastAction = { label: string; onSelect: () => void };

export type Toast = {
  id: string;
  title: string;
  description?: string;
  tone?: ToastTone;
  action?: ToastAction;
  duration: number;
  startedAt: number;
};

export type ToasterProps = {
  /** Additional class for the fixed toast region. */
  class?: string;
  /** Additional class for the stack that holds the cards. */
  stackClass?: string;
  /** Additional class for each toast card. */
  toastClass?: string;
  /** Additional class for the tone icon wrapper. */
  iconClass?: string;
  /** Additional class for the text column of a toast. */
  contentClass?: string;
  /** Additional class for a toast title. */
  titleClass?: string;
  /** Additional class for a toast description. */
  descriptionClass?: string;
  /** Additional class for the toast action row. */
  actionClass?: string;
  /** Additional class for a toast action button. */
  actionButtonClass?: string;
  /** Additional class for a toast close button. */
  closeClass?: string;
  /** Additional class for the auto-dismiss timer track. */
  timerClass?: string;
  /** Additional class for the auto-dismiss timer fill. */
  timerFillClass?: string;
  /** Additional class for the dismiss-all button. */
  dismissAllClass?: string;
};

const TICK = 80;

const [toasts, setToasts] = createSignal<Toast[]>([]);
const [interacting, setInteracting] = createSignal(false);
const [clock, setClock] = createSignal(0);
let elapsedMs = 0;
let nextId = 0;
let ticker: number | undefined;
let lastTick = 0;

const stopTicker = () => {
  if (ticker === undefined) return;
  window.clearInterval(ticker);
  ticker = undefined;
};

const ensureTicker = () => {
  if (ticker !== undefined) return;
  lastTick = performance.now();
  ticker = window.setInterval(() => {
    const now = performance.now();
    const delta = now - lastTick;
    lastTick = now;
    if (interacting()) return;

    elapsedMs += delta;
    setClock(elapsedMs);
    setToasts((current) => {
      if (!current.some((toast) => elapsedMs - toast.startedAt >= toast.duration)) return current;
      const next = current.filter((toast) => elapsedMs - toast.startedAt < toast.duration);
      if (next.length === 0) stopTicker();
      return next;
    });
  }, TICK);
};

export function pushToast(toast: Omit<Toast, "id" | "duration" | "startedAt"> & { duration?: number }) {
  const id = String(++nextId);
  const duration = toast.duration ?? 5000;
  ensureTicker();
  setToasts((current) => [...current, { ...toast, id, duration, startedAt: elapsedMs }]);
  return id;
}

export function dismissToast(id: string) {
  setToasts((current) => current.filter((toast) => toast.id !== id));
  if (toasts().length === 0) stopTicker();
}

export function dismissAllToasts() {
  setToasts([]);
  stopTicker();
}

const toneStyle = {
  info: { wash: "bg-info-soft", mark: "text-info" },
  success: { wash: "bg-success-soft", mark: "text-success" },
  warning: { wash: "bg-warning-soft", mark: "text-warning" },
  danger: { wash: "bg-danger-soft", mark: "text-danger" },
};

const toneMarks = { info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleAlert };

function ToneMark(props: { tone: ToastTone }) {
  const Mark = toneMarks[props.tone];
  return <Mark size={16} stroke-width={1.75} aria-hidden="true" />;
}

export function Toaster(props: ToasterProps) {
  return (
    <div
      class={`ds-toaster fixed z-40 w-[min(340px,calc(100vw_-_2rem))] ${toasts().length > 1 ? "pt-8" : ""} ${props.class ?? ""}`}
      onPointerEnter={() => setInteracting(true)}
      onPointerLeave={(event) => setInteracting(event.currentTarget.matches(":focus-within"))}
      onFocusIn={() => setInteracting(true)}
      onFocusOut={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setInteracting(event.currentTarget.matches(":hover"));
        }
      }}
    >
      <Show when={toasts().length > 1}>
        <button
          type="button"
          aria-label="Dismiss all notifications"
          class={`ds-toast-dismiss-all ds-ring ${props.dismissAllClass ?? ""}`}
          onClick={dismissAllToasts}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </Show>

      <div
        aria-live="polite"
        aria-atomic="false"
        class={`ds-toast-stack ${props.stackClass ?? ""}`}
        data-expanded={interacting() ? "true" : "false"}
      >
        <For each={toasts()}>
          {(toast, index) => {
            const tone = () => toast.tone ?? "info";
            const remaining = () => Math.max(0, toast.duration - (clock() - toast.startedAt));
            const percent = () => Math.max(0, Math.min(100, (remaining() / toast.duration) * 100));
            const depth = () => toasts().length - 1 - index();
            return (
              <div
                class={`ds-toast-card ${props.toastClass ?? ""}`}
                data-front={depth() === 0 ? "true" : "false"}
                style={{ "--i": String(depth()) }}
                role={tone() === "danger" ? "alert" : undefined}
                aria-hidden={depth() > 0 && !interacting() ? "true" : undefined}
                inert={depth() > 0 && !interacting() ? true : undefined}
              >
                <div class="flex items-start gap-2.5">
                  <span class={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${toneStyle[tone()].wash} ${toneStyle[tone()].mark} ${props.iconClass ?? ""}`}>
                    <ToneMark tone={tone()} />
                  </span>
                  <div class={`grid min-w-0 flex-1 gap-0.5 ${props.contentClass ?? ""}`}>
                    <p class={`text-base font-medium text-ink [overflow-wrap:anywhere] ${props.titleClass ?? ""}`}>{toast.title}</p>
                    <Show when={toast.description}>
                      <p class={`text-sm text-muted [overflow-wrap:anywhere] ${props.descriptionClass ?? ""}`}>{toast.description}</p>
                    </Show>
                    <Show when={toast.action}>
                      <div class={`pt-1 ${props.actionClass ?? ""}`}>
                        <button
                          type="button"
                          class={`ds-ring ds-press cursor-pointer rounded-sm border border-control-border bg-surface px-2 py-1 text-sm text-ink shadow-card select-none hover:bg-subtle ${props.actionButtonClass ?? ""}`}
                          onClick={() => {
                            toast.action?.onSelect();
                            dismissToast(toast.id);
                          }}
                        >
                          {toast.action?.label}
                        </button>
                      </div>
                    </Show>
                  </div>
                  <button
                    type="button"
                    aria-label={`Dismiss ${toast.title}`}
                    class={`ds-toast-close ds-ring ${props.closeClass ?? ""}`}
                    onClick={() => dismissToast(toast.id)}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>

                <span class={`ds-toast-timer ${props.timerClass ?? ""}`} aria-hidden="true">
                  <span class={`ds-toast-timer-fill ${props.timerFillClass ?? ""}`} style={{ width: `${percent()}%` }} />
                </span>
              </div>
            );
          }}
        </For>
      </div>
    </div>
  );
}
