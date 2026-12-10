import { For } from "solid-js";
import { Page, Section } from "../components/docs/Doc";
import { layers } from "../design/tokens";

export default function Layers() {
  return (
    <Page
      title="Layers"
      lede="Overlays don't compete with a z-index: the browser's top layer puts them above everything, inside any scroll area or card."
    >
      <Section title="From top to bottom">
        <div class="overflow-hidden rounded-lg border border-border">
          <For each={layers}>
            {(layer, index) => (
              <div
                class="flex items-center justify-between gap-4 px-4 py-3"
                style={{
                  background: `color-mix(in srgb, var(--aui-ink) ${4 + index() * 3}%, transparent)`,
                }}
              >
                <div class="min-w-0">
                  <div class="text-base text-ink">{layer.name}</div>
                  <div class="text-sm text-muted">{layer.note}</div>
                </div>
                <span class="shrink-0 font-mono text-xs text-muted">{layer.how}</span>
              </div>
            )}
          </For>
        </div>
      </Section>

      <Section title="Rules">
        <ul class="space-y-2 text-base text-ink">
          <li>Dialogs use native &lt;dialog&gt; with showModal(); the page behind is locked and inert.</li>
          <li>Menus, popovers and tooltips use the popover attribute, so nothing can cut them off.</li>
          <li>Toasts are position: fixed — above the page, below an open dialog.</li>
          <li>Inside a component, small steps (1–6) never leave the item.</li>
          <li>The page itself has no z-index at all.</li>
        </ul>
      </Section>
    </Page>
  );
}