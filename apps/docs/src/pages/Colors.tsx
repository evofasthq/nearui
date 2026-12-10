import { Page, Section, TokenName } from "../components/docs/Doc";
import { colorGroups } from "../design/tokens";

export default function Colors() {
  return (
    <Page
      title="Colors"
      lede="Semantic tokens first, palette last. A component never reaches for a hex value; it names the job."
    >
      <p class="-mt-6 text-sm text-muted">
        Values shown are the light set; with <code class="font-mono">.dark</code> at the root every
        token flips — swatches above already render the active theme.
      </p>
      {colorGroups.map((group) => (
        <Section title={group.title} note={group.note}>
          <div class="grid gap-3 sm:grid-cols-2">
            {group.tokens.map((token) => (
              <div class="overflow-hidden rounded-lg border border-border bg-surface">
                <div
                  class="flex h-16 items-center justify-center border-b border-border"
                  style={
                    token.kind === "text"
                      ? { color: `var(${token.token})` }
                      : { background: `var(${token.token})` }
                  }
                >
                  {token.kind === "text" ? <span class="text-xl font-medium">Aa</span> : null}
                </div>
                <div class="flex items-baseline justify-between gap-2 px-3 py-2">
                  <span class="text-base text-ink">{token.name}</span>
                  <TokenName token={token.token} />
                </div>
                <div class="px-3 pb-2 font-mono text-xs text-muted">{token.value}</div>
              </div>
            ))}
          </div>
        </Section>
      ))}
    </Page>
  );
}