import { createSignal, For, Show } from "solid-js";
import { Page, Section } from "../docs/Doc";
import { Button } from "../ui/button/Button";
import { QuestionPanel, type QuestionRequest } from "@nearui/solid/question-panel";

const SINGLE: QuestionRequest = {
  toolCallId: "call_single",
  questions: [
    {
      question: "Which package manager should the workspace use?",
      multiSelect: false,
      choices: [
        { label: "pnpm", description: "Strict node_modules, fast installs." },
        { label: "npm", description: "Default registry client, no extra tooling." },
        { label: "bun", description: "Single binary runner and installer." },
      ],
    },
  ],
  mode: "default",
};

const MULTI: QuestionRequest = {
  toolCallId: "call_multi",
  questions: [
    {
      question: "Which checks should run before this ships?",
      multiSelect: true,
      choices: [
        { label: "Type check", description: "tsc --noEmit across the workspace." },
        { label: "Unit tests", description: "Fast suite only; no network." },
        { label: "Visual review", description: "Light and dark screenshots." },
      ],
    },
    {
      question: "Where should the summary be posted?",
      multiSelect: false,
      choices: [
        { label: "Pull request", description: "Appended to the PR description." },
        { label: "Chat only", description: "Nothing written back." },
      ],
    },
  ],
  mode: "plan",
};

const REQUESTS = [
  { id: "single", label: "Single question", request: SINGLE },
  { id: "multi-plan", label: "Multi-select + plan mode", request: MULTI },
];

export function QuestionPanelDemo() {
  const [activeId, setActiveId] = createSignal("single");
  const [run, setRun] = createSignal(0);
  const [result, setResult] = createSignal("");
  const request = () => REQUESTS.find((r) => r.id === activeId())!.request;

  const reset = (id: string) => {
    setActiveId(id);
    setRun((n) => n + 1);
    setResult("");
  };

  return (
    <Page
      title="Question panel"
      lede="Answer surface for a parked agent question: one question at a time, draft survives navigation."
    >
      <Section title="Question panel" note="Accept stays disabled until every question is answered. Cancelling or restarting remounts with an empty draft. Single-select choices behave as a radiogroup: arrow keys move and select, Home/End jump, and Next/Back focus the new prompt.">
        <div class="space-y-4">
          <div class="flex flex-wrap gap-2">
            <For each={REQUESTS}>
              {(item) => (
                <Button
                  variant={activeId() === item.id ? "primary" : "secondary"}
                  size="sm"
                  aria-pressed={activeId() === item.id ? "true" : "false"}
                  onClick={() => reset(item.id)}
                >
                  {item.label}
                </Button>
              )}
            </For>
          </div>

          {/* Key on toolCallId + run so a new request remounts with an empty draft. */}
          <Show keyed when={{ id: request().toolCallId, run: run() }}>
            {(key) => (
              <QuestionPanel
                request={request()}
                onAnswer={(answers) => setResult(JSON.stringify(answers, null, 2))}
                onCancel={() => setResult("Cancelled by the reader.")}
                onChat={() => setResult("Chat about this requested (plan mode).")}
                onSkip={() => setResult("Interview skipped (plan mode).")}
              />
            )}
          </Show>

          <Show when={result()}>
            <pre class="overflow-auto rounded-md border border-border bg-subtle p-3 font-mono text-xs text-muted">
              {result()}
            </pre>
          </Show>
        </div>
      </Section>
      <Section title="API">
        <p class="text-base text-ink">
          <code>QuestionPanel</code>: request, onAnswer, onCancel, onChat?, onSkip?. Draft helpers:{" "}
          <code>emptyDraft</code>, <code>toggleChoice</code>, <code>setNotes</code>,{" "}
          <code>isAnswered</code>, <code>isComplete</code>, <code>answeredOnly</code>.
        </p>
      </Section>
    </Page>
  );
}
