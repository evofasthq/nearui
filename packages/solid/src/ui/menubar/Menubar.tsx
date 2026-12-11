import { createEffect, createSignal, createUniqueId, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ChevronRight } from "@lucide/solid";
import { createOverlayLayer } from "../overlay-layer";
import { focusTabStop } from "../menu-focus";

export type MenubarSubmenuItem = {
  label: string;
  onSelect?: () => void;
  disabled?: boolean;
  danger?: boolean;
  shortcut?: string;
  icon?: JSX.Element;
};

export type MenubarItem = MenubarSubmenuItem & {
  items?: MenubarSubmenuItem[];
};

export type MenubarMenu = {
  label: string;
  items: MenubarItem[];
};

export type MenubarProps = {
  menus: MenubarMenu[];
  label: string;
  class?: string;
  /** Extra classes for the top-level menu buttons. */
  triggerClass?: string;
  /** Extra classes for each open dropdown panel. */
  menuClass?: string;
  /** Extra classes for nested submenu panels. */
  submenuClass?: string;
  /** Extra classes for every menu and submenu item button. */
  itemClass?: string;
};

export function Menubar(props: MenubarProps) {
  const id = createUniqueId();
  const [openMenu, setOpenMenu] = createSignal<number | null>(null);
  const [submenu, setSubmenu] = createSignal<number | null>(null);
  const [submenuSide, setSubmenuSide] = createSignal<"right" | "left">("right");
  const [focusIndex, setFocusIndex] = createSignal(0);
  const [menuOffset, setMenuOffset] = createSignal(0);
  let root: HTMLDivElement | undefined;
  const topButtons: (HTMLButtonElement | undefined)[] = [];
  const [menuPanelEl, setMenuPanelEl] = createSignal<HTMLDivElement>();
  const [submenuPanelEl, setSubmenuPanelEl] = createSignal<HTMLDivElement>();

  const layer = createOverlayLayer({
    active: () => openMenu() !== null,
    panel: menuPanelEl,
    origin: () => topButtons[openMenu() ?? -1],
    escape: () =>
      openMenu() !== null &&
      (root?.contains(document.activeElement) === true || menuPanelEl()?.contains(document.activeElement) === true),
  });

  const submenuLayer = createOverlayLayer({
    active: () => openMenu() !== null && submenu() !== null,
    panel: submenuPanelEl,
    origin: () => {
      const menuIndex = openMenu();
      const itemIndex = submenu();
      if (menuIndex === null || itemIndex === null) return undefined;
      return root?.querySelector<HTMLElement>(
        `[data-menubar-menu="${menuIndex}"][data-menubar-item="${itemIndex}"]`,
      );
    },
    escape: () =>
      submenu() !== null &&
      (submenuPanelEl()?.contains(document.activeElement) === true ||
        menuPanelEl()?.contains(document.activeElement) === true),
  });

  const closeAll = (restoreFocus = true) => {
    const open = openMenu();
    setOpenMenu(null);
    setSubmenu(null);
    if (restoreFocus && open !== null) topButtons[open]?.focus();
  };

  const menuButtons = (menuIndex: number) =>
    Array.from(
      document
        .getElementById(`${id}-menu-${menuIndex}`)
        ?.querySelectorAll<HTMLButtonElement>(`[data-menubar-menu="${menuIndex}"]`) ?? [],
    ).filter((button) => !button.disabled);

  const submenuButtons = (menuIndex: number, itemIndex: number) =>
    Array.from(
      document
        .getElementById(`${id}-submenu-${menuIndex}-${itemIndex}`)
        ?.querySelectorAll<HTMLButtonElement>(`[data-menubar-submenu="${menuIndex}-${itemIndex}"]`) ?? [],
    ).filter((button) => !button.disabled);

  const focusMenuItem = (menuIndex: number, position: number) => {
    const list = menuButtons(menuIndex);
    if (list.length === 0) return;
    const next = ((position % list.length) + list.length) % list.length;
    list[next].focus();
  };

  const focusSubmenuItem = (menuIndex: number, itemIndex: number, position: number) => {
    const list = submenuButtons(menuIndex, itemIndex);
    if (list.length === 0) return;
    const next = ((position % list.length) + list.length) % list.length;
    list[next].focus();
  };

  const openMenuAt = (index: number, focusFirst: boolean) => {
    setFocusIndex(index);
    setOpenMenu(index);
    setSubmenu(null);
    if (focusFirst) queueMicrotask(() => focusMenuItem(index, 0));
  };

  const openSubmenuAt = (menuIndex: number, itemIndex: number, focusFirst: boolean) => {
    setSubmenu(itemIndex);
    setSubmenuSide("right");
    queueMicrotask(() => {
      const rect = document.getElementById(`${id}-submenu-${menuIndex}-${itemIndex}`)?.getBoundingClientRect();
      if (rect && rect.right > window.innerWidth - 8 && rect.left > rect.width + 8) setSubmenuSide("left");
      if (focusFirst) focusSubmenuItem(menuIndex, itemIndex, 0);
    });
  };

  // A panel is anchored to its trigger; on a narrow viewport a middle or
  // trailing menu would hang past the edge, so it is shifted back inside.
  const placeMenu = (menuIndex: number) => {
    const panel = document.getElementById(`${id}-menu-${menuIndex}`);
    const trigger = topButtons[menuIndex];
    if (!panel || !trigger) return;
    const margin = 8;
    const left = trigger.getBoundingClientRect().left;
    const maxLeft = Math.max(margin, window.innerWidth - margin - panel.offsetWidth);
    setMenuOffset(Math.max(margin, Math.min(left, maxLeft)) - left);
  };

  createEffect(
    () => openMenu(),
    (menu) => {
      if (menu === null) {
        setMenuOffset(0);
        return;
      }
      queueMicrotask(() => placeMenu(menu));
      const onResize = () => placeMenu(menu);
      const onPointerDown = (event: PointerEvent) => {
        if (!root?.contains(event.target as Node)) closeAll(false);
      };
      document.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("resize", onResize);
      return () => {
        document.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("resize", onResize);
      };
    },
  );

  return (
    <div ref={root} role="menubar" aria-label={props.label} class={`relative inline-flex flex-wrap items-center gap-0.5 ${props.class ?? ""}`}>
      <For each={props.menus}>
        {(menu, menuIndex) => (
          <div role="none" class="relative">
            <button
              ref={(element) => (topButtons[menuIndex()] = element)}
              type="button"
              role="menuitem"
              tabindex={(focusIndex() < props.menus.length ? focusIndex() : 0) === menuIndex() ? 0 : -1}
              aria-haspopup="menu"
              aria-expanded={(openMenu() === menuIndex() ? "true" : "false")}
              aria-controls={openMenu() === menuIndex() ? `${id}-menu-${menuIndex()}` : undefined}
              class={`ds-ring ds-press cursor-pointer rounded-sm px-2.5 py-1 text-base select-none pointer-coarse:min-h-11 ${
                openMenu() === menuIndex() ? "bg-subtle text-ink ds-pressed" : "text-ink hover:bg-subtle"
              } ${props.triggerClass ?? ""}`}
              onFocus={() => setFocusIndex(menuIndex())}
              onPointerEnter={() => {
                if (openMenu() !== null && openMenu() !== menuIndex()) openMenuAt(menuIndex(), false);
              }}
              onClick={() => {
                if (openMenu() === menuIndex()) closeAll();
                else openMenuAt(menuIndex(), true);
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                  event.preventDefault();
                  const step = event.key === "ArrowRight" ? 1 : -1;
                  const next = (menuIndex() + step + props.menus.length) % props.menus.length;
                  setFocusIndex(next);
                  topButtons[next]?.focus();
                  if (openMenu() !== null) openMenuAt(next, false);
                } else if (event.key === "Home" || event.key === "End") {
                  event.preventDefault();
                  const next = event.key === "Home" ? 0 : props.menus.length - 1;
                  setFocusIndex(next);
                  topButtons[next]?.focus();
                  if (openMenu() !== null) openMenuAt(next, false);
                } else if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  openMenuAt(menuIndex(), true);
                } else if (event.key === "Escape" && openMenu() !== null) {
                  if (!layer.ownsEscape()) return;
                  event.preventDefault();
                  closeAll();
                } else if (event.key === "Tab" && openMenu() !== null) {
                  event.preventDefault();
                  const open = openMenu();
                  const moved = focusTabStop(topButtons[open ?? -1], menuPanelEl(), event.shiftKey);
                  closeAll(false);
                  if (!moved && open !== null) topButtons[open]?.focus();
                }
              }}
            >
              {menu.label}
            </button>

            <Show when={openMenu() === menuIndex()}>
              <div
                ref={setMenuPanelEl}
                id={`${id}-menu-${menuIndex()}`}
                role="menu"
                aria-label={`${menu.label} menu`}
                style={{ left: `${menuOffset()}px` }}
                class={`ds-enter ds-enter-bottom absolute top-full left-0 z-30 mt-1 max-h-[calc(100dvh_-_2rem)] min-w-48 max-w-[calc(100vw_-_1rem)] overflow-y-auto overscroll-contain rounded-md border border-border bg-surface p-1 shadow-popover ${props.menuClass ?? ""}`}
                onKeyDown={(event) => {
                  const list = menuButtons(menuIndex());
                  const active = document.activeElement as HTMLElement | null;
                  const current = list.findIndex((button) => button === active);
                  const owner = active?.dataset.menubarMenu;
                  const itemIndex = owner === String(menuIndex()) ? Number(active?.dataset.menubarItem) : Number.NaN;
                  const item = Number.isInteger(itemIndex) ? props.menus[menuIndex()].items[itemIndex] : undefined;

                  if (event.key === "Escape") {
                    if (!layer.ownsEscape()) return;
                    event.preventDefault();
                    closeAll();
                  } else if (event.key === "Tab") {
                    event.preventDefault();
                    const moved = focusTabStop(topButtons[menuIndex()], menuPanelEl(), event.shiftKey);
                    closeAll(false);
                    if (!moved) topButtons[menuIndex()]?.focus();
                  } else if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setSubmenu(null);
                    focusMenuItem(menuIndex(), current + 1);
                  } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setSubmenu(null);
                    focusMenuItem(menuIndex(), current <= 0 ? list.length - 1 : current - 1);
                  } else if (event.key === "Home" || event.key === "End") {
                    event.preventDefault();
                    setSubmenu(null);
                    focusMenuItem(menuIndex(), event.key === "Home" ? 0 : list.length - 1);
                  } else if (event.key === "ArrowRight") {
                    event.preventDefault();
                    if (item?.items?.length) openSubmenuAt(menuIndex(), itemIndex, true);
                    else if (props.menus.length > 1) {
                      const next = (menuIndex() + 1) % props.menus.length;
                      openMenuAt(next, true);
                    }
                  } else if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    if (submenu() !== null) {
                      setSubmenu(null);
                      focusMenuItem(menuIndex(), current);
                    } else if (props.menus.length > 1) {
                      const next = (menuIndex() - 1 + props.menus.length) % props.menus.length;
                      openMenuAt(next, true);
                    }
                  }
                }}
              >
                <For each={menu.items}>
                  {(item, itemIndex) => (
                    <div role="none" class="relative">
                      <button
                        type="button"
                        role="menuitem"
                        tabindex={-1}
                        data-menubar-menu={menuIndex()}
                        data-menubar-item={itemIndex()}
                        aria-disabled={item.disabled ? "true" : undefined}
                        aria-haspopup={item.items?.length ? "menu" : undefined}
                        aria-expanded={(item.items?.length) ? (submenu() === itemIndex() ? "true" : "false") : undefined}
                        aria-controls={item.items?.length && submenu() === itemIndex()
                            ? `${id}-submenu-${menuIndex()}-${itemIndex()}`
                            : undefined
                        }
                        class={`ds-ring flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-left text-base pointer-coarse:min-h-11 transition-[background-color] duration-[var(--aui-duration-instant)] ease-[var(--aui-ease)] aria-disabled:cursor-not-allowed aria-disabled:opacity-50 ${
                          item.danger ? "text-danger" : "text-ink"
                        } hover:bg-subtle focus:bg-subtle ${submenu() === itemIndex() ? "bg-subtle" : ""} ${props.itemClass ?? ""}`}
                        onKeyDown={(event) => {
                          if (event.key !== "Enter" && event.key !== " " && event.key !== "ArrowRight") return;
                          if (!item.items?.length || item.disabled) return;
                          event.preventDefault();
                          if (submenu() === itemIndex()) setSubmenu(null);
                          else openSubmenuAt(menuIndex(), itemIndex(), true);
                        }}
                        onPointerEnter={() => {
                          if (item.items?.length && !item.disabled) openSubmenuAt(menuIndex(), itemIndex(), false);
                          else if (!item.items?.length) setSubmenu(null);
                        }}
                        onClick={() => {
                          if (item.disabled) return;
                          if (item.items?.length) {
                            if (submenu() === itemIndex()) setSubmenu(null);
                            else openSubmenuAt(menuIndex(), itemIndex(), false);
                          } else {
                            item.onSelect?.();
                            closeAll();
                          }
                        }}
                      >
                        <Show when={item.icon}>
                          <span class="flex h-4 w-4 shrink-0 items-center justify-center text-muted" aria-hidden="true">
                            {item.icon}
                          </span>
                        </Show>
                        <span class="min-w-0 flex-1 [overflow-wrap:anywhere]">{item.label}</span>
                        <Show when={item.shortcut}>
                          <kbd class="shrink-0 font-mono text-xs text-muted">{item.shortcut}</kbd>
                        </Show>
                        <Show when={item.items?.length}>
                          <ChevronRight size={12} aria-hidden="true" class="shrink-0 text-muted" />
                        </Show>
                      </button>

                      <Show when={item.items?.length && submenu() === itemIndex()}>
                        <div
                          ref={setSubmenuPanelEl}
                          id={`${id}-submenu-${menuIndex()}-${itemIndex()}`}
                          role="menu"
                          aria-label={item.label}
                          class={`ds-enter mt-1 w-full min-w-0 rounded-md border border-border bg-surface p-1 shadow-popover sm:absolute sm:top-0 sm:z-40 sm:-mt-1 sm:w-auto sm:min-w-48 sm:max-w-[calc(100vw_-_1rem)] ${
                            submenuSide() === "left" ? "sm:right-full sm:mr-1" : "sm:left-full sm:ml-1"
                          } ${props.submenuClass ?? ""}`}
                          onKeyDown={(event) => {
                            if (
                              event.key === "Escape" ||
                              event.key === "Tab" ||
                              event.key === "ArrowDown" ||
                              event.key === "ArrowUp" ||
                              event.key === "ArrowLeft" ||
                              event.key === "Home" ||
                              event.key === "End"
                            ) {
                              event.stopPropagation();
                            }
                            const list = submenuButtons(menuIndex(), itemIndex());
                            const current = list.findIndex((button) => button === document.activeElement);
                            if (event.key === "Escape") {
                              if (!submenuLayer.ownsEscape()) return;
                              event.preventDefault();
                              setSubmenu(null);
                              queueMicrotask(() =>
                                root
                                  ?.querySelector<HTMLButtonElement>(
                                    `[data-menubar-menu="${menuIndex()}"][data-menubar-item="${itemIndex()}"]`,
                                  )
                                  ?.focus(),
                              );
                            } else if (event.key === "Tab") {
                              event.preventDefault();
                              const moved = focusTabStop(topButtons[menuIndex()], menuPanelEl(), event.shiftKey);
                              closeAll(false);
                              if (!moved) topButtons[menuIndex()]?.focus();
                            } else if (event.key === "ArrowDown") {
                              event.preventDefault();
                              focusSubmenuItem(menuIndex(), itemIndex(), current + 1);
                            } else if (event.key === "ArrowUp") {
                              event.preventDefault();
                              focusSubmenuItem(menuIndex(), itemIndex(), current <= 0 ? list.length - 1 : current - 1);
                            } else if (event.key === "Home" || event.key === "End") {
                              event.preventDefault();
                              focusSubmenuItem(menuIndex(), itemIndex(), event.key === "Home" ? 0 : list.length - 1);
                            } else if (event.key === "ArrowLeft") {
                              event.preventDefault();
                              setSubmenu(null);
                              queueMicrotask(() =>
                                root
                                  ?.querySelector<HTMLButtonElement>(
                                    `[data-menubar-menu="${menuIndex()}"][data-menubar-item="${itemIndex()}"]`,
                                  )
                                  ?.focus(),
                              );
                            }
                          }}
                        >
                          <For each={item.items}>
                            {(child) => (
                              <button
                                type="button"
                                role="menuitem"
                                tabindex={-1}
                                data-menubar-submenu={`${menuIndex()}-${itemIndex()}`}
                                aria-disabled={child.disabled ? "true" : undefined}
                                class={`ds-ring flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-left text-base pointer-coarse:min-h-11 transition-[background-color] duration-[var(--aui-duration-instant)] ease-[var(--aui-ease)] aria-disabled:cursor-not-allowed aria-disabled:opacity-50 ${
                                  child.danger ? "text-danger" : "text-ink"
                                } hover:bg-subtle focus:bg-subtle ${props.itemClass ?? ""}`}
                                onClick={() => {
                                  if (child.disabled) return;
                                  child.onSelect?.();
                                  closeAll();
                                }}
                              >
                                <Show when={child.icon}>
                                  <span class="flex h-4 w-4 shrink-0 items-center justify-center text-muted" aria-hidden="true">
                                    {child.icon}
                                  </span>
                                </Show>
                                <span class="min-w-0 flex-1 [overflow-wrap:anywhere]">{child.label}</span>
                                <Show when={child.shortcut}>
                                  <kbd class="shrink-0 font-mono text-xs text-muted">{child.shortcut}</kbd>
                                </Show>
                              </button>
                            )}
                          </For>
                        </div>
                      </Show>
                    </div>
                  )}
                </For>
              </div>
            </Show>
          </div>
        )}
      </For>
    </div>
  );
}
