import { createSignal, onCleanup, onSettled } from "solid-js";
import { Page, Section } from "../docs/Doc";
import { Reasoning } from "./Reasoning";
import { ChainOfThought, type ChainOfThoughtStep } from "./ChainOfThought";

const REASONING_TEXT =
  "The request is about a small ruleset, so the reply should stay close to the existing composer and message surfaces. I will keep the new CSS scoped and read every layout value from the token layer.";

const STEP_CONTENT: ChainOfThoughtStep[] = [
  {
    id: "inspect",
    title: "Inspect the request",
    description: "Find the intent and the files involved before changing anything.",
    searchResults: ["github.com", "ui.shadcn.com", "ai-sdk.dev"],
    details: (
      <p>
        The request names two components and one shared token layer. Existing conversation surfaces stay
        untouched.
      </p>
    ),
  },
  {
    id: "shape",
    title: "Shape the component API",
    description: "Deciding which states the components own and which stay with the consumer.",
    details: (
      <ul>
        <li>Open state is controllable, otherwise local.</li>
        <li>Status is data, not a layout branch.</li>
        <li>Details are optional per step.</li>
      </ul>
    ),
  },
  {
    id: "verify",
    title: "Verify the states",
    description: "Check streaming, completed, keyboard access, and reduced motion.",
  },
];

const STREAM_INTERVAL = 28;
const STEP_INTERVAL = 1100;

export default function ReasoningDemoPage() {
  const [reasoningStreaming, setReasoningStreaming] = createSignal(false);
  const [reasoningText, setReasoningText] = createSignal("");
  const [stepProgress, setStepProgress] = createSignal(0);
  const [stepsStreaming, setStepsStreaming] = createSignal(false);
  let reasoningTimer: number | undefined;
  let stepsTimer: number | undefined;

  const startReasoningStream = () => {
    window.clearInterval(reasoningTimer);
    setReasoningText("");
    setReasoningStreaming(true);
    let position = 0;
    reasoningTimer = window.setInterval(() => {
      position = Math.min(position + 3, REASONING_TEXT.length);
      setReasoningText(REASONING_TEXT.slice(0, position));
      if (position === REASONING_TEXT.length) {
        window.clearInterval(reasoningTimer);
        reasoningTimer = undefined;
        setReasoningStreaming(false);
      }
    }, STREAM_INTERVAL);
  };

  const startStepStream = () => {
    window.clearInterval(stepsTimer);
    setStepProgress(0);
    setStepsStreaming(true);
    stepsTimer = window.setInterval(() => {
      setStepProgress((progress) => {
        const next = Math.min(progress + 1, STEP_CONTENT.length);
        if (next === STEP_CONTENT.length) {
          window.clearInterval(stepsTimer);
          stepsTimer = undefined;
          setStepsStreaming(false);
        }
        return next;
      });
    }, STEP_INTERVAL);
  };

  onSettled(() => {
    startReasoningStream();
    startStepStream();
  });
  onCleanup(() => {
    window.clearInterval(reasoningTimer);
    window.clearInterval(stepsTimer);
  });

  const steps = () =>
    STEP_CONTENT.map((step, index) => ({
      ...step,
      status: index < stepProgress() ? "complete" as const
        : index === stepProgress() && stepsStreaming() ? "active" as const
          : "pending" as const,
    }));

  return (
    <Page
      title="Reasoning"
      lede="Reasoning and chain-of-thought surfaces with incremental streaming and completed states, expandable content, and structured steps."
    >
      <Section
        title="Reasoning"
        note="Text arrives incrementally while the model streams. The panel opens during generation, measures elapsed time, then closes one second after completion unless you are still reading, focusing, or selecting inside it."
      >
        <div class="space-y-3 rounded-lg border border-border bg-surface p-5">
          <Reasoning isStreaming={reasoningStreaming()}>
            <p class="m-0 text-base text-muted">{reasoningText()}</p>
          </Reasoning>
          <button
            type="button"
            class="ds-ring cursor-pointer rounded-md border border-control-border bg-surface px-3 py-1.5 text-base text-ink hover:bg-subtle"
            onClick={startReasoningStream}
          >
            {reasoningStreaming() ? "Restart reasoning stream" : "Stream reasoning again"}
          </button>
        </div>
      </Section>

      <Section
        title="Chain of thought"
        note="Steps arrive in sequence: each becomes complete as the next starts, then the run reports completion."
      >
        <div class="rounded-lg border border-border bg-surface p-5">
          <ChainOfThought
            defaultOpen
            steps={steps()}
            status={stepsStreaming() ? "streaming" : "completed"}
          />
          <button
            type="button"
            class="ds-ring mt-4 cursor-pointer rounded-md border border-control-border bg-surface px-3 py-1.5 text-base text-ink hover:bg-subtle"
            onClick={startStepStream}
          >
            {stepsStreaming() ? "Restart step stream" : "Stream steps again"}
          </button>
        </div>
      </Section>

      <Section title="API">
        <ul class="space-y-2 text-base text-ink">
          <li>
            <code class="font-mono text-sm">Reasoning</code> takes streamed content, <code class="font-mono text-sm">isStreaming</code>{" "}
            (or <code class="font-mono text-sm">status</code>), optional duration, and controlled or default open state.
          </li>
          <li>
            <code class="font-mono text-sm">ChainOfThought</code> takes structured steps plus
            <code class="font-mono text-sm">defaultOpen</code>, controlled <code class="font-mono text-sm">open</code>, and
            <code class="font-mono text-sm">onOpenChange</code> for the run.
          </li>
        </ul>
      </Section>
    </Page>
  );
}
