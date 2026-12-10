import { Match, Show, Switch, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "@lucide/solid";

export type AlertProps = {
  tone?: "info" | "success" | "warning" | "danger";
  title: string;
  children?: JSX.Element;
  action?: JSX.Element;
  onDismiss?: () => void;
  class?: string;
};

const tones = {
  info: { wash: "bg-info-soft", mark: "text-info" },
  success: { wash: "bg-success-soft", mark: "text-success" },
  warning: { wash: "bg-warning-soft", mark: "text-warning" },
  danger: { wash: "bg-danger-soft", mark: "text-danger" },
};

function ToneMark(props: { tone: NonNullable<AlertProps["tone"]> }) {
  return (
    <Switch fallback={<Info size={16} stroke-width={1.75} aria-hidden="true" class="mt-0.5 shrink-0" />}>
      <Match when={props.tone === "success"}>
        <CircleCheck size={16} stroke-width={1.75} aria-hidden="true" class="mt-0.5 shrink-0" />
      </Match>
      <Match when={props.tone === "warning"}>
        <TriangleAlert size={16} stroke-width={1.75} aria-hidden="true" class="mt-0.5 shrink-0" />
      </Match>
      <Match when={props.tone === "danger"}>
        <CircleAlert size={16} stroke-width={1.75} aria-hidden="true" class="mt-0.5 shrink-0" />
      </Match>
    </Switch>
  );
}

export function Alert(props: AlertProps) {
  const local = props;
  const alertProps = omit(props, "tone", "title", "children", "action", "onDismiss", "class");
  const tone = () => local.tone ?? "info";

  return (
    <div
      {...alertProps}
      role={tone() === "danger" ? "alert" : "status"}
      class={`ds-fade-in flex gap-3 rounded-md border border-border px-3 py-2.5 shadow-card ${tones[tone()].wash} ${local.class ?? ""}`}
    >
      <span class={tones[tone()].mark}>
        <ToneMark tone={tone()} />
      </span>
      <div class="grid min-w-0 flex-1 gap-0.5">
        <p class="text-base font-medium text-ink [overflow-wrap:anywhere]">{local.title}</p>
        <Show when={local.children}>
          <div class="text-sm text-muted [overflow-wrap:anywhere]">{local.children}</div>
        </Show>
        <Show when={local.action}>
          <div class="mt-1.5 flex max-w-full flex-wrap gap-2">{local.action}</div>
        </Show>
      </div>
      <Show when={local.onDismiss}>
        <button
          type="button"
          aria-label="Dismiss alert"
          class="ds-ring ds-press -mr-1 h-6 w-6 shrink-0 cursor-pointer rounded-sm text-muted select-none hover:bg-surface hover:text-ink"
          onClick={() => local.onDismiss?.()}
        >
          <X size={14} aria-hidden="true" class="mx-auto" />
        </button>
      </Show>
    </div>
  );
}
