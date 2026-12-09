import { createEffect, createSignal, For, onCleanup, Show, type Component } from "solid-js";
import { Dynamic } from "solid-js/web";
import { PreviewCodeProvider } from "./components/docs/Doc";
import Overview from "./pages/Overview";
import Colors from "./pages/Colors";
import Typography from "./pages/Typography";
import Radius from "./pages/Radius";
import Shadows from "./pages/Shadows";
import Spacing from "./pages/Spacing";
import Motion from "./pages/Motion";
import Focus from "./pages/Focus";
import Layers from "./pages/Layers";
import { primitiveNav, PrimitivesProvider, type PrimitiveId } from "./pages/Primitives";
import { componentDocs } from "./pages/primitives/componentDocs";
import ComposerPage from "./pages/ComposerPage";
import ConversationPage from "./pages/ConversationPage";
import MessagePage from "./pages/MessagePage";
import { CodeBlockDemo } from "./components/code-block/CodeBlockDemo";
import { ToolCallDemo } from "./components/tool-call/ToolCallDemo";
import ReasoningDemoPage from "./components/reasoning/ReasoningDemoPage";

type DesignPageId =
  | "overview"
  | "colors"
  | "typography"
  | "radius"
  | "shadows"
  | "spacing"
  | "motion"
  | "focus"
  | "layers";

type PageId = DesignPageId | PrimitiveId | "composer" | "conversation" | "message" | "code-block" | "tool-call" | "reasoning";
type NavItem = { id: PageId; label: string; path: string; view: Component; code?: string };
type NavGroup = { group: string; preview?: boolean; items: NavItem[] };

const designPaths: Record<DesignPageId, string> = {
  overview: "/",
  colors: "/design/colors",
  typography: "/design/typography",
  radius: "/design/radius",
  shadows: "/design/shadows",
  spacing: "/design/spacing",
  motion: "/design/motion",
  focus: "/design/focus",
  layers: "/design/layers",
};

const nav: NavGroup[] = [
  {
    group: "Design system",
    items: [
      { id: "overview", label: "Overview", path: designPaths.overview, view: Overview },
      { id: "colors", label: "Colors", path: designPaths.colors, view: Colors },
      { id: "typography", label: "Typography", path: designPaths.typography, view: Typography },
      { id: "radius", label: "Radius", path: designPaths.radius, view: Radius },
      { id: "shadows", label: "Shadows", path: designPaths.shadows, view: Shadows },
      { id: "spacing", label: "Spacing", path: designPaths.spacing, view: Spacing },
      { id: "motion", label: "Motion", path: designPaths.motion, view: Motion },
      { id: "focus", label: "Focus", path: designPaths.focus, view: Focus },
      { id: "layers", label: "Layers", path: designPaths.layers, view: Layers },
    ],
  },
  ...primitiveNav.map((group) => ({
    ...group,
    items: group.items.map((item) => ({ ...item, path: `/components/${item.id}` })),
  })),
  {
    group: "Components",
    items: [
      { id: "composer", label: "Chat Composer", path: "/composer", view: ComposerPage },
      { id: "conversation", label: "Conversation", path: "/conversation", view: ConversationPage },
      { id: "message", label: "Message", path: "/message", view: MessagePage },
      { id: "code-block", label: "Code block", path: "/code-block", view: CodeBlockDemo },
      { id: "tool-call", label: "Tool call", path: "/tool-call", view: ToolCallDemo },
      { id: "reasoning", label: "Reasoning & steps", path: "/reasoning", view: ReasoningDemoPage },
    ],
  },
];

const allItems = nav.flatMap((group) => group.items);

function readRoute() {
  const raw = window.location.hash.replace(/^#/, "");
  return raw.startsWith("/") ? raw : "/";
}

export default function App() {
  const [route, setRoute] = createSignal(readRoute());
  const [dark, setDark] = createSignal(true);
  const [menuOpen, setMenuOpen] = createSignal(false);
  let menuTrigger: HTMLButtonElement | undefined;

  createEffect(() => {
    document.documentElement.classList.toggle("dark", dark());
  });

  createEffect(() => {
    const onHashChange = () => setRoute(readRoute());
    window.addEventListener("hashchange", onHashChange);
    onCleanup(() => window.removeEventListener("hashchange", onHashChange));
  });

  const current = () => allItems.find((item) => item.path === route());
  const currentGroup = () => nav.find((group) => group.items.some((item) => item.path === route()));
  const isPrimitive = () => currentGroup()?.preview === true;

  createEffect(() => {
    const item = current();
    if (!item) {
      window.history.replaceState(null, "", "#/");
      setRoute("/");
      return;
    }
    document.title = `${item.label} · ui-clone`;
    window.scrollTo(0, 0);
  });

  const closeMenu = () => {
    setMenuOpen(false);
    menuTrigger?.focus();
  };

  const go = (path: string) => {
    if (route() === path) {
      window.scrollTo(0, 0);
    } else {
      window.location.hash = path;
    }
    setMenuOpen(false);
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
                        route() === item.path
                          ? "bg-subtle font-medium text-ink"
                          : "text-muted hover:bg-subtle hover:text-ink"
                      }`}
                      aria-current={route() === item.path ? "page" : undefined}
                      onClick={() => go(item.path)}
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
              <span class="hidden sm:inline">{currentGroup()?.group}</span>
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
          <PreviewCodeProvider code={current()?.code} doc={isPrimitive() ? componentDocs[current()!.id as PrimitiveId] : undefined}>
            <Show
              when={isPrimitive()}
              fallback={<Dynamic component={current()?.view ?? Overview} />}
            >
              <PrimitivesProvider>
                <Dynamic component={current()?.view ?? Overview} />
              </PrimitivesProvider>
            </Show>
          </PreviewCodeProvider>
        </main>
      </div>
    </div>
  );
}