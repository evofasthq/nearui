import { For } from "solid-js";
import { Page, Section, TokenName } from "../components/docs/Doc";
import { shadows } from "../design/tokens";

export default function Shadows() {
  return (
    <Page
      title="Shadows"
      lede="A shadow is a hairline plus a contact shadow, not a blur. Two steps: something resting, something floating."
    >
      <Section title="Steps">
        <div class="grid gap-6 rounded-lg bg-subtle p-6 sm:grid-cols-2">
          <For each={shadows}>
            {(shadow) => (
              <div class="space-y-3">
                <div
                  class="h-24 rounded-lg bg-overlay"
                  style={{ "box-shadow": `var(${shadow.token})` }}
                />
                <div class="text-base text-ink">{shadow.name}</div>
                <TokenName token={shadow.token} />
                <p class="text-sm text-muted">{shadow.usage}</p>
                <p class="font-mono text-xs text-muted">{shadow.value}</p>
              </div>
            )}
          </For>
        </div>
      </Section>
    </Page>
  );
}