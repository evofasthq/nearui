import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import { dynamicComponent } from "@solidjs/web";
import { Moon, Search, Sun } from "@lucide/solid";
import { PreviewCodeProvider } from "./components/docs/Doc";
import { BrandMark } from "./components/app-shell/BrandMark";
import { StyleSwitcher, useUiStyle } from "./components/app-shell/StyleSwitcher";
import { Breadcrumb, type Crumb } from "./components/ui/breadcrumb/Breadcrumb";
import { Command, type CommandItem } from "./components/ui/command/Command";
import { Dialog } from "./components/ui/dialog/Dialog";
import { IconButton } from "./components/ui/icon-button/IconButton";
import { Kbd } from "./components/ui/kbd/Kbd";
import { Separator } from "./components/ui/separator/Separator";
import { Sidebar, type SidebarGroup } from "./components/ui/sidebar/Sidebar";
import { Tooltip } from "./components/ui/tooltip/Tooltip";
import Overview from "./pages/Overview";
import { PrimitivesProvider, type PrimitiveId } from "./pages/Primitives";
import { componentDocs } from "./pages/primitives/componentDocs";
import { allItems, nav } from "./navigation";

function readRoute() {
  const { pathname, hash } = window.location;
  if ((pathname === "/" || pathname === "/docs" || pathname === "/docs/") && hash.startsWith("#/")) return hash.slice(1);
  if (pathname === "/" || pathname === "/docs" || pathname === "/docs/") return "/";
  return pathname.startsWith("/docs/") ? pathname.slice(5) : pathname;
}

export default function App() {
  const [route, setRoute] = createSignal(readRoute());
  const { style, setStyle, dark, setDark } = useUiStyle();
  const [paletteOpen, setPaletteOpen] = createSignal(false);
  const [searchTrigger, setSearchTrigger] = createSignal<HTMLButtonElement | undefined>(undefined);

  createEffect(
    () => undefined,
    () => {
      if (window.location.pathname === "/" || window.location.pathname === "/docs" || window.location.hash.startsWith("#/")) {
        window.history.replaceState(null, "", `/docs${readRoute()}${window.location.search}`);
      }
      const onPopState = () => setRoute(readRoute());
      window.addEventListener("popstate", onPopState);
      return () => window.removeEventListener("popstate", onPopState);
    },
  );

  const current = () => allItems.find((item) => item.path === route());
  const currentGroup = () => nav.find((group) => group.items.some((item) => item.path === route()));
  const isPrimitive = createMemo(() => currentGroup()?.preview === true);

  const CurrentView = dynamicComponent(() => current()?.view ?? Overview);

  createEffect(
    () => current(),
    (item) => {
      if (!item) {
        window.history.replaceState(null, "", "/docs/");
        setRoute("/");
        return;
      }
      document.title = `${item.label} · nearui`;
      window.scrollTo(0, 0);
    },
  );

  const go = (path: string) => {
    if (route() === path) {
      window.scrollTo(0, 0);
    } else {
      window.history.pushState(null, "", `/docs${path}`);
      setRoute(path);
    }
  };

  createEffect(
    () => undefined,
    () => {
      const onLinkClick = (event: MouseEvent) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
        if (!(link instanceof HTMLAnchorElement) || link.target && link.target !== "_self" || link.hasAttribute("download")) return;
        if (link.origin !== window.location.origin || link.search || link.hash || !link.pathname.startsWith("/docs/")) return;
        const path = link.pathname.slice(5);
        if (!allItems.some((item) => item.path === path)) return;
        event.preventDefault();
        go(path);
      };
      document.addEventListener("click", onLinkClick);
      return () => document.removeEventListener("click", onLinkClick);
    },
  );

  const openPalette = () => {
    setSearchTrigger(document.activeElement instanceof HTMLButtonElement ? document.activeElement : undefined);
    setPaletteOpen(true);
  };

  const closePalette = () => {
    setPaletteOpen(false);
    const trigger = searchTrigger();
    queueMicrotask(() => trigger?.focus());
  };

  createEffect(
    () => undefined,
    () => {
      const onKeyDown = (event: KeyboardEvent) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
          event.preventDefault();
          if (paletteOpen()) closePalette();
          else openPalette();
        }
      };
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    },
  );

  const sidebarGroups: SidebarGroup[] = nav.map((group) => ({
    label: group.group,
    items: group.items.map((item) => ({
      id: item.id,
      label: item.label,
      href: `/docs${item.path}`,
    })),
  }));

  const commandItems = createMemo<CommandItem[]>(() =>
    nav.flatMap((group) =>
      group.items.map((item) => ({
        label: item.label,
        group: group.group,
        keywords: [item.id, item.path],
        hint: route() === item.path ? "Current" : undefined,
        onSelect: () => {
          go(item.path);
          closePalette();
        },
      })),
    ),
  );

  const crumbs = createMemo<Crumb[]>(() => {
    const item = current();
    const group = currentGroup();
    if (!item || !group) return [];
    return group.items.length > 1
      ? [{ label: group.group, href: `/docs${group.items[0].path}` }, { label: item.label }]
      : [{ label: item.label }];
  });

  const brand = (
    <div class="flex min-w-0 items-center gap-2.5 px-1">
      <BrandMark class="h-7 w-7 shrink-0 text-ink" />
      <div class="min-w-0">
        <div class="truncate text-md leading-tight font-semibold tracking-tight text-ink">nearui</div>
        <div class="truncate text-xs text-muted">Design system</div>
      </div>
    </div>
  );

  const searchControl = (
    <button
      type="button"
      class="ds-ring flex h-8 w-full cursor-pointer items-center gap-2 rounded-md border border-control-border bg-surface px-2.5 text-left text-base text-placeholder shadow-card transition-colors duration-[var(--aui-duration-instant)] hover:bg-subtle sm:max-w-64"
      aria-haspopup="dialog"
      aria-expanded={(paletteOpen() ? "true" : "false")}
      onClick={openPalette}
    >
      <Search size={14} aria-hidden="true" class="shrink-0" />
      <span class="min-w-0 flex-1 truncate">Search docs…</span>
      <span class="hidden shrink-0 items-center gap-0.5 md:inline-flex">
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </span>
    </button>
  );

  return (
    <div class="flex min-h-dvh flex-col bg-page text-ink md:flex-row">
      <Sidebar
        class="shrink-0 md:sticky md:top-0 md:h-dvh"
        label="Sections"
        title="nearui"
        header={brand}
        current={current()?.id}
        groups={sidebarGroups}
      />

      <div class="flex min-w-0 flex-1 flex-col">
        <header class="ds-glass sticky top-0 z-10 flex min-h-12 shrink-0 items-center gap-1 border-b border-border bg-surface px-2 sm:gap-3 sm:px-4">
          <div class="hidden min-w-0 flex-1 items-center gap-3 lg:flex">
            <Breadcrumb items={crumbs()} class="min-w-0" />
          </div>
          <a
            href={import.meta.env.DEV ? "http://localhost:5174/" : "https://nearui-playground.evofast.net/"}
            target="_blank"
            rel="noreferrer"
            class="ds-ring inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-md px-2 text-sm font-medium text-ink hover:bg-subtle"
          >
            Playground
          </a>
          <div class="hidden min-w-0 flex-1 xl:block">{searchControl}</div>
          <div class="flex shrink-0 items-center gap-1 xl:hidden">
            <IconButton label="Search docs" variant="outline" class="min-h-11 min-w-11" onClick={openPalette}>
              <Search size={16} aria-hidden="true" />
            </IconButton>
          </div>
          <Separator vertical class="hidden xl:inline-block" />
          <StyleSwitcher value={style()} onChange={(next) => setStyle(next)} />
          <Tooltip label={dark() ? "Switch to light" : "Switch to dark"} align="end">
            <IconButton
              label={dark() ? "Switch to light" : "Switch to dark"}
              variant="outline"
              class="min-h-11 min-w-11"
              pressed={dark()}
              onClick={() => setDark((value) => !value)}
            >
              <Show when={dark()} fallback={<Moon size={16} aria-hidden="true" />}>
                <Sun size={16} aria-hidden="true" />
              </Show>
            </IconButton>
          </Tooltip>
        </header>

        <main class="min-w-0 flex-1">
          <PreviewCodeProvider code={current()?.code} doc={isPrimitive() ? componentDocs[current()!.id as PrimitiveId] : undefined}>
            <Show when={isPrimitive()} fallback={<CurrentView />}>
              <PrimitivesProvider>
                <CurrentView />
              </PrimitivesProvider>
            </Show>
          </PreviewCodeProvider>
        </main>
      </div>

      <Dialog
        open={paletteOpen()}
        onClose={closePalette}
        title="Search nearui"
        description="Jump to a page. Arrow keys move, Enter opens."
        initialFocusSelector="input[role='combobox']"
        class="sm:max-w-lg"
      >
        <div class="grid gap-2">
          <Command
            label="Search pages"
            placeholder="Search pages…"
            emptyMessage="No page matches your search."
            items={commandItems()}
          />
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-xs text-muted">
            <span>{allItems.length} pages</span>
            <For each={nav}>
              {(group) => (
                <button
                  type="button"
                  class="ds-ring cursor-pointer rounded-sm text-muted underline-offset-2 hover:text-ink hover:underline"
                  onClick={() => go(group.items[0].path)}
                >
                  {group.group}
                </button>
              )}
            </For>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
