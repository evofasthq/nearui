import { createEffect, createSignal, For, onCleanup, Show } from "solid-js";
import { Dynamic } from "solid-js/web";
import { PreviewCodeProvider } from "./components/docs/Doc";
import { AppShell } from "./components/app-shell/AppShell";
import { BrandMark } from "./components/app-shell/BrandMark";
import { Button } from "./components/ui/button/Button";
import Overview from "./pages/Overview";
import { PrimitivesProvider, type PrimitiveId } from "./pages/Primitives";
import { componentDocs } from "./pages/primitives/componentDocs";
import { allItems, nav } from "./navigation";

function readRoute() {
  const raw = window.location.hash.replace(/^#/, "");
  return raw.startsWith("/") ? raw : "/";
}

export default function App() {
  const [route, setRoute] = createSignal(readRoute());
  const [dark, setDark] = createSignal(true);
  const [menuOpen, setMenuOpen] = createSignal(false);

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
    document.title = `${item.label} · nearui`;
    window.scrollTo(0, 0);
  });


  const go = (path: string) => {
    if (route() === path) {
      window.scrollTo(0, 0);
    } else {
      window.location.hash = path;
    }
    setMenuOpen(false);
  };

  return (
    <AppShell
      menuOpen={menuOpen()}
      onMenuOpenChange={setMenuOpen}
      sidebar={
        <>
        <div class="flex items-center gap-2.5 px-2">
          <BrandMark class="h-8 w-8 shrink-0 text-ink" />
          <div>
            <div class="text-md font-semibold tracking-tight text-ink">nearui</div>
            <div class="text-sm text-muted">Design system</div>
          </div>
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
        </>
      }
      header={
        <div class="truncate text-sm text-muted">
          <span class="hidden sm:inline">{currentGroup()?.group}</span>
          <span class="hidden px-1.5 sm:inline">/</span>
          <span class="text-ink">{current()?.label}</span>
        </div>
      }
      actions={
        <Button variant="secondary" size="sm" onClick={() => setDark((value) => !value)}>
          {dark() ? "Light" : "Dark"}
        </Button>
      }
    >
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
    </AppShell>
  );
}