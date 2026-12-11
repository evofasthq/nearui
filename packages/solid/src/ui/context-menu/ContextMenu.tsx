import { createEffect, createSignal, createUniqueId, For, onCleanup, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { createPortalTheme } from "../theme-scope";
import { createOverlayLayer } from "../overlay-layer";
import { focusTabStop } from "../menu-focus";

export type ContextMenuItem = {
  label: string;
  onSelect?: () => void;
  disabled?: boolean;
  danger?: boolean;
  shortcut?: string;
  icon?: JSX.Element;
  separatorBefore?: boolean;
};

export type ContextMenuProps = {
  items: ContextMenuItem[];
  label?: string;
  children: JSX.Element;
  class?: string;
  /** Extra classes for the transparent click-catcher behind the panel. */
  overlayClass?: string;
  /** Extra classes for the menu panel. */
  panelClass?: string;
  /** Extra classes for each item button. */
  itemClass?: string;
  /** Extra classes for the separators between items. */
  separatorClass?: string;
};

export function ContextMenu(props: ContextMenuProps) {
  const id = createUniqueId();
  const [open, setOpen] = createSignal(false);
  const [position, setPosition] = createSignal({ x: 0, y: 0 });
  let root: HTMLDivElement | undefined;
  const [panelEl, setPanelEl] = createSignal<HTMLDivElement>();

  const layer = createOverlayLayer({
    active: open,
    panel: panelEl,
    origin: () => root,
    escape: () =>
      open() &&
      (root?.contains(document.activeElement) === true || panelEl()?.contains(document.activeElement) === true),
  });
  const buttons: (HTMLButtonElement | undefined)[] = [];
  const theme = createPortalTheme(() => root, open);

  const enabledIndices = () =>
    props.items.map((item, index) => ({ item, index })).filter((entry) => !entry.item.disabled);

  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) root?.focus();
  };

  const openAt = (x: number, y: number) => {
    const margin = 8;
    setPosition({
      x: Math.min(Math.max(margin, x), Math.max(margin, window.innerWidth - margin)),
      y: Math.min(Math.max(margin, y), Math.max(margin, window.innerHeight - margin)),
    });
    setOpen(true);
  };

  const openFromKeyboard = () => {
    const rect = root?.getBoundingClientRect();
    openAt(rect ? rect.left + 16 : 16, rect ? rect.top + 16 : 16);
  };

  // iOS Safari never sends contextmenu for a long press on ordinary content,
  // so a touch press-and-hold opens the menu itself.
  let pressTimer: number | undefined;
  let pressOrigin: { x: number; y: number } | undefined;
  const cancelPress = () => {
    window.clearTimeout(pressTimer);
    pressTimer = undefined;
    pressOrigin = undefined;
  };
  onCleanup(cancelPress);

  const focusItem = (index: number) => {
    const list = enabledIndices();
    if (list.length === 0) return;
    const next = ((index % list.length) + list.length) % list.length;
    buttons[list[next].index]?.focus();
  };

  createEffect(
    () => open(),
    (isOpen) => {
    if (!isOpen) return;

    queueMicrotask(() => {
      if (!panelEl()) return;
      const margin = 8;
      const rect = panelEl()!.getBoundingClientRect();
      const current = position();
      let x = Math.max(margin, current.x);
      let y = Math.max(margin, current.y);
      if (x + rect.width > window.innerWidth - margin) x = Math.max(margin, window.innerWidth - rect.width - margin);
      if (y + rect.height > window.innerHeight - margin) y = Math.max(margin, window.innerHeight - rect.height - margin);
      setPosition({ x, y });
      focusItem(0);
    });

    const onScrollOrResize = (event?: Event) => {
      if (event?.type === "scroll" && panelEl()?.contains(event.target as Node)) return;
      close();
    };
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
    },
  );

  return (
    <div
      ref={root}
      tabindex={0}
      role="group"
      aria-label={props.label ?? "Context menu area"}
      class={`ds-ring cursor-context-menu rounded-md outline-offset-2 ${props.class ?? ""}`}
      onContextMenu={(event) => {
        event.preventDefault();
        cancelPress();
        openAt(event.clientX, event.clientY);
      }}
      onPointerDown={(event) => {
        if (event.pointerType !== "touch") return;
        cancelPress();
        pressOrigin = { x: event.clientX, y: event.clientY };
        pressTimer = window.setTimeout(() => {
          if (!pressOrigin) return;
          const { x, y } = pressOrigin;
          cancelPress();
          openAt(x, y);
        }, 500);
      }}
      onPointerMove={(event) => {
        if (!pressOrigin) return;
        if (Math.abs(event.clientX - pressOrigin.x) > 8 || Math.abs(event.clientY - pressOrigin.y) > 8) cancelPress();
      }}
      onPointerUp={cancelPress}
      onPointerCancel={cancelPress}
      onKeyDown={(event) => {
        if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
          event.preventDefault();
          openFromKeyboard();
        } else if (event.key === "Enter" && event.target === event.currentTarget) {
          event.preventDefault();
          openFromKeyboard();
        } else if (event.key === "Escape" && open()) {
          if (!layer.ownsEscape()) return;
          event.preventDefault();
          close();
        }
      }}
    >
      {props.children}

      <Show when={open()}>
        <Portal>
          <div
            class={`fixed inset-0 z-40 ${props.overlayClass ?? ""}`}
            aria-hidden="true"
            onPointerDown={(event) => {
              event.preventDefault();
              close();
            }}
            onContextMenu={(event) => event.preventDefault()}
          />
          <div
            ref={setPanelEl}
            id={`${id}-menu`}
            role="menu"
            aria-label={props.label ?? "Context menu"}
            style={{ left: `${position().x}px`, top: `${position().y}px` }}
            data-theme={theme().theme}
            class={`${theme().className}ds-enter ds-enter-bottom fixed z-50 max-h-[calc(100dvh_-_1rem)] min-w-48 max-w-[calc(100vw_-_1rem)] overflow-y-auto overscroll-contain rounded-md border border-border bg-surface p-1 shadow-popover ${props.panelClass ?? ""}`}
            onContextMenu={(event) => event.preventDefault()}
            onKeyDown={(event) => {
              const list = enabledIndices();
              const current = list.findIndex((entry) => buttons[entry.index] === document.activeElement);
              if (event.key === "Escape") {
                if (!layer.ownsEscape()) return;
                event.preventDefault();
                close();
              } else if (event.key === "Tab") {
                event.preventDefault();
                const moved = focusTabStop(root, panelEl(), event.shiftKey);
                close(false);
                if (!moved) root?.focus();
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
              }
            }}
          >
            <For each={props.items}>
              {(item, index) => (
                <>
                  <Show when={item.separatorBefore && index() > 0}>
                    <div role="separator" class={`my-1 h-px bg-border ${props.separatorClass ?? ""}`} />
                  </Show>
                  <button
                    ref={(element) => (buttons[index()] = element)}
                    type="button"
                    role="menuitem"
                    tabindex={-1}
                    aria-disabled={item.disabled ? "true" : undefined}
                    class={`ds-ring flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-left text-base pointer-coarse:min-h-11 transition-[background-color] duration-[var(--aui-duration-instant)] ease-[var(--aui-ease)] aria-disabled:cursor-not-allowed aria-disabled:opacity-50 ${
                      item.danger ? "text-danger" : "text-ink"
                    } hover:bg-subtle focus:bg-subtle ${props.itemClass ?? ""}`}
                    onClick={() => {
                      if (item.disabled) return;
                      item.onSelect?.();
                      close();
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
                  </button>
                </>
              )}
            </For>
          </div>
        </Portal>
      </Show>
    </div>
  );
}
