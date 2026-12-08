import { createEffect, createSignal, For, type Component } from "solid-js";
import { Dynamic } from "solid-js/web";
import Overview from "./pages/Overview";
import Colors from "./pages/Colors";
import Typography from "./pages/Typography";
import Radius from "./pages/Radius";
import Shadows from "./pages/Shadows";
import Spacing from "./pages/Spacing";
import Motion from "./pages/Motion";
import Focus from "./pages/Focus";
import Layers from "./pages/Layers";
import ComposerPage from "./pages/ComposerPage";

type PageId =
  | "overview"
  | "colors"
  | "typography"
  | "radius"
  | "shadows"
  | "spacing"
  | "motion"
  | "focus"
  | "layers"
  | "composer";

const nav: { group: string; items: { id: PageId; label: string; view: Component }[] }[] = [
  {
    group: "Design system",
    items: [
      { id: "overview", label: "Overview", view: Overview },
      { id: "colors", label: "Colors", view: Colors },
      { id: "typography", label: "Typography", view: Typography },
      { id: "radius", label: "Radius", view: Radius },
      { id: "shadows", label: "Shadows", view: Shadows },
      { id: "spacing", label: "Spacing", view: Spacing },
      { id: "motion", label: "Motion", view: Motion },
      { id: "focus", label: "Focus", view: Focus },
      { id: "layers", label: "Layers", view: Layers },
    ],
  },
  {
    group: "Components",
    items: [{ id: "composer", label: "Chat Composer", view: ComposerPage }],
  },
];

export default function App() {
  const [page, setPage] = createSignal<PageId>("overview");
  const [dark, setDark] = createSignal(true);

  createEffect(() => {
    document.documentElement.classList.toggle("dark", dark());
  });

  const current = () => nav.flatMap((group) => group.items).find((item) => item.id === page());

  return (
    <div class="flex min-h-dvh bg-surface text-ink">
      <aside class="sticky top-0 flex h-dvh w-60 shrink-0 flex-col gap-6 overflow-y-auto border-r border-border px-3 py-4">
        <div class="px-2">
          <div class="text-md font-semibold tracking-tight text-ink">ui-clone</div>
          <div class="text-sm text-muted">Design system</div>
        </div>

        <nav class="flex flex-col gap-6" aria-label="Sections">
          <For each={nav}>
            {(group) => (
              <div class="space-y-1">
                <div class="px-2 text-xs uppercase tracking-wide text-muted">{group.group}</div>
                <For each={group.items}>
                  {(item) => (
                    <button
                      type="button"
                      class={`ds-ring flex w-full items-center rounded-md px-2 py-1.5 text-left text-base transition-colors duration-[var(--aui-duration-instant)] ${
                        page() === item.id
                          ? "bg-subtle font-medium text-ink"
                          : "text-muted hover:bg-subtle hover:text-ink"
                      }`}
                      aria-current={page() === item.id ? "page" : undefined}
                      onClick={() => setPage(item.id)}
                    >
                      {item.label}
                    </button>
                  )}
                </For>
              </div>
            )}
          </For>
        </nav>
      </aside>

      <div class="flex min-w-0 flex-1 flex-col">
        <header class="sticky top-0 z-1 flex h-12 shrink-0 items-center justify-between border-b border-border bg-surface px-6">
          <div class="text-sm text-muted">
            {nav.find((group) => group.items.some((item) => item.id === page()))?.group}
            <span class="px-1.5">/</span>
            <span class="text-ink">{current()?.label}</span>
          </div>
          <button
            type="button"
            class="ds-ring h-7 rounded-md border border-border-strong bg-surface px-3 text-base text-ink transition-colors duration-[var(--aui-duration-instant)] hover:bg-subtle"
            onClick={() => setDark((value) => !value)}
          >
            {dark() ? "Light" : "Dark"}
          </button>
        </header>

        <main class="min-w-0 flex-1">
          <Dynamic component={current()?.view ?? Overview} />
        </main>
      </div>
    </div>
  );
}