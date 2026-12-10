import { createSignal, createUniqueId, For, Match, Show, Switch } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Brain, Check, ChevronDown, CircleAlert, CircleDashed, LoaderCircle } from "@lucide/solid";
import { createDisclosure } from "./utils";
import "./reasoning.css";

export type ChainOfThoughtStepStatus = "pending" | "active" | "complete" | "error";

export type ChainOfThoughtImage = {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
};

export type ChainOfThoughtStep = {
  id: string;
  title: string;
  /** Short supporting copy, shown below the title. */
  description?: JSX.Element;
  /** Optional expanded content. When present the step gets a details toggle. */
  details?: JSX.Element;
  status?: ChainOfThoughtStepStatus;
  defaultOpen?: boolean;
  /** Source chips shown below the title, e.g. search hostnames. */
  searchResults?: string[];
  /** Supporting image with an optional caption. */
  image?: ChainOfThoughtImage;
};

export type ChainOfThoughtProps = {
  steps: ChainOfThoughtStep[];
  /** Visible heading and default accessible name. */
  title?: string;
  /** Accessible name override for the whole block. */
  label?: string;
  /** Overall run state, shown beside the heading. */
  status?: "streaming" | "completed";
  /** Controlled open state for the step list. */
  open?: boolean;
  /** Starting open state when uncontrolled. Defaults to closed. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  class?: string;
  onStepOpenChange?: (id: string, open: boolean) => void;
  /** Extra classes for the heading trigger. */
  headerClass?: string;
  /** Extra classes for the step list panel. */
  panelClass?: string;
  /** Extra classes for every step list item. */
  stepClass?: string;
  /** Extra classes for every step body. */
  stepBodyClass?: string;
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
  const panelId = `${base}-panel`;
  const [openSteps, setOpenSteps] = createSignal<Record<string, boolean>>({});
  const heading = () => props.title ?? "Chain of Thought";
  const isStepOpen = (step: ChainOfThoughtStep) => openSteps()[step.id] ?? step.defaultOpen ?? false;

  const { isOpen, toggle } = createDisclosure({
    open: () => props.open,
    defaultOpen: props.defaultOpen ?? false,
    onOpenChange: (open) => props.onOpenChange?.(open),
  });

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
      data-open={isOpen() ? "" : undefined}
    >
      <button
        type="button"
        class={`ds-ring aui-cot__header ${props.headerClass ?? ""}`}
        aria-expanded={(isOpen() ? "true" : "false")}
        aria-controls={panelId}
        onClick={toggle}
      >
        <Brain class="aui-cot__brain" size={16} aria-hidden="true" />
        <span class="aui-cot__title">{heading()}</span>
        <Show when={props.status}>
          <span class="aui-cot__state" data-status={props.status} role="status">
            <Show when={props.status === "streaming"} fallback={<Check size={12} aria-hidden="true" />}>
              <LoaderCircle class="aui-cot__spinner" size={12} aria-hidden="true" />
            </Show>
            {props.status === "streaming" ? "In progress" : "Complete"}
          </span>
        </Show>
        <ChevronDown class="aui-cot__chevron" size={16} aria-hidden="true" />
      </button>

      <Show when={isOpen()}>
        <div id={panelId} class={`aui-cot__panel ${props.panelClass ?? ""}`} role="region" aria-label={`${heading()} steps`}>
          <ol class="aui-cot__list">
            <For each={props.steps}>
              {(step, index) => {
                const status = () => step.status ?? "pending";
                const detailsId = `${base}-details-${index()}`;
                const open = () => isStepOpen(step);
                return (
                  <li class={`aui-cot__step ${props.stepClass ?? ""}`} data-status={status()}>
                    <span class="aui-cot__rail">
                      <span class="aui-cot__marker" aria-hidden="true">
                        <StepIcon status={status()} />
                      </span>
                    </span>

                    <div class={`aui-cot__body ${props.stepBodyClass ?? ""}`}>
                      <Show
                        when={step.details !== undefined}
                        fallback={
                          <div class="aui-cot__step-head">
                            <span class="aui-cot__step-title">{step.title}</span>
                            <span class="aui-cot__sr-only">{STATUS_LABEL[status()]}</span>
                          </div>
                        }
                      >
                        <button
                          type="button"
                          class="ds-ring aui-cot__step-toggle"
                          aria-expanded={(open() ? "true" : "false")}
                          aria-controls={detailsId}
                          onClick={() => toggleStep(step)}
                        >
                          <span class="aui-cot__step-title">{step.title}</span>
                          <span class="aui-cot__sr-only">{STATUS_LABEL[status()]}</span>
                          <ChevronDown class="aui-cot__step-chevron" size={12} aria-hidden="true" />
                        </button>
                      </Show>

                      <Show when={step.description !== undefined}>
                        <div class="aui-cot__description">{renderStepText(step.description!)}</div>
                      </Show>

                      <Show when={step.searchResults?.length}>
                        <ul class="aui-cot__search-results" aria-label={`${step.title} sources`}>
                          <For each={step.searchResults ?? []}>
                            {(result) => <li class="aui-cot__search-result">{result}</li>}
                          </For>
                        </ul>
                      </Show>

                      <Show when={step.image}>
                        {(image) => (
                          <figure class="aui-cot__image">
                            <div class="aui-cot__image-frame">
                              <img
                                src={image().src}
                                alt={image().alt}
                                width={image().width}
                                height={image().height}
                                loading="lazy"
                              />
                            </div>
                            <Show when={image().caption}>
                              <figcaption class="aui-cot__image-caption">{image().caption}</figcaption>
                            </Show>
                          </figure>
                        )}
                      </Show>

                      <Show when={open() && step.details !== undefined}>
                        <div
                          id={detailsId}
                          class="aui-cot__details"
                          role="group"
                          aria-label={`${step.title} details`}
                        >
                          {renderStepText(step.details!)}
                        </div>
                      </Show>
                    </div>
                  </li>
                );
              }}
            </For>
          </ol>
        </div>
      </Show>
    </section>
  );
}
