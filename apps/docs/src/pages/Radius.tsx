import { For } from "solid-js";
import { Page, Section, TokenName } from "../components/docs/Doc";
import { radii } from "../design/tokens";

export default function Radius() {
  return (
    <Page
      title="Radius"
      lede="Three steps, all on the same curve. Nested corners get the parent radius minus the padding, never a second arbitrary value."
    >
      <Section title="Steps">
        <div class="grid gap-3 sm:grid-cols-3">
          <For each={radii}>
            {(radius) => (
              <div class="space-y-2">
                <div
                  class="flex h-24 items-end justify-start border border-border bg-subtle p-3"
                  style={{ "border-radius": `var(${radius.token})` }}
                >
                  <span class="font-mono text-xs text-muted">{radius.value}</span>
                </div>
                <div class="text-base text-ink">{radius.name}</div>
                <TokenName token={radius.token} />
                <p class="text-sm text-muted">{radius.usage}</p>
              </div>
            )}
          </For>
        </div>
      </Section>
    </Page>
  );
}