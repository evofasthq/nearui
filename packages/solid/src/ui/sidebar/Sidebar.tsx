import { createEffect, createSignal, createUniqueId, For, onSettled, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Menu, PanelLeftClose, PanelLeftOpen, X } from "@lucide/solid";
import { Tooltip } from "../tooltip/Tooltip";

export type SidebarItem = {
  id: string;
  label: string;
  icon?: JSX.Element;
  href?: string;
  badge?: string | number;
  disabled?: boolean;
  onSelect?: () => void;
};

export type SidebarGroup = {
  label?: string;
  items: SidebarItem[];
};

export type SidebarProps = {
  groups: SidebarGroup[];
  /** Id of the current item, marked with aria-current. */
  current?: string;
  /** Accessible name of the navigation landmark. */
  label?: string;
  /** Visible rail title. Falls back to the label. */
  title?: string;
  /** Custom rail header (brand row), shown expanded only. Falls back to the title. */
  header?: JSX.Element;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  footer?: JSX.Element;
  class?: string;
  /** Extra classes for the rail header row. */
  headerClass?: string;
  /** Extra classes for the scrolling navigation list. */
  navClass?: string;
  /** Extra classes for each group label. */
  groupLabelClass?: string;
  /** Extra classes for every item control. */
  itemClass?: string;
  /** Extra classes for the item badge. */
  badgeClass?: string;
  /** Extra classes for the footer row. */
  footerClass?: string;
};

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export function Sidebar(props: SidebarProps) {
  const base = createUniqueId();
  const navId = `${base}-nav`;

  let triggerEl: HTMLButtonElement | undefined;
  let asideEl: HTMLElement | undefined;

  const [internalCollapsed, setInternalCollapsed] = createSignal(props.defaultCollapsed ?? false);
  const [mobileOpen, setMobileOpen] = createSignal(false);
  const [isDesktop, setIsDesktop] = createSignal(true);

  const collapsed = () => (props.collapsed !== undefined ? props.collapsed : internalCollapsed());
  const railCollapsed = () => collapsed() && isDesktop();

  function setCollapsed(next: boolean) {
    if (props.collapsed === undefined) setInternalCollapsed(next);
    props.onCollapsedChange?.(next);
  }

  function closeMobile() {
    setMobileOpen(false);
    queueMicrotask(() => triggerEl?.focus());
  }

  let swipeStart: { x: number; y: number; id: number } | undefined;

  const onAsidePointerDown = (event: PointerEvent) => {
    if (isDesktop() || !mobileOpen()) return;
    swipeStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
  };

  const onAsidePointerMove = (event: PointerEvent) => {
    if (!swipeStart || swipeStart.id !== event.pointerId || isDesktop()) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    if (dx >= 0 || Math.abs(dx) <= Math.abs(dy)) return;
    asideEl?.style.setProperty("transform", `translateX(${dx}px)`);
  };

  const onAsidePointerUp = (event: PointerEvent) => {
    if (!swipeStart || swipeStart.id !== event.pointerId || isDesktop()) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = undefined;
    asideEl?.style.removeProperty("transform");
    if (dx < -56 && Math.abs(dx) > Math.abs(dy)) {
      event.preventDefault();
      closeMobile();
    }
  };
  onSettled(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  });

  createEffect(
    () => ({ open: mobileOpen(), desktop: isDesktop() }),
    ({ open, desktop }) => {
    if (!open || desktop) return;
    const aside = asideEl;
    if (!aside) return;

    const focusables = () =>
      Array.from(aside.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((element) => element.getClientRects().length > 0);

    queueMicrotask(
      () => aside.querySelector<HTMLElement>('button[aria-label="Close navigation"]')?.focus() ?? focusables()[0]?.focus(),
    );

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMobile();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || !items.includes(document.activeElement as HTMLElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !items.includes(document.activeElement as HTMLElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
    },
  );

  return (
    <div class={`flex min-h-0 flex-col overflow-clip md:flex-row ${props.class ?? ""}`}>
      <div class="flex items-center gap-2 border-b border-border px-2 py-1.5 md:hidden">
        <button
          ref={triggerEl}
          type="button"
          aria-label="Open navigation"
          aria-expanded={(mobileOpen() ? "true" : "false")}
          aria-controls={navId}
          class="ds-ring flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-subtle hover:text-ink"
          onClick={() => setMobileOpen(true)}
        >
          <Menu size={18} aria-hidden="true" />
        </button>
        <span class="min-w-0 truncate text-base font-medium text-ink">{props.title ?? props.label ?? "Navigation"}</span>
      </div>

      <Show when={mobileOpen()}>
        <button
          type="button"
          aria-label="Close navigation"
          tabindex={-1}
          class="ds-fade-in fixed inset-0 z-30 cursor-pointer bg-backdrop md:hidden"
          onClick={() => closeMobile()}
        />
      </Show>

      <aside
        ref={asideEl}
        inert={!isDesktop() && !mobileOpen() ? true : undefined}
        aria-hidden={(!isDesktop() && !mobileOpen()) ? "true" : undefined}
        role={!isDesktop() && mobileOpen() ? "dialog" : undefined}
        aria-modal={(!isDesktop() && mobileOpen()) ? "true" : undefined}
        aria-label={!isDesktop() && mobileOpen() ? (props.label ?? "Navigation") : undefined}
        onPointerDown={onAsidePointerDown}
        onPointerMove={onAsidePointerMove}
        onPointerUp={onAsidePointerUp}
        onPointerCancel={onAsidePointerUp}
        class={`ds-glass flex h-full w-64 shrink-0 flex-col border-r border-border bg-surface transition-[width,transform] duration-[var(--aui-duration-standard)] ease-[var(--aui-ease)] motion-reduce:transition-none max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-40 max-md:w-[min(17rem,85vw)] max-md:touch-pan-y max-md:shadow-popover ${
          mobileOpen() ? "max-md:[transform:translateX(0)]" : "max-md:[transform:translateX(-100%)]"
        } ${railCollapsed() ? "md:w-16" : "md:w-60"}`} 
      >
        <div
          class={`flex h-14 shrink-0 items-center border-b border-border px-1.5 ${
            railCollapsed() ? "justify-center" : "gap-2"
          } ${props.headerClass ?? ""}`}
        >
          <Show when={!railCollapsed()}>
            <Show
              when={props.header}
              fallback={
                <span class="min-w-0 flex-1 truncate px-1 text-base font-medium text-ink">
                  {props.title ?? props.label ?? "Navigation"}
                </span>
              }
            >
              <span class="flex min-w-0 flex-1">{props.header}</span>
            </Show>
          </Show>
          <Tooltip label={collapsed() ? "Expand navigation" : "Collapse navigation"} side="right">
            <button
              type="button"
              aria-expanded={(!collapsed() ? "true" : "false")}
              aria-controls={navId}
              aria-label={collapsed() ? "Expand navigation" : "Collapse navigation"}
              class="ds-ring hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-subtle hover:text-ink md:flex"
              onClick={() => setCollapsed(!collapsed())}
            >
              <Show when={railCollapsed()} fallback={<PanelLeftClose size={16} aria-hidden="true" />}>
                <PanelLeftOpen size={16} aria-hidden="true" />
              </Show>
            </button>
          </Tooltip>
          <button
            type="button"
            aria-label="Close navigation"
            class="ds-ring flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-subtle hover:text-ink md:hidden"
            onClick={() => closeMobile()}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav id={navId} aria-label={props.label ?? "Navigation"} class={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${railCollapsed() ? "p-1.5" : "p-2"} ${props.navClass ?? ""}`}>
          <For each={props.groups}>
            {(group, groupIndex) => {
              const groupLabelId = () => `${base}-group-${groupIndex()}`;
              return (
                <div class={groupIndex() > 0 ? "mt-2 border-t border-border pt-2" : ""}>
                  <Show when={group.label}>
                    <p
                      id={groupLabelId()}
                      class={
                        railCollapsed()
                          ? "sr-only"
                          : `px-2 pb-1 text-xs font-medium text-muted [overflow-wrap:anywhere] ${props.groupLabelClass ?? ""}`
                      }
                    >
                      {group.label}
                    </p>
                  </Show>
                  <div role="group" aria-labelledby={group.label ? groupLabelId() : undefined}>
                    <ul class="grid gap-0.5">
                      <For each={group.items}>
                        {(item) => {
                          const isCurrent = () => props.current === item.id;
                          const itemStyles = () =>
                            `ds-ring relative flex min-h-11 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-left text-base transition-colors duration-[var(--aui-duration-instant)] [overflow-wrap:anywhere] ${
                              railCollapsed() ? "justify-center px-0" : ""
                            } ${
                              isCurrent() ? "ds-inset bg-subtle font-medium text-ink" : "text-muted hover:bg-subtle hover:text-ink"
                            } ${item.disabled ? "cursor-not-allowed opacity-50 hover:bg-transparent hover:text-muted" : ""} ${props.itemClass ?? ""}`;
                          const content = (
                            <>
                              <Show when={isCurrent()}>
                                <span
                                  aria-hidden="true"
                                  class="absolute top-1/2 left-0.5 h-4 w-0.5 -translate-y-1/2 rounded-full bg-primary"
                                />
                              </Show>
                              <Show when={item.icon || railCollapsed()}>
                                <span class="flex h-4 w-4 shrink-0 items-center justify-center" aria-hidden="true">
                                  <Show
                                    when={item.icon}
                                    fallback={
                                      railCollapsed() ? (
                                        <span class="text-sm font-medium">
                                          {item.label.trim().charAt(0).toUpperCase()}
                                        </span>
                                      ) : undefined
                                    }
                                  >
                                    {item.icon}
                                  </Show>
                                </span>
                              </Show>
                              <span class={railCollapsed() ? "sr-only" : "min-w-0 flex-1 truncate"}>{item.label}</span>
                              <Show when={!railCollapsed() && item.badge !== undefined}>
                                <span class={`shrink-0 rounded-sm bg-subtle px-1.5 py-0.5 text-xs text-muted ${props.badgeClass ?? ""}`}>
                                  {item.badge}
                                </span>
                              </Show>
                            </>
                          );

                          const activate = () => {
                            if (item.disabled) return;
                            item.onSelect?.();
                            if (mobileOpen()) closeMobile();
                          };

                          const control = (
                            <Show
                              when={item.href}
                              fallback={
                                <button
                                  type="button"
                                  disabled={item.disabled}
                                  aria-current={isCurrent() ? "page" : undefined}
                                  class={itemStyles()}
                                  onClick={activate}
                                >
                                  {content}
                                </button>
                              }
                            >
                              <a
                                href={item.disabled ? undefined : item.href}
                                aria-current={isCurrent() ? "page" : undefined}
                                aria-disabled={(item.disabled) ? "true" : undefined}
                                class={itemStyles()}
                                onClick={(event) => {
                                  if (item.disabled) {
                                    event.preventDefault();
                                    return;
                                  }
                                  activate();
                                }}
                              >
                                {content}
                              </a>
                            </Show>
                          );

                          return (
                            <li class="min-w-0">
                              <Show when={railCollapsed()} fallback={control}>
                                <Tooltip label={item.label} side="right" class="flex w-full">
                                  {control}
                                </Tooltip>
                              </Show>
                            </li>
                          );
                        }}
                      </For>
                    </ul>
                  </div>
                </div>
              );
            }}
          </For>
        </nav>

        <Show when={props.footer}>
          <div class={`mt-auto shrink-0 border-t border-border ${railCollapsed() ? "flex justify-center p-1.5" : "p-2"} ${props.footerClass ?? ""}`}>
            {props.footer}
          </div>
        </Show>
      </aside>
    </div>
  );
}
