import { Page, Section } from "../docs/Doc";
import {
  Snippet,
  SnippetAddon,
  SnippetCopyButton,
  SnippetInput,
  SnippetText,
} from "./index";

export function SnippetDemo() {
  return (
    <Page
      title="Snippet"
      lede="Lightweight inline code display for terminal commands and short code references."
    >
      <Section title="Snippet" note="With a $ prefix, without a prefix, and the no-children shorthand. Copy uses the shared CopyButton.">
        <div class="space-y-3">
          <Snippet code="npx ai-elements-vue add snippet" class="max-w-sm">
            <SnippetAddon>
              <SnippetText>$</SnippetText>
            </SnippetAddon>
            <SnippetInput />
            <SnippetAddon align="inline-end">
              <SnippetCopyButton />
            </SnippetAddon>
          </Snippet>
          <Snippet code="git clone https://github.com/user/repo" class="max-w-sm">
            <SnippetInput />
            <SnippetAddon align="inline-end">
              <SnippetCopyButton />
            </SnippetAddon>
          </Snippet>
          <Snippet code="npm run build" class="max-w-sm" />
          <Snippet
            code="pnpm --filter web build && pnpm --filter web preview"
            class="max-w-sm"
          />
        </div>
      </Section>
      <Section title="API">
        <p class="text-base text-ink">
          <code>Snippet</code>: code, children. Parts: <code>SnippetAddon</code> (align),{" "}
          <code>SnippetText</code>, <code>SnippetInput</code>, <code>SnippetCopyButton</code>{" "}
          (timeout, onCopy).
        </p>
      </Section>
    </Page>
  );
}
