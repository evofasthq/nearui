import { For } from "solid-js";
import { Page, Section } from "../components/docs/Doc";
import { controlHeights, spacingSteps } from "../design/tokens";

export default function Spacing() {
  return (
    <Page
      title="Spacing"
      lede="A 2px grid. Gaps are 4, 6 or 8; padding is 12 or 16. An odd step exists only where an edge would look off by a pixel."
    >
      <Section title="Steps">
        <div class="divide-y divide-border rounded-lg border border-border">
          <For each={spacingSteps}>
            {(step) => (
              <div class="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3 sm:grid-cols-[4rem_4rem_1fr]">
                <span class="font-mono text-sm text-ink">{step.value}</span>
                <span class="font-mono text-xs text-muted">{step.rem}</span>
                <span class="col-span-2 flex min-w-0 items-center gap-3 sm:col-span-1">
                  <span class="h-2 shrink-0 bg-ink" style={{ width: step.value }} />
                  <span class="text-sm text-muted">{step.usage}</span>
                </span>
              </div>
            )}
          </For>
        </div>
      </Section>

      <Section
        title="Control heights"
        note="Buttons, fields, selects and segmented controls share three heights, so a row of them lines up."
      >
        <div class="flex flex-wrap items-end gap-4">
          <For each={controlHeights}>
            {(control) => (
              <div class="space-y-2">
                <button
                  type="button"
                  class="ds-ring rounded-md border border-border-strong bg-surface px-3 text-base text-ink shadow-card transition-colors duration-(--aui-duration-instant) hover:bg-subtle"
                  style={{ height: control.value }}
                >
                  {control.name}
                </button>
                <div class="text-sm text-muted">
                  {control.value} · {control.usage}
                </div>
              </div>
            )}
          </For>
        </div>
        <p class="text-sm text-muted">
          On touch screens every control grows to at least 32–40px and its text to 16px, so a
          phone never zooms into a field.
        </p>
      </Section>
    </Page>
  );
}