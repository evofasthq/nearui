import { createMemo, createSignal, For, Show } from "solid-js";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MessageCircleQuestionMark,
  MessageSquare,
  SkipForward,
  X,
} from "@lucide/solid";
import { Button } from "../ui/button/Button";
import { InputGroup } from "../ui/input-group/InputGroup";
import {
  answeredOnly,
  emptyDraft,
  isAnswered,
  isComplete,
  setNotes,
  toggleChoice,
  type QuestionDraft,
} from "./questions";
import type { QuestionRequest } from "./types";
import "./question-panel.css";

export type QuestionPanelProps = {
  request: QuestionRequest;
  /** Every question answered. */
  onAnswer: (answers: Record<string, { labels: string[]; notes?: string }>) => void;
  onCancel: () => void;
  /** Plan mode only. */
  onChat?: () => void;
  /** Plan mode only. */
  onSkip?: () => void;
  class?: string;
  /** Extra classes for the question counter row. */
  headClass?: string;
  /** Extra classes for the current question area. */
  bodyClass?: string;
  /** Extra classes for the question prompt. */
  promptClass?: string;
  /** Extra classes for every choice button. */
  choiceClass?: string;
  /** Extra classes for the free-text answer field. */
  notesClass?: string;
  /** Extra classes for the action row. */
  footClass?: string;
};

/**
 * Answer surface for a parked `ask_user_question` request.
 *
 * One question is shown at a time: a questionnaire can ask several, and
 * stacking them forces the reader to scan everything before answering
 * anything. Back and Next move between them; the draft survives the move,
 * so an answer can be revised after seeing a later question.
 *
 * The shell stays on the repo card convention (neutral border, surface);
 * the picked choice uses --aui-primary like the repo radio/checkbox.
 * Hosts remount per request (key on `toolCallId`) so a new questionnaire
 * starts from an empty draft.
 */
export function QuestionPanel(props: QuestionPanelProps) {
  const [draft, setDraft] = createSignal<QuestionDraft>(emptyDraft(props.request.questions));
  const [index, setIndex] = createSignal(0);
  const [submitted, setSubmitted] = createSignal(false);

  const total = createMemo(() => props.request.questions.length);
  const current = createMemo(() => props.request.questions[index()]);
  const isFirst = createMemo(() => index() === 0);
  const isLast = createMemo(() => index() === total() - 1);
  const complete = createMemo(() => isComplete(draft(), props.request.questions));
  const answered = createMemo(
    () => props.request.questions.filter((q) => isAnswered(draft(), q)).length,
  );
  const answeredSoFar = createMemo(() =>
    props.request.questions.slice(0, index() + 1).every((question) => isAnswered(draft(), question)),
  );

  const submit = () => {
    if (!complete()) return;
    setSubmitted(true);
    props.onAnswer(answeredOnly(draft(), props.request.questions));
  };

  const next = () => {
    if (!isLast()) setIndex((n) => n + 1);
  };

  const back = () => {
    if (!isFirst()) setIndex((n) => n - 1);
  };

  return (
    <div class={`ds-question-panel ${props.class ?? ""}`} role="group" aria-label="Agent question">
      <div class={`ds-question-panel__head ${props.headClass ?? ""}`}>
        <MessageCircleQuestionMark class="ds-question-panel__head-icon" size={14} stroke-width={1.9} aria-hidden="true" />
        <p class="ds-question-panel__head-label">
          <Show when={total() === 1} fallback={`Question ${index() + 1} of ${total()}`}>
            The agent is asking a question
          </Show>
        </p>
        <Show when={props.request.mode === "plan"}>
          <span class="ds-question-panel__mode">plan</span>
        </Show>
        <Show
          when={total() > 1}
          fallback={
            <span class="ds-question-panel__count tabular">
              {answered()}/{total()}
            </span>
          }
        >
          <span
            class="ds-question-panel__ticks"
            role="img"
            aria-label={`${answered()} of ${total()} answered`}
          >
            <For each={props.request.questions}>
              {(question, position) => (
                <span
                  class={`ds-question-panel__tick ${
                    isAnswered(draft(), question)
                      ? "ds-question-panel__tick--answered"
                      : position() === index()
                        ? "ds-question-panel__tick--current"
                        : ""
                  }`}
                  aria-hidden="true"
                />
              )}
            </For>
          </span>
        </Show>
      </div>

      <Show when={current()}>
        {(question) => (
          <div class={`ds-question-panel__body ${props.bodyClass ?? ""}`}>
            <p class={`ds-question-panel__prompt ${props.promptClass ?? ""}`}>{question().question}</p>

            <div class="ds-question-panel__choices" role="group" aria-label={`Choices for: ${question().question}`}>
              <For each={question().choices}>
                {(choice) => {
                  const picked = createMemo(
                    () => draft()[question().question]?.labels.includes(choice.label) ?? false,
                  );
                  return (
                    <button
                      type="button"
                      class={`ds-question-panel__choice ${picked() ? "ds-question-panel__choice--picked" : ""} ${props.choiceClass ?? ""}`}
                      aria-pressed={picked() ? "true" : "false"}
                      onClick={() => setDraft((d) => toggleChoice(d, question(), choice.label))}
                    >
                      <span
                        class={`ds-question-panel__marker ${question().multiSelect ? "ds-question-panel__marker--square" : "ds-question-panel__marker--round"} ${picked() ? "ds-question-panel__marker--picked" : ""}`}
                        aria-hidden="true"
                      >
                        <Show when={picked()}>
                          <Check size={10} stroke-width={2.4} />
                        </Show>
                      </span>
                      <span class="ds-question-panel__choice-text">
                        <span class="ds-question-panel__choice-label">{choice.label}</span>
                        <Show when={choice.description}>
                          <span class="ds-question-panel__choice-description">{choice.description}</span>
                        </Show>
                      </span>
                    </button>
                  );
                }}
              </For>
            </div>

            <InputGroup
              value={draft()[question().question]?.notes ?? ""}
              placeholder="Other - type an answer"
              aria-label={`Other answer for: ${question().question}`}
              class={`ds-question-panel__notes ${props.notesClass ?? ""}`}
              inputClass="ds-question-panel__notes-input"
              onInput={(event) =>
                setDraft((d) => setNotes(d, question(), (event.currentTarget as HTMLInputElement).value))
              }
            />
          </div>
        )}
      </Show>

      <div class={`ds-question-panel__foot ${props.footClass ?? ""}`}>
        <Show when={!isFirst()}>
          <Button variant="secondary" size="sm" class="ds-question-panel__foot-button" onClick={back}>
            <ArrowLeft size={12} stroke-width={2} aria-hidden="true" />
            Back
          </Button>
        </Show>

        <Show
          when={isLast()}
          fallback={
            <Button
              size="sm"
              class="ds-question-panel__foot-button"
              disabled={!answeredSoFar()}
              title={answeredSoFar() ? undefined : "Answer this question to continue"}
              onClick={next}
            >
              Next
              <ArrowRight size={12} stroke-width={2} aria-hidden="true" />
            </Button>
          }
        >
          <Button
            size="sm"
            class="ds-question-panel__foot-button"
            disabled={!complete() || submitted()}
            title={complete() ? undefined : "Answer every question to continue"}
            onClick={submit}
          >
            <Check size={12} stroke-width={2} aria-hidden="true" />
            Accept
          </Button>
        </Show>

        <Button variant="secondary" size="sm" class="ds-question-panel__foot-button" onClick={props.onCancel}>
          <X size={12} stroke-width={2} aria-hidden="true" />
          Cancel
        </Button>

        <Show when={props.request.mode === "plan"}>
          <Show when={props.onChat}>
            <Button variant="ghost" size="sm" class="ds-question-panel__foot-button" onClick={() => props.onChat?.()}>
              <MessageSquare size={12} stroke-width={2} aria-hidden="true" />
              Chat about this
            </Button>
          </Show>
          <Show when={props.onSkip}>
            <Button variant="ghost" size="sm" class="ds-question-panel__foot-button" onClick={() => props.onSkip?.()}>
              <SkipForward size={12} stroke-width={2} aria-hidden="true" />
              Skip interview
            </Button>
          </Show>
        </Show>
      </div>
    </div>
  );
}
