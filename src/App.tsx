import { createEffect, createSignal, For, Show, type Component } from "solid-js";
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
import Primitives from "./pages/Primitives";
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
  | "primitives"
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
    items: [
      { id: "primitives", label: "Primitives", view: Primitives },
      { id: "composer", label: "Chat Composer", view: ComposerPage },
    ],
  },
];

export default function App() {
  const [page, setPage] = createSignal<PageId>("overview");
  const [dark, setDark] = createSignal(true);
  const [menuOpen, setMenuOpen] = createSignal(false);
  let menuTrigger: HTMLButtonElement | undefined;

  createEffect(() => {
    document.documentElement.classList.toggle("dark", dark());
  });

  const current = () => nav.flatMap((group) => group.items).find((item) => item.id === page());

  const closeMenu = () => {
    setMenuOpen(false);
    menuTrigger?.focus();
  };

  return (
    <div
      class="flex min-h-dvh bg-surface text-ink"
      onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen()) closeMenu();
      }}
    >
      <Show when={menuOpen()}>
        <button
          type="button"
          aria-label="Close sections"
          class="fixed inset-0 z-10 cursor-pointer bg-black/40 md:hidden"
          onClick={closeMenu}
        />
      </Show>

      <aside
        id="sections"
        class={`fixed inset-y-0 left-0 z-20 flex h-dvh w-60 shrink-0 flex-col gap-6 overflow-y-auto border-r border-border bg-surface px-3 py-4 transition-transform duration-[var(--aui-duration-standard)] motion-reduce:transition-none md:sticky md:top-0 md:z-auto md:translate-x-0 ${
          menuOpen() ? "visible translate-x-0" : "invisible -translate-x-full md:visible md:translate-x-0"
        }`}
      >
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
                      class={`ds-ring flex w-full cursor-pointer items-center rounded-md px-2 py-1.5 text-left text-base transition-colors duration-[var(--aui-duration-instant)] ${
                        page() === item.id
                          ? "bg-subtle font-medium text-ink"
                          : "text-muted hover:bg-subtle hover:text-ink"
                      }`}
                      aria-current={page() === item.id ? "page" : undefined}
                      onClick={() => {
                        setPage(item.id);
                        setMenuOpen(false);
                      }}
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
        <header class="sticky top-0 z-1 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-3 sm:px-6">
          <div class="flex min-w-0 items-center gap-2">
            <button
              ref={menuTrigger}
              type="button"
              aria-expanded={menuOpen()}
              aria-controls="sections"
              class="ds-ring h-7 shrink-0 cursor-pointer rounded-md border border-control-border bg-surface px-2 text-base text-ink transition-colors duration-[var(--aui-duration-instant)] hover:bg-subtle md:hidden"
              onClick={() => setMenuOpen((open) => !open)}
            >
              Sections
            </button>
            <div class="truncate text-sm text-muted">
              <span class="hidden sm:inline">{nav.find((group) => group.items.some((item) => item.id === page()))?.group}</span>
              <span class="hidden px-1.5 sm:inline">/</span>
              <span class="text-ink">{current()?.label}</span>
            </div>
          </div>
          <button
            type="button"
            class="ds-ring h-7 shrink-0 cursor-pointer rounded-md border border-control-border bg-surface px-3 text-base text-ink transition-colors duration-[var(--aui-duration-instant)] hover:bg-subtle"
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