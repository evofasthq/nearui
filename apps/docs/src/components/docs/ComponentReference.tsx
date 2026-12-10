import { For, Show } from "solid-js";
import type { ComponentDoc } from "../../pages/primitives/componentDocs";

export function ComponentReference(props: { doc: ComponentDoc }) {
  return (
    <section class="mt-12 space-y-8" aria-label="Component reference">
      <div class="space-y-3">
        <h2 class="text-lg font-semibold text-ink">Props</h2>
        <div class="ds-ring-inside overflow-x-auto rounded-lg border border-border" role="region" aria-label="Props table" tabindex={0}>
          <table class="w-full min-w-[34rem] border-collapse text-left text-sm">
            <thead class="bg-subtle text-muted">
              <tr>
                <th scope="col" class="px-3 py-2 font-medium">Prop</th>
                <th scope="col" class="px-3 py-2 font-medium">Type</th>
                <th scope="col" class="px-3 py-2 font-medium">Default</th>
                <th scope="col" class="px-3 py-2 font-medium">Description</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <For each={props.doc.props}>
                {(prop) => (
                  <tr>
                    <th scope="row" class="px-3 py-2 align-top font-mono font-medium text-ink">{prop.name}</th>
                    <td class="px-3 py-2 align-top font-mono text-ink">{prop.type}</td>
                    <td class="px-3 py-2 align-top font-mono text-muted">{prop.default ?? "Not set"}</td>
                    <td class="px-3 py-2 align-top text-muted">{prop.description}</td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </div>
      <div class="space-y-3">
        <h2 class="text-lg font-semibold text-ink">Dependencies</h2>
        <ul class="list-inside list-disc space-y-1 text-base text-muted">
          <For each={props.doc.dependencies}>{(dependency) => <li>{dependency}</li>}</For>
        </ul>
      </div>
      <Show when={props.doc.notes?.length}>
        <div class="space-y-3">
          <h2 class="text-lg font-semibold text-ink">Usage notes</h2>
          <ul class="list-inside list-disc space-y-1 text-base text-muted">
            <For each={props.doc.notes}>{(note) => <li>{note}</li>}</For>
          </ul>
        </div>
      </Show>
    </section>
  );
}
