import { createEffect, createSignal, createUniqueId, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Check, ChevronDown } from "@lucide/solid";
import { createOverlayLayer } from "../overlay-layer";
import { focusTabStop } from "../menu-focus";


export type MenuItem = {
  label: string;
  onSelect?: () => void;
  disabled?: boolean;
  danger?: boolean;
  shortcut?: string;
  icon?: JSX.Element;
  checked?: boolean;
};

export type MenuGroup = { label?: string; items: MenuItem[] };

export type DropdownMenuProps = {
  label: string;
  children: JSX.Element;
  groups: MenuGroup[];
  class?: string;
  /** Extra classes for the trigger button. */
  triggerClass?: string;
  /** Extra classes for the menu panel. */
  panelClass?: string;
  /** Extra classes for each group block. */
  groupClass?: string;
  /** Extra classes for each group label. */
  groupLabelClass?: string;
  /** Extra classes for each menu item button. */
  itemClass?: string;
};

export function DropdownMenu(props: DropdownMenuProps) {
  const id = createUniqueId();
  const [open, setOpen] = createSignal(false);
  const [activeIndex, setActiveIndex] = createSignal(-1);
  let trigger: HTMLButtonElement | undefined;
  const [panelEl, setPanelEl] = createSignal<HTMLDivElement>();

  const layer = createOverlayLayer({
    active: open,
    panel: panelEl,
    origin: () => trigger,
    escape: () => open() && panelEl()?.contains(document.activeElement) === true,
  });
  const entries = () =>
    props.groups.flatMap((group) => group.items.map((item) => item));

  const close = (restoreFocus = true) => {
    setOpen(false);
    setActiveIndex(-1);
    if (restoreFocus) trigger?.focus();
  };

  const [panelAlign, setPanelAlign] = createSignal<"start" | "end">("start");
  const [panelSide, setPanelSide] = createSignal<"below" | "above">("below");
  const [panelOffset, setPanelOffset] = createSignal(0);

  const placePanel = () => {
    if (!trigger || !panelEl()) return;
    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panelEl()!.getBoundingClientRect();
    const align = triggerRect.left + panelRect.width > window.innerWidth - 8 ? "end" : "start";
    setPanelAlign(align);
    const fitsBelow = triggerRect.bottom + 4 + panelRect.height <= window.innerHeight - 8;
    const fitsAbove = triggerRect.top - 4 - panelRect.height >= 8;
    setPanelSide(!fitsBelow && fitsAbove ? "above" : "below");
    // A panel wider than the trigger is pinned to one edge; on a narrow
    // viewport that still overflows, so measure and nudge it back inside.
    const margin = 8;
    const maxLeft = Math.max(margin, window.innerWidth - margin - panelRect.width);
    const left = align === "end" ? triggerRect.right - panelRect.width : triggerRect.left;
    setPanelOffset(Math.max(margin, Math.min(left, maxLeft)) - triggerRect.left);
  };

  createEffect(
    () => open(),
    (isOpen) => {
      if (!isOpen) {
        setPanelAlign("start");
        setPanelSide("below");
        setPanelOffset(0);
        return;
      }
      queueMicrotask(placePanel);
      window.addEventListener("resize", placePanel);
      return () => window.removeEventListener("resize", placePanel);
    },
  );

  createEffect(
    () => open(),
    (isOpen) => {
      if (!isOpen) return;
      const onPointerDown = (event: PointerEvent) => {
        const target = event.target;
        if (!(target instanceof Node)) return;
        if (trigger?.contains(target) || layer.contains(target)) return;
        close(false);
      };
      document.addEventListener("pointerdown", onPointerDown);
      return () => document.removeEventListener("pointerdown", onPointerDown);
    },
  );

  const focusItem = (position: number) => {
    const list = entries()
      .map((item, index) => ({ item, index }))
      .filter((entry) => !entry.item.disabled);
    if (list.length === 0) return;
    const next = ((position % list.length) + list.length) % list.length;
    const entry = list[next];
    setActiveIndex(entry.index);
    panelEl()?.querySelector<HTMLButtonElement>(`[data-menu-index="${entry.index}"]`)?.focus();
  };

  createEffect(
    () => open(),
    (isOpen) => {
      if (isOpen) queueMicrotask(() => focusItem(0));
    },
  );

  return (
    <div class={`relative inline-flex ${props.class ?? ""}`}>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="menu"
        aria-expanded={(open() ? "true" : "false")}
        aria-controls={open() ? `${id}-menu` : undefined}
        class={`ds-ring ds-press inline-flex cursor-pointer items-center gap-2 rounded-md border border-control-border bg-surface px-3 py-1.5 text-base text-ink shadow-card select-none pointer-coarse:min-h-11 hover:bg-subtle ${props.triggerClass ?? ""}`}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if ((event.key === "ArrowDown" || event.key === "ArrowUp") && !open()) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {props.children}
        <ChevronDown size={14} aria-hidden="true" class={`text-muted transition-transform duration-[var(--aui-duration-quick)] ease-[var(--aui-ease)] motion-reduce:transition-none ${open() ? "rotate-180" : ""}`} />
      </button>

      <Show when={open()}>
        <div
          ref={setPanelEl}
          id={`${id}-menu`}
          role="menu"
          aria-label={props.label}
          style={{ left: `${panelOffset()}px` }}
          class={`ds-enter ds-enter-bottom absolute z-20 max-h-[calc(100dvh_-_2rem)] min-w-56 max-w-[calc(100vw_-_1rem)] overflow-y-auto overscroll-contain rounded-md border border-border bg-surface p-1 shadow-popover ${panelSide() === "above" ? "ds-enter-top bottom-full mb-1" : "top-full mt-1"} ${props.panelClass ?? ""}`}
          onKeyDown={(event) => {
            const list = entries()
              .map((item, index) => ({ item, index }))
              .filter((entry) => !entry.item.disabled);
            const current = list.findIndex((entry) => entry.index === activeIndex());
            if (event.key === "Escape") {
              if (!layer.ownsEscape()) return;
              event.preventDefault();
              close();
            } else if (event.key === "ArrowDown") {
              event.preventDefault();
              focusItem(current + 1);
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              focusItem(current <= 0 ? list.length - 1 : current - 1);
            } else if (event.key === "Home") {
              event.preventDefault();
              focusItem(0);
            } else if (event.key === "End") {
              event.preventDefault();
              focusItem(list.length - 1);
            } else if (event.key === "Tab") {
              event.preventDefault();
              const moved = focusTabStop(trigger, panelEl(), event.shiftKey);
              close(false);
              if (!moved) trigger?.focus();
            }
          }}
        >
          <For each={props.groups}>
            {(group, groupIndex) => {
              const groupId = `${id}-group-${groupIndex()}`;
              return (
              <div
                role={group.label ? "group" : undefined}
                aria-labelledby={group.label ? groupId : undefined}
                class={`${groupIndex() === 0 ? "" : "mt-1 border-t border-border pt-1"} ${props.groupClass ?? ""}`}
              >
                <Show when={group.label}>
                  <div id={groupId} class={`px-2 pt-1 pb-1 text-xs text-muted ${props.groupLabelClass ?? ""}`}>{group.label}</div>
                </Show>
                <For each={group.items}>
                  {(item) => (
                    <button
                      type="button"
                      role={item.checked === undefined ? "menuitem" : "menuitemcheckbox"}
                      data-menu-item
                      data-menu-index={entries().indexOf(item)}
                      aria-disabled={item.disabled ? "true" : undefined}
                      aria-checked={(item.checked === undefined) ? undefined : (item.checked ? "true" : "false")}
                      class={`ds-ring flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-left text-base pointer-coarse:min-h-11 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 ${
                        item.danger ? "text-danger" : "text-ink"
                      } hover:bg-subtle focus:bg-subtle ${props.itemClass ?? ""}`}
                      onClick={() => {
                        if (item.disabled) return;
                        item.onSelect?.();
                        close();
                      }}
                      onFocus={() => setActiveIndex(entries().indexOf(item))}
                    >
                      <span class="flex h-4 w-4 shrink-0 items-center justify-center text-muted" aria-hidden="true">
                        <Show when={item.checked !== undefined}>
                          {item.checked ? (
                            <Check size={14} aria-hidden="true" />
                          ) : null}
                        </Show>
                        <Show when={item.icon}>{item.icon}</Show>
                      </span>
                      <span class="min-w-0 flex-1 [overflow-wrap:anywhere]">{item.label}</span>
                      <Show when={item.shortcut}>
                        <kbd class="shrink-0 font-mono text-xs text-muted">{item.shortcut}</kbd>
                      </Show>
                    </button>
                  )}
                </For>
              </div>
              );
            }}
          </For>
        </div>
      </Show>
    </div>
  );
}
