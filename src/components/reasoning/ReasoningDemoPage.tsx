import { createSignal } from "solid-js";
import { Page, Section } from "../docs/Doc";
import { Reasoning } from "./Reasoning";
import { ChainOfThought, type ChainOfThoughtStep } from "./ChainOfThought";

const STEPS = (active: boolean): ChainOfThoughtStep[] => [
  {
    id: "inspect",
    title: "Inspect the request",
    status: "complete",
    description: "Find the intent and the files involved before changing anything.",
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
    status: active ? "active" : "complete",
    description: active
      ? "Deciding which states the components own and which stay with the consumer."
      : "Reasoning and chain-of-thought surfaces share one scoped stylesheet.",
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
    status: active ? "pending" : "complete",
    description: "Check streaming, completed, keyboard access, and reduced motion.",
  },
];

export default function ReasoningDemoPage() {
  const [reasoningStatus, setReasoningStatus] = createSignal<"streaming" | "completed">("streaming");
  const [stepsActive, setStepsActive] = createSignal(true);

  return (
    <Page
      title="Reasoning"
      lede="Reasoning and chain-of-thought surfaces with real streaming and completed states, expandable content, and structured steps."
    >
      <Section
        title="Reasoning"
        note="A reasoning panel auto-opens while streaming. The trigger is a real button; the panel reports its busy state until the run completes."
      >
        <div class="space-y-3 rounded-lg border border-border bg-surface p-5">
          <Reasoning
            status={reasoningStatus()}
            duration={reasoningStatus() === "completed" ? 4 : undefined}
          >
            <p class="m-0 text-base text-muted">
              The request is about a small ruleset, so the reply should stay close to the existing
              composer and message surfaces. I will keep the new CSS scoped and read every layout
              value from the token layer.
            </p>
          </Reasoning>
          <button
            type="button"
            class="ds-ring cursor-pointer rounded-md border border-control-border bg-surface px-3 py-1.5 text-base text-ink hover:bg-subtle"
            onClick={() => setReasoningStatus((value) => (value === "streaming" ? "completed" : "streaming"))}
          >
            {reasoningStatus() === "streaming" ? "Finish the run" : "Stream again"}
          </button>
        </div>
      </Section>

      <Section
        title="Chain of thought"
        note="Steps carry pending, active, complete, or error. Only steps with details get a toggle, and every toggle is a keyboard-focusable button."
      >
        <div class="rounded-lg border border-border bg-surface p-5">
          <ChainOfThought
            steps={STEPS(stepsActive())}
            status={stepsActive() ? "streaming" : "completed"}
          />
          <button
            type="button"
            class="ds-ring mt-4 cursor-pointer rounded-md border border-control-border bg-surface px-3 py-1.5 text-base text-ink hover:bg-subtle"
            onClick={() => setStepsActive((value) => !value)}
          >
            {stepsActive() ? "Complete the steps" : "Restart the steps"}
          </button>
        </div>
      </Section>

      <Section title="API">
        <ul class="space-y-2 text-base text-ink">
          <li><code class="font-mono text-sm">Reasoning</code> takes content, status, duration, and controlled or default open state.</li>
          <li><code class="font-mono text-sm">ChainOfThought</code> takes structured steps with status, description, and optional details.</li>
        </ul>
      </Section>
    </Page>
  );
}
