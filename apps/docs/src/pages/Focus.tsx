import { For } from "solid-js";
import { Page, Section, SpecRow } from "../components/docs/Doc";
import { focusRules } from "../design/tokens";

export default function Focus() {
  return (
    <Page
      title="Focus"
      lede="One ring everywhere, so a keyboard user always finds the same mark. Only for the keyboard — a click never shows it."
    >
      <Section title="The ring">
        <div class="divide-y divide-border rounded-lg border border-border">
          <For each={focusRules}>
            {(rule) => <SpecRow label={rule.name} value={rule.value} note={rule.note} />}
          </For>
        </div>
      </Section>

      <Section title="In place" note="Tab through these; clicking shows nothing.">
        <div class="flex flex-wrap items-center gap-3">
          <button
            type="button"
            class="ds-ring h-7 rounded-md bg-primary px-3 text-base text-on-primary"
          >
            Primary
          </button>
          <button
            type="button"
            class="ds-ring h-7 rounded-md border border-border-strong bg-surface px-3 text-base text-ink"
          >
            Secondary
          </button>
          <a href="#" class="ds-ring rounded-sm px-1 text-base text-ink underline underline-offset-4">
            A link
          </a>
        </div>

        <div class="overflow-hidden rounded-lg border border-border">
          <div class="ds-ring-inside flex h-9 items-center gap-3 bg-surface px-3 text-base text-ink">
            <span class="text-muted">↑</span> A row inside a scroller uses the inside ring
          </div>
        </div>

        <div class="space-y-1">
          <input
            class="h-7 w-full rounded-md border border-border bg-surface px-2 text-base text-ink outline-none placeholder:text-placeholder"
            placeholder="Text fields get no ring"
          />
          <p class="text-sm text-muted">Typing already shows where you are.</p>
        </div>
      </Section>
    </Page>
  );
}