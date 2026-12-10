import { createSignal, For } from "solid-js";
import { Page, Section } from "../docs/Doc";
import { Button } from "../ui/button/Button";
import { ContextMeter } from "./ContextMeter";
import type { ContextUsage } from "./types";

const BASE: ContextUsage = {
  used: 84_200,
  limit: 262_144,
  percent: 32,
  systemPromptTokens: 12_400,
  toolDefinitionsTokens: 8_100,
  toolDefinitionsCount: 14,
  messageTokens: 58_300,
  messageCount: 42,
  turnCount: 7,
  toolCallCount: 19,
  compactionCount: 0,
  freeTokens: 177_944,
  autoCompactThresholdPercent: 92,
  categories: [
    { label: "Skills", tokens: 3_100, detail: "3 loaded" },
    { label: "MCP servers", tokens: 2_300, detail: "2 servers" },
  ],
};

const SAMPLES: { id: string; label: string; usage: ContextUsage }[] = [
  { id: "mid", label: "Mid-session (32%)", usage: BASE },
  { id: "warn", label: "Past warning (78%)", usage: { ...BASE, used: 204_100, percent: 78, messageTokens: 178_400, messageCount: 210, turnCount: 31, toolCallCount: 96, freeTokens: 58_044 } },
  { id: "danger", label: "Near limit (94%)", usage: { ...BASE, used: 246_400, percent: 94, messageTokens: 220_700, messageCount: 318, turnCount: 47, toolCallCount: 141, compactionCount: 1, freeTokens: 15_744 } },
  {
    id: "unknown",
    label: "Unknown (0-token window)",
    usage: {
      used: 0,
      limit: 0,
      percent: 0,
      systemPromptTokens: 0,
      toolDefinitionsTokens: 0,
      toolDefinitionsCount: 0,
      messageTokens: 0,
      messageCount: 0,
      turnCount: 0,
      toolCallCount: 0,
      compactionCount: 0,
      freeTokens: 0,
      autoCompactThresholdPercent: 92,
      categories: [],
    },
  },
];

export function ContextMeterDemo() {
  const [activeId, setActiveId] = createSignal("mid");
  const [opens, setOpens] = createSignal(0);
  const usage = () => SAMPLES.find((s) => s.id === activeId())?.usage ?? BASE;

  return (
    <Page
      title="Context meter"
      lede="Composer ring with a hover panel: headline figure, 100-cell matrix, itemized legend and free remainder."
    >
      <Section title="Context meter" note="Hover or focus the ring. Opening fires onOpen so hosts can re-read the exact snapshot.">
        <div class="space-y-4">
          <div class="flex flex-wrap gap-2">
            <For each={SAMPLES}>
              {(sample) => (
                <Button
                  variant={activeId() === sample.id ? "primary" : "secondary"}
                  size="sm"
                  aria-pressed={activeId() === sample.id ? "true" : "false"}
                  onClick={() => setActiveId(sample.id)}
                >
                  {sample.label}
                </Button>
              )}
            </For>
          </div>
          <div class="flex items-center gap-3">
            <ContextMeter usage={usage()} onOpen={() => setOpens((n) => n + 1)} />
            <p class="text-sm text-muted">
              Panel opened {opens()} {opens() === 1 ? "time" : "times"}.
            </p>
          </div>
          <p class="text-sm text-muted">
            Warn colour starts at the earlier of the reader threshold (80%) and the agent
            auto-compact point (92%); danger starts past 90%.
          </p>
        </div>
      </Section>
      <Section title="API">
        <p class="text-base text-ink">
          <code>ContextMeter</code>: usage, onOpen, thresholdPercent, tones. Helpers:{" "}
          <code>contextRows</code>, <code>contextCells</code>, <code>formatTokens</code>,{" "}
          <code>formatPercent</code>.
        </p>
      </Section>
    </Page>
  );
}
