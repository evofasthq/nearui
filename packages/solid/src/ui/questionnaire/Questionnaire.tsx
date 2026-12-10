import { createSignal, createUniqueId, For, Show } from "solid-js";
import { Button } from "../button/Button";
import { Checkbox } from "../checkbox/Checkbox";
import { Radio } from "../radio/Radio";

export type QuestionnaireOption = {
  value: string;
  label: string;
  description?: string;
};

export type QuestionnaireQuestion = {
  id: string;
  prompt: string;
  description?: string;
  options: QuestionnaireOption[];
  /** Renders checkboxes instead of radios. */
  multiple?: boolean;
  /** Defaults to true; required questions must be answered before submitting. */
  required?: boolean;
};

export type QuestionnaireProps = {
  title?: string;
  description?: string;
  questions: QuestionnaireQuestion[];
  submitLabel?: string;
  /** Shown while a required question is still unanswered after interaction. */
  validationMessage?: string;
  onSubmit: (answers: Record<string, string[]>) => void;
  class?: string;
  /** Additional class for the title and description block. */
  headerClass?: string;
  /** Additional class for the title. */
  titleClass?: string;
  /** Additional class for the description. */
  descriptionClass?: string;
  /** Additional class for each question fieldset. */
  questionClass?: string;
  /** Additional class for each question prompt. */
  legendClass?: string;
  /** Additional class for each question description. */
  questionDescriptionClass?: string;
  /** Additional class for the group of options under a question. */
  optionsClass?: string;
  /** Additional class for the validation message. */
  validationClass?: string;
  /** Additional class for the submit row. */
  actionsClass?: string;
  /** Additional class for the submit button. */
  submitClass?: string;
};

export function Questionnaire(props: QuestionnaireProps) {
  const base = createUniqueId();
  const validationId = `${base}-validation`;
  const [answers, setAnswers] = createSignal<Record<string, string[]>>({});
  const [interacted, setInteracted] = createSignal<Record<string, boolean>>({});

  const selected = (questionId: string) => answers()[questionId] ?? [];

  const isRequired = (question: QuestionnaireQuestion) => question.required !== false;
  const missing = () => props.questions.filter((question) => isRequired(question) && selected(question.id).length === 0);
  const complete = () => missing().length === 0;
  const touchedAny = () => Object.values(interacted()).some(Boolean);

  function choose(question: QuestionnaireQuestion, value: string) {
    setInteracted((previous) => ({ ...previous, [question.id]: true }));
    setAnswers((previous) => {
      const current = previous[question.id] ?? [];
      if (!question.multiple) return { ...previous, [question.id]: [value] };
      return {
        ...previous,
        [question.id]: current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
      };
    });
  }

  return (
    <form
      class={`grid gap-4 rounded-lg border border-border bg-surface p-4 shadow-card ${props.class ?? ""}`}
      aria-label={props.title ?? "Questionnaire"}
      novalidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!complete()) return;
        props.onSubmit({ ...answers() });
      }}
    >
      <Show when={props.title || props.description}>
        <header class={`grid gap-0.5 ${props.headerClass ?? ""}`}>
          <Show when={props.title}>
            <h3 class={`text-md font-medium text-ink [overflow-wrap:anywhere] ${props.titleClass ?? ""}`}>{props.title}</h3>
          </Show>
          <Show when={props.description}>
            <p class={`text-sm text-muted [overflow-wrap:anywhere] ${props.descriptionClass ?? ""}`}>{props.description}</p>
          </Show>
        </header>
      </Show>

      <For each={props.questions}>
        {(question) => {
          const invalid = () => Boolean(interacted()[question.id]) && isRequired(question) && selected(question.id).length === 0;

          return (
            <fieldset
              class={`grid min-w-0 gap-2 border-0 p-0 ${props.questionClass ?? ""}`}
              aria-invalid={(invalid()) ? "true" : undefined}
            >
              <legend class={`min-w-0 p-0 text-base font-medium text-ink [overflow-wrap:anywhere] ${props.legendClass ?? ""}`}>
                {question.prompt}
                <Show when={isRequired(question)}>
                  <span class="text-danger" aria-hidden="true"> *</span>
                  <span class="sr-only"> (required)</span>
                </Show>
              </legend>
              <Show when={question.description}>
                <p class={`text-sm text-muted [overflow-wrap:anywhere] ${props.questionDescriptionClass ?? ""}`}>{question.description}</p>
              </Show>
              <div class={`grid min-w-0 gap-2 pl-0.5 ${props.optionsClass ?? ""}`}>
                <For each={question.options}>
                  {(option) => {
                    const checked = () => selected(question.id).includes(option.value);
                    return question.multiple ? (
                      <Checkbox
                        name={question.id}
                        value={option.value}
                        checked={checked()}
                        label={option.label}
                        description={option.description}
                        onChange={() => choose(question, option.value)}
                      />
                    ) : (
                      <Radio
                        name={question.id}
                        value={option.value}
                        checked={checked()}
                        label={option.label}
                        description={option.description}
                        onChange={() => choose(question, option.value)}
                      />
                    );
                  }}
                </For>
              </div>
            </fieldset>
          );
        }}
      </For>

      <Show when={touchedAny() && !complete()}>
        <p id={validationId} role="status" class={`ds-fade-in text-sm text-danger [overflow-wrap:anywhere] ${props.validationClass ?? ""}`}>
          {props.validationMessage ?? "Answer every required question before sending."}
        </p>
      </Show>

      <div class={`flex flex-wrap items-center justify-end gap-2 ${props.actionsClass ?? ""}`}>
        <Button class={props.submitClass} type="submit" disabled={!complete()} aria-describedby={touchedAny() && !complete() ? validationId : undefined}>
          {props.submitLabel ?? "Send answers"}
        </Button>
      </div>
    </form>
  );
}
