import { For } from "solid-js";
import { Page, Section, TokenName } from "../components/docs/Doc";
import { durations, easings, patterns } from "../design/tokens";

export default function Motion() {
  return (
    <Page
      title="Motion"
      lede="Short by default. Anything a person waits for stays under a quarter second; exits run a little faster than entrances."
    >
      <Section title="Easing" note="Hover a track to play it.">
        <div class="grid gap-3 sm:grid-cols-2">
          <For each={easings}>
            {(easing) => (
              <div class="space-y-3 rounded-lg border border-border bg-surface p-4">
                <div class="group relative h-9 rounded-md bg-subtle p-1">
                  <div
                    class="absolute top-1 left-1 size-7 rounded-sm bg-ink transition-[left] duration-[var(--aui-duration-calm)] ease-[var(--aui-ease)] group-hover:left-[calc(100%-2rem)]"
                    style={{ "transition-timing-function": `var(${easing.token})` }}
                  />
                </div>
                <div class="text-base text-ink">{easing.name}</div>
                <TokenName token={easing.token} />
                <p class="text-sm text-muted">{easing.note}</p>
              </div>
            )}
          </For>
        </div>
      </Section>

      <Section title="Durations">
        <div class="divide-y divide-border rounded-lg border border-border">
          <For each={durations}>
            {(duration) => (
              <div class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[6rem_4rem_1fr]">
                <span class="text-base text-ink">{duration.name}</span>
                <span class="font-mono text-sm text-muted">{duration.value}</span>
                <span class="col-span-2 text-sm text-muted sm:col-span-1">{duration.usage}</span>
              </div>
            )}
          </For>
        </div>
      </Section>

      <Section title="Patterns" note="Each component uses one eye-catching motion at most.">
        <div class="grid gap-3 sm:grid-cols-2">
          <For each={patterns}>
            {(pattern) => (
              <div class="rounded-lg border border-border bg-surface p-4">
                <div class={`h-16 rounded-md ${pattern.className}`} style={{ background: "var(--aui-subtle)" }} />
                <div class="mt-3 text-base text-ink">{pattern.name}</div>
                <p class="text-sm text-muted">{pattern.note}</p>
              </div>
            )}
          </For>
        </div>
      </Section>

      <Section
        title="Reduced motion"
        note="Every component turns movement off and keeps only the state change — a fade at most."
      >
        <p class="break-words rounded-lg border border-border bg-subtle px-4 py-3 font-mono text-sm text-muted">
          @media (prefers-reduced-motion: reduce)
        </p>
      </Section>
    </Page>
  );
}