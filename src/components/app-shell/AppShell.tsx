import { createUniqueId, Show, type JSX } from "solid-js";
import { Button } from "../ui/button/Button";

export type AppShellProps = {
  sidebar: JSX.Element;
  header?: JSX.Element;
  actions?: JSX.Element;
  children: JSX.Element;
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
  menuLabel?: string;
};

export function AppShell(props: AppShellProps) {
  const sidebarId = createUniqueId();
  let menuTrigger: HTMLButtonElement | undefined;

  const closeMenu = () => {
    props.onMenuOpenChange(false);
    menuTrigger?.focus();
  };

  return (
    <div
      class="flex min-h-dvh bg-surface text-ink"
      onKeyDown={(event) => {
        if (event.key === "Escape" && props.menuOpen) closeMenu();
      }}
    >
      <Show when={props.menuOpen}>
        <button
          type="button"
          aria-label={`Close ${props.menuLabel ?? "sections"}`}
          class="fixed inset-0 z-10 cursor-pointer bg-backdrop md:hidden"
          onClick={closeMenu}
        />
      </Show>
      <aside
        id={sidebarId}
        class={`fixed inset-y-0 left-0 z-20 flex h-dvh w-60 max-w-[calc(100vw-3rem)] shrink-0 flex-col gap-6 overflow-y-auto border-r border-border bg-surface px-3 py-4 transition-transform duration-[var(--aui-duration-standard)] motion-reduce:transition-none md:sticky md:top-0 md:z-auto md:max-w-none md:translate-x-0 ${
          props.menuOpen ? "visible translate-x-0" : "invisible -translate-x-full md:visible md:translate-x-0"
        }`}
      >
        {props.sidebar}
      </aside>
      <div class="flex min-w-0 flex-1 flex-col">
        <header class="sticky top-0 z-1 flex min-h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-3 sm:px-6">
          <div class="flex min-w-0 items-center gap-2">
            <Button
              ref={menuTrigger}
              variant="secondary"
              size="sm"
              aria-expanded={props.menuOpen}
              aria-controls={sidebarId}
              class="md:hidden"
              onClick={() => props.onMenuOpenChange(!props.menuOpen)}
            >
              {props.menuLabel ?? "Sections"}
            </Button>
            {props.header}
          </div>
          {props.actions}
        </header>
        <main class="min-w-0 flex-1">{props.children}</main>
      </div>
    </div>
  );
}
