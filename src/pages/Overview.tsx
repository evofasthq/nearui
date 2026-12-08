import { Page, Section } from "../components/docs/Doc";

const principles = [
  {
    title: "Tokens name the job",
    body: "A component reads --aui-ink, never a hex value. Swapping the theme is a token change, not a component change.",
  },
  {
    title: "One value per intent",
    body: "Three radii, two shadows, five durations. If a fourth is needed, the design is wrong, not the scale.",
  },
  {
    title: "Motion stays under a quarter second",
    body: "Anything a person waits for is 220ms or less. Exits run faster than entrances.",
  },
  {
    title: "Keyboard first",
    body: "One focus ring, visible only for :focus-visible. Text fields get none — typing shows where you are.",
  },
];

export default function Overview() {
  return (
    <Page
      title="Overview"
      lede="The token layer this library is built on: colors, type, radius, shadows, spacing, motion, focus and layers. Components consume it; nothing re-declares a value."
    >
      <Section title="Wiring" note="Three layers, one direction.">
        <div class="space-y-2 rounded-lg border border-border bg-surface p-4 font-mono text-sm">
          <div class="text-ink">design/tokens.css → --aui-* custom properties</div>
          <div class="pl-4 text-muted">↓ consumed by</div>
          <div class="text-ink">styles/app.css → @theme: bg-surface, text-muted, shadow-card…</div>
          <div class="pl-4 text-muted">↓ consumed by</div>
          <div class="text-ink">components → utilities and var(--aui-*) only</div>
        </div>
        <p class="text-sm text-muted">
          Theme switches on <code class="font-mono">.dark</code> at the root; every token flips
          there, so no component knows light from dark.
        </p>
      </Section>

      <Section title="Principles">
        <div class="grid gap-3 sm:grid-cols-2">
          {principles.map((item) => (
            <div class="rounded-lg border border-border bg-surface p-4">
              <div class="text-base font-medium text-ink">{item.title}</div>
              <p class="mt-1 text-sm text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Type at work" note="13px body, 12px metadata, one family.">
        <div class="rounded-lg border border-border bg-surface p-4">
          <div class="text-md font-medium text-ink">Dialog title</div>
          <p class="mt-1 text-base text-ink">
            Body copy sits at 13px with 20px leading. Supporting text drops to 12px and muted.
          </p>
          <p class="mt-2 font-mono text-xs text-muted">token --aui-text-base</p>
        </div>
      </Section>
    </Page>
  );
}