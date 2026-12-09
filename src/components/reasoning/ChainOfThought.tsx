import { createSignal, createUniqueId, For, Match, Show, Switch, type JSX } from "solid-js";
import { Check, ChevronDown, CircleAlert, CircleDashed, LoaderCircle } from "lucide-solid";
import "./reasoning.css";

export type ChainOfThoughtStepStatus = "pending" | "active" | "complete" | "error";

export type ChainOfThoughtStep = {
  id: string;
  title: string;
  /** Short supporting copy, shown below the title. */
  description?: JSX.Element;
  /** Optional expanded content. When present the step gets a details toggle. */
  details?: JSX.Element;
  status?: ChainOfThoughtStepStatus;
  defaultOpen?: boolean;
};

export type ChainOfThoughtProps = {
  steps: ChainOfThoughtStep[];
  /** Visible heading and default accessible name. */
  title?: string;
  /** Accessible name override for the whole list. */
  label?: string;
  /** Overall run state, shown beside the heading. */
  status?: "streaming" | "completed";
  class?: string;
  onStepOpenChange?: (id: string, open: boolean) => void;
};

const STATUS_LABEL: Record<ChainOfThoughtStepStatus, string> = {
  pending: "Pending",
  active: "In progress",
  complete: "Complete",
  error: "Error",
};

function StepIcon(props: { status: ChainOfThoughtStepStatus }) {
  return (
    <Switch fallback={<CircleDashed size={14} />}>
      <Match when={props.status === "complete"}>
        <Check size={14} />
      </Match>
      <Match when={props.status === "active"}>
        <LoaderCircle class="aui-cot__spinner" size={14} />
      </Match>
      <Match when={props.status === "error"}>
        <CircleAlert size={14} />
      </Match>
    </Switch>
  );
}

function renderStepText(value: JSX.Element) {
  return typeof value === "string" ? <p class="aui-cot__text">{value}</p> : value;
}

export function ChainOfThought(props: ChainOfThoughtProps) {
  const base = createUniqueId();
  const [openSteps, setOpenSteps] = createSignal<Record<string, boolean>>({});
  const heading = () => props.title ?? "Chain of thought";
  const isStepOpen = (step: ChainOfThoughtStep) => openSteps()[step.id] ?? step.defaultOpen ?? false;

  const toggleStep = (step: ChainOfThoughtStep) => {
    const next = !isStepOpen(step);
    setOpenSteps((current) => ({ ...current, [step.id]: next }));
    props.onStepOpenChange?.(step.id, next);
  };

  return (
    <section
      class={`aui-cot ${props.class ?? ""}`}
      aria-label={props.label ?? heading()}
      data-status={props.status}
    >
      <header class="aui-cot__header">
        <h4 class="aui-cot__title">{heading()}</h4>
        <Show when={props.status}>
          <span class="aui-cot__state" data-status={props.status} role="status">
            <Show when={props.status === "streaming"} fallback={<Check size={12} aria-hidden="true" />}>
              <LoaderCircle class="aui-cot__spinner" size={12} aria-hidden="true" />
            </Show>
            {props.status === "streaming" ? "In progress" : "Complete"}
          </span>
        </Show>
      </header>

      <ol class="aui-cot__list">
        <For each={props.steps}>
          {(step, index) => {
            const status = () => step.status ?? "pending";
            const detailsId = `${base}-details-${index()}`;
            const open = () => isStepOpen(step);
            return (
              <li class="aui-cot__step" data-status={status()}>
                <span class="aui-cot__rail">
                  <span class="aui-cot__marker" aria-hidden="true">
                    <StepIcon status={status()} />
                  </span>
                </span>

                <div class="aui-cot__body">
                  <div class="aui-cot__step-head">
                    <h5 class="aui-cot__step-title">{step.title}</h5>
                    <span class="aui-cot__sr-only">{STATUS_LABEL[status()]}</span>
                    <Show when={step.details !== undefined}>
                      <button
                        type="button"
                        class="ds-ring aui-cot__details-toggle"
                        aria-expanded={open()}
                        aria-controls={detailsId}
                        onClick={() => toggleStep(step)}
                      >
                        <span>{open() ? "Hide details" : "Details"}</span>
                        <ChevronDown size={12} aria-hidden="true" />
                      </button>
                    </Show>
                  </div>

                  <Show when={step.description !== undefined}>
                    <div class="aui-cot__description">{renderStepText(step.description!)}</div>
                  </Show>

                  <Show when={open() && step.details !== undefined}>
                    <div id={detailsId} class="aui-cot__details" role="group" aria-label={`${step.title} details`}>
                      {renderStepText(step.details!)}
                    </div>
                  </Show>
                </div>
              </li>
            );
          }}
        </For>
      </ol>
    </section>
  );
}
