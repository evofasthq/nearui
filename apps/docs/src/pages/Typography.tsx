import { Page, Section, TokenName } from "../components/docs/Doc";
import { typeScale } from "../design/tokens";

export default function Typography() {
  return (
    <Page
      title="Typography"
      lede="One family, no fallback: the host app provides --aui-font. Sizes are small on purpose — 13px is the body, 12px carries metadata."
    >
      <Section title="Families" note="Geist for everything, Geist Mono for code, tokens and measurements.">
        <div class="grid gap-3 sm:grid-cols-2">
          <div class="rounded-lg border border-border bg-surface p-4">
            <div class="text-3xl text-ink">Ag</div>
            <div class="mt-3 text-base text-ink">Geist</div>
            <TokenName token="--aui-font" />
          </div>
          <div class="rounded-lg border border-border bg-surface p-4">
            <div class="font-mono text-3xl text-ink">0x</div>
            <div class="mt-3 text-base text-ink">Geist Mono</div>
            <TokenName token="--aui-font-mono" />
          </div>
        </div>
      </Section>

      <Section title="Scale" note="Size and leading move together; never set one without the other.">
        <div class="divide-y divide-border rounded-lg border border-border">
          {typeScale.map((step) => (
            <div class="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <span class="min-w-0 break-words text-ink" style={{ "font-size": step.size, "line-height": step.leading }}>
                The quick brown fox
              </span>
              <span class="shrink-0 sm:text-right">
                <span class="block font-mono text-xs text-muted">
                  {step.name} · {step.size}/{step.leading}
                </span>
                <span class="block text-sm text-muted">{step.usage}</span>
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Weights" note="Three weights cover the whole system.">
        <div class="flex flex-wrap items-baseline gap-8">
          <span class="text-lg text-ink" style={{ "font-weight": 400 }}>
            Regular 400
          </span>
          <span class="text-lg text-ink" style={{ "font-weight": 500 }}>
            Medium 500
          </span>
          <span class="text-lg text-ink" style={{ "font-weight": 600 }}>
            Semibold 600
          </span>
        </div>
      </Section>
    </Page>
  );
}