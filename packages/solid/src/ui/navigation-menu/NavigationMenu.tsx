import { createEffect, createSignal, createUniqueId, For, Show } from "solid-js";
import { ChevronDown } from "@lucide/solid";
import { createOverlayLayer } from "../overlay-layer";

export type NavigationMenuLink = {
  label: string;
  href: string;
  description?: string;
};

export type NavigationMenuItem = {
  label: string;
  href: string;
  current?: boolean;
  items?: NavigationMenuLink[];
};

export type NavigationMenuProps = {
  label: string;
  items: NavigationMenuItem[];
  class?: string;
  /** Extra classes for the top-level list. */
  listClass?: string;
  /** Extra classes for each top-level link. */
  linkClass?: string;
  /** Extra classes for each submenu disclosure button. */
  disclosureClass?: string;
  /** Extra classes for each open submenu panel. */
  panelClass?: string;
  /** Extra classes for the links inside a submenu panel. */
  panelLinkClass?: string;
};

export function NavigationMenu(props: NavigationMenuProps) {
  const id = createUniqueId();
  const [openIndex, setOpenIndex] = createSignal<number | null>(null);
  let nav: HTMLElement | undefined;
  const disclosureButtons: (HTMLButtonElement | undefined)[] = [];
  const [panelEl, setPanelEl] = createSignal<HTMLDivElement>();

  const layer = createOverlayLayer({
    active: () => openIndex() !== null,
    panel: panelEl,
    origin: () => disclosureButtons[openIndex() ?? -1],
    escape: () =>
      openIndex() !== null &&
      (nav?.contains(document.activeElement) === true || panelEl()?.contains(document.activeElement) === true),
  });

  const close = (restoreFocus = false) => {
    const index = openIndex();
    setOpenIndex(null);
    if (restoreFocus && index !== null) disclosureButtons[index]?.focus();
  };

  const openAt = (index: number, focusFirst: boolean) => {
    setOpenIndex(index);
    if (focusFirst) {
      queueMicrotask(() =>
        document.getElementById(`${id}-panel-${index}`)?.querySelector<HTMLAnchorElement>("a")?.focus(),
      );
    }
  };

  createEffect(
    () => openIndex(),
    (index) => {
    if (index === null) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!nav?.contains(event.target as Node)) close(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (!layer.ownsEscape()) return;
        event.preventDefault();
        close(true);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
    },
  );

  return (
    <nav ref={nav} aria-label={props.label} class={`min-w-0 ${props.class ?? ""}`}>
      <ul class={`flex flex-col items-stretch gap-1 sm:flex-row sm:flex-wrap sm:items-center ${props.listClass ?? ""}`}>
        <For each={props.items}>
          {(item, index) => (
            <li
              class="relative min-w-0"
              onFocusOut={(event) => {
                const next = event.relatedTarget as Node | null;
                if (openIndex() === index() && (!next || !event.currentTarget.contains(next))) close(false);
              }}
            >
              <div class="flex items-center gap-0.5">
                <a
                  href={item.href}
                  aria-current={item.current ? "page" : undefined}
                  class={`ds-ring inline-flex max-w-full cursor-pointer items-center rounded-sm px-2.5 py-1.5 text-base text-ink transition-[background-color,opacity] duration-[var(--aui-duration-instant)] pointer-coarse:min-h-11 hover:bg-subtle active:opacity-70 [overflow-wrap:anywhere] ${item.current ? "font-medium" : ""} ${props.linkClass ?? ""}`}
                >
                  {item.label}
                </a>
                <Show when={item.items?.length}>
                  <button
                    ref={(element) => (disclosureButtons[index()] = element)}
                    type="button"
                    aria-label={`Show ${item.label} links`}
                    aria-expanded={(openIndex() === index() ? "true" : "false")}
                    aria-controls={openIndex() === index() ? `${id}-panel-${index()}` : undefined}
                    class={`ds-ring ds-press relative inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted select-none pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-[''] hover:bg-subtle hover:text-ink ${props.disclosureClass ?? ""}`}
                    onClick={() => {
                      if (openIndex() === index()) close();
                      else openAt(index(), false);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown") {
                        event.preventDefault();
                        openAt(index(), true);
                      } else if (event.key === "Escape" && openIndex() === index()) {
                        if (!layer.ownsEscape()) return;
                        event.preventDefault();
                        close(true);
                      }
                    }}
                  >
                    <ChevronDown size={12} aria-hidden="true" class={`transition-transform duration-[var(--aui-duration-quick)] ease-[var(--aui-ease)] motion-reduce:transition-none ${openIndex() === index() ? "rotate-180" : ""}`} />
                  </button>
                </Show>
              </div>

              <Show when={item.items?.length && openIndex() === index()}>
                <div
                  ref={setPanelEl}
                  id={`${id}-panel-${index()}`}
                  role="group"
                  aria-label={`${item.label} links`}
                  class={`ds-enter ds-enter-bottom z-20 mt-1 w-full max-w-[calc(100vw_-_2rem)] rounded-md border border-border bg-surface p-1 shadow-popover sm:absolute sm:top-full sm:w-64 ${
                    index() === props.items.length - 1 ? "sm:right-0" : "sm:left-0"
                  } ${props.panelClass ?? ""}`}
                >
                  <ul class="grid gap-0.5">
                    <For each={item.items}>
                      {(link) => (
                        <li>
                          <a
                            href={link.href}
                            class={`ds-ring block rounded-sm px-2 py-1.5 text-base text-ink transition-[background-color,opacity] duration-[var(--aui-duration-instant)] pointer-coarse:min-h-11 hover:bg-subtle active:opacity-70 [overflow-wrap:anywhere] ${props.panelLinkClass ?? ""}`}
                          >
                            <span class="block font-medium">{link.label}</span>
                            <Show when={link.description}>
                              <span class="mt-0.5 block text-sm text-muted">{link.description}</span>
                            </Show>
                          </a>
                        </li>
                      )}
                    </For>
                  </ul>
                </div>
              </Show>
            </li>
          )}
        </For>
      </ul>
    </nav>
  );
}
