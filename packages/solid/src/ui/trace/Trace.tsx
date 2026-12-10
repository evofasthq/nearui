import { For, Match, Show, Switch } from "solid-js";
import {
  ChevronDown,
  CircleAlert,
  CircleCheck,
  CircleDashed,
  CircleSlash,
  LoaderCircle,
} from "@lucide/solid";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../collapsible/Collapsible";

export type TraceStatus = "pending" | "running" | "complete" | "error" | "skipped";

export type TraceStep = {
  id: string;
  label: string;
  status: TraceStatus;
  /** Display duration supplied by the caller, e.g. "340 ms". */
  duration?: string;
  detail?: string;
};

export type TraceProps = {
  steps: TraceStep[];
  title?: string;
  /** Optional caller-supplied summary shown beside the title. */
  summary?: string;
  defaultOpen?: boolean;
  class?: string;
  /** Additional class for the disclosure trigger. */
  triggerClass?: string;
  /** Additional class for the panel that holds the steps. */
  contentClass?: string;
  /** Additional class for the trace title. */
  titleClass?: string;
  /** Additional class for the summary. */
  summaryClass?: string;
  /** Additional class for the disclosure chevron. */
  chevronClass?: string;
  /** Additional class for the step list. */
  listClass?: string;
  /** Additional class for each step row. */
  stepClass?: string;
  /** Additional class for the status icon wrapper. */
  stepIconClass?: string;
  /** Additional class for the step label. */
  stepLabelClass?: string;
  /** Additional class for the step detail. */
  stepDetailClass?: string;
  /** Additional class for the status text. */
  stepStatusClass?: string;
  /** Additional class for the step duration. */
  stepDurationClass?: string;
};

const statusLabels: Record<TraceStatus, string> = {
  pending: "Pending",
  running: "Running",
  complete: "Complete",
  error: "Error",
  skipped: "Skipped",
};

const statusTones: Record<TraceStatus, string> = {
  pending: "text-muted",
  running: "text-info",
  complete: "text-success",
  error: "text-danger",
  skipped: "text-muted",
};

function StatusIcon(props: { status: TraceStatus }) {
  return (
    <Switch fallback={<CircleDashed size={14} aria-hidden="true" class={statusTones.pending} />}>
      <Match when={props.status === "running"}>
        <LoaderCircle size={14} aria-hidden="true" class={`${statusTones.running} animate-spin motion-reduce:animate-none`} />
      </Match>
      <Match when={props.status === "complete"}>
        <CircleCheck size={14} aria-hidden="true" class={statusTones.complete} />
      </Match>
      <Match when={props.status === "error"}>
        <CircleAlert size={14} aria-hidden="true" class={statusTones.error} />
      </Match>
      <Match when={props.status === "skipped"}>
        <CircleSlash size={14} aria-hidden="true" class={statusTones.skipped} />
      </Match>
    </Switch>
  );
}

export function Trace(props: TraceProps) {
  return (
    <Collapsible defaultOpen={props.defaultOpen} class={`rounded-lg border border-border bg-surface shadow-card ${props.class ?? ""}`}>
      <CollapsibleTrigger class={`group px-3 py-2 ${props.triggerClass ?? ""}`}>
        <span class={`min-w-0 flex-1 [overflow-wrap:anywhere] ${props.titleClass ?? ""}`}>{props.title ?? "Execution trace"}</span>
        <span class="flex min-w-0 items-center gap-2">
          <Show when={props.summary}>
            <span class={`min-w-0 truncate text-xs font-normal text-muted ${props.summaryClass ?? ""}`}>{props.summary}</span>
          </Show>
          <ChevronDown
            size={14}
            aria-hidden="true"
            class={`shrink-0 text-muted transition-transform duration-[var(--aui-duration-quick)] ease-[var(--aui-ease)] motion-reduce:transition-none group-data-[state=open]:rotate-180 ${props.chevronClass ?? ""}`}
          />
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent class={`border-t border-border px-3 py-2 ${props.contentClass ?? ""}`}>
        <ol class={`grid gap-1 ${props.listClass ?? ""}`}>
          <For each={props.steps}>
            {(step) => (
              <li class={`flex min-w-0 flex-wrap items-start gap-x-2 gap-y-1 py-1 ${props.stepClass ?? ""}`}>
                <span class={`mt-0.5 flex shrink-0 items-center justify-center ${props.stepIconClass ?? ""}`}>
                  <StatusIcon status={step.status} />
                </span>
                <span class="grid min-w-0 flex-1 gap-0.5">
                  <span class={`text-base text-ink [overflow-wrap:anywhere] ${props.stepLabelClass ?? ""}`}>{step.label}</span>
                  <Show when={step.detail}>
                    <span class={`text-sm text-muted [overflow-wrap:anywhere] ${props.stepDetailClass ?? ""}`}>{step.detail}</span>
                  </Show>
                </span>
                <span class="ml-auto flex shrink-0 items-center gap-2 pt-0.5">
                  <span class={`text-xs ${statusTones[step.status]} ${props.stepStatusClass ?? ""}`}>{statusLabels[step.status]}</span>
                  <Show when={step.duration}>
                    <span class={`font-mono text-xs text-muted ${props.stepDurationClass ?? ""}`}>{step.duration}</span>
                  </Show>
                </span>
              </li>
            )}
          </For>
        </ol>
      </CollapsibleContent>
    </Collapsible>
  );
}
