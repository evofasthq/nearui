import { createEffect, createMemo, createSignal, createUniqueId, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { ComposerMenuSection } from "./types";
import { Check } from "./icons";

export type MenuProps = {
  open: boolean;
  onClose: () => void;
  /** Element the menu is anchored to. */
  trigger: () => HTMLElement | undefined;
  /** The `.ccc` root the menu is positioned inside. */
  root: () => HTMLElement | undefined;
  width?: number;
  /** Full-root-width sheet that opens above the whole composer. */
  wide?: boolean;
  align?: "start" | "end";
  inline?: boolean;
  role?: "menu" | "listbox";
  label?: string;
  head?: JSX.Element;
  sections: ComposerMenuSection[];
  onSelect: (id: string) => void;
  /** Extra classes for the menu surface. */
  class?: string;
};

type Placement = {
  top: number;
  left: number;
  width: number;
  up: boolean;
  fromTop: number;
  fromLeft: number;
  maxHeight: number;
};

const GAP = 8;

/**
 * Morphing popover. Placement and clip-path origin are the algorithm measured
 * in the original: the panel collapses into a trigger-height band, then
 * clip-path animates to the full panel (380ms open / 260ms close).
 */
export default function Menu(props: MenuProps) {
  let menuEl: HTMLDivElement | undefined;
  let panelEl: HTMLDivElement | undefined;
  let listEl: HTMLDivElement | undefined;

  const [openAttr, setOpenAttr] = createSignal(false);
  const [placing, setPlacing] = createSignal(true);
  const [hidden, setHidden] = createSignal(true);
  const [placement, setPlacement] = createSignal<Placement>({
    top: 0,
    left: 0,
    width: props.width ?? 260,
    up: true,
    fromTop: 0,
    fromLeft: 0,
    maxHeight: 0,
  });
  const [index, setIndex] = createSignal(0);
  const [hover, setHover] = createSignal(false);
  const [fill, setFill] = createSignal({ y: 0, h: 0, glide: false });
  let wasHovering = false;

  const optionBase = `ccc-option-${createUniqueId()}`;

  const rows = () => props.sections.flatMap((section) => section.rows);
  // Flat start index per section, so a row's id and active index come from
  // its current position instead of a counter that outlives re-creation.
  const sectionOffsets = createMemo(() => {
    let offset = 0;
    return props.sections.map((section) => {
      const start = offset;
      offset += section.rows.length;
      return start;
    });
  });
  const activeIndex = () => Math.min(index(), Math.max(0, rows().length - 1));
  const rowAt = (i: number) => panelEl?.querySelector<HTMLElement>(`[data-index="${i}"]`);

  /** Measure and apply the panel geometry. Safe to re-run on resize. */
  function position() {
    const triggerEl = props.trigger();
    const rootEl = props.root();
    if (!triggerEl || !rootEl || !menuEl || !panelEl) return;

    const view = { top: 0, left: 0, right: innerWidth, bottom: innerHeight };
    const rootRect = rootEl.getBoundingClientRect();
    const rootWidth = rootEl.offsetWidth || rootRect.width;
    const scale = rootRect.width / rootWidth || 1;
    const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi));

    // Never wider than the composer: narrower than the viewport is not enough,
    // because the composer may sit inside a clipping ancestor (a card with
    // overflow: hidden) at mobile widths.
    const width = Math.min(
      props.wide ? rootWidth : (props.width ?? 260),
      rootWidth,
      (view.right - view.left) / scale - 16,
    );
    menuEl.style.width = `${width}px`;
    panelEl.style.maxHeight = "";

    const panelW = width * scale;
    const natural = panelEl.offsetHeight * scale;
    const pad = GAP * scale;
    const lift = props.wide ? -6 * scale : 0;
    const gap = GAP * scale;

    const triggerRect = triggerEl.getBoundingClientRect();
    const anchor = props.wide ? rootRect : triggerRect;

    const above = anchor.top + lift - (view.top + gap);
    const below = view.bottom - gap - (anchor.bottom + pad);
    const up = props.wide
      ? above >= Math.min(natural, 160 * scale) || above >= below
      : above >= natural || above >= below;
    const available = Math.min(natural, Math.max(0, up ? above : below));

    const top = clamp(
      up ? anchor.top + lift - available : anchor.bottom + pad,
      view.top + gap,
      view.bottom - gap - available,
    );
    const desiredLeft = props.wide
      ? rootRect.left
      : props.align === "start"
        ? triggerRect.left
        : triggerRect.right - panelW;
    const minLeft = Math.max(view.left + gap, rootRect.left);
    const maxLeft = Math.min(view.right - gap - panelW, rootRect.right - panelW);
    const left =
      maxLeft >= minLeft ? clamp(desiredLeft, minLeft, maxLeft) : rootRect.left;

    panelEl.style.maxHeight = `${available / scale}px`;

    setPlacement({
      top: (top - rootRect.top) / scale,
      left: (left - rootRect.left) / scale,
      width,
      up,
      fromTop: (up ? clamp(available - triggerRect.height, 0, available - 1) : 0) / scale,
      fromLeft: clamp(triggerRect.left - left, 0, panelW - 1) / scale,
      maxHeight: available / scale,
    });

    // Apply the collapsed clip before flipping data-open, so the morph has
    // a real start state to animate from.
    void panelEl.getBoundingClientRect();
    setPlacing(false);
    setOpenAttr(true);
  }

  createEffect(
    () => props.open,
    (isOpen) => {
      if (!isOpen) {
        setOpenAttr(false);
        setHover(false);
        const timer = setTimeout(() => setHidden(true), 320);
        return () => clearTimeout(timer);
      }
      setHidden(false);
      const frame = requestAnimationFrame(() => {
        position();
        const checked = rows().findIndex((row) => row.checked);
        setIndex(checked > 0 ? checked : 0);
        // A mouse click leaves the trigger unfocused for keyboard purposes;
        // a keyboard open leaves it :focus-visible. Show the active row only
        // in the second case, so Enter never activates an invisible option.
        const openedByKeyboard = props.trigger()?.matches(":focus-visible") ?? false;
        queueMicrotask(() => (props.head ? listEl ?? panelEl : panelEl)?.focus({ preventScroll: true }));
        if (openedByKeyboard) setHover(true);
      });
      return () => cancelAnimationFrame(frame);
    },
  );

  // Keep the anchored panel inside the composer and the viewport when the
  // window, visual viewport, composer or trigger resizes (rotation, drawers).
  createEffect(
    () => props.open,
    (isOpen) => {
      if (!isOpen) return;
      const update = position;
      window.addEventListener("resize", update);
      window.visualViewport?.addEventListener("resize", update);
      let observer: ResizeObserver | undefined;
      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(update);
        const root = props.root();
        const trigger = props.trigger();
        if (root) observer.observe(root);
        if (trigger) observer.observe(trigger);
      }
      return () => {
        window.removeEventListener("resize", update);
        window.visualViewport?.removeEventListener("resize", update);
        observer?.disconnect();
      };
    },
  );

  // A live list can shrink under the stored index; snap it to the nearest row
  // that still exists so keyboard moves continue from a valid place.
  createEffect(
    () => ({ current: index(), count: rows().length }),
    ({ current, count }) => {
      if (count > 0 && current >= count) setIndex(count - 1);
    },
  );

  // Keep the active row inside the panel: reveal it after every index change
  // (arrow keys on a scrolled panel) and after the list itself changes.
  createEffect(
    () => ({ rowIndex: activeIndex(), open: openAttr(), hovering: hover(), rows: rows() }),
    ({ rowIndex, open, hovering, rows: current }) => {
      if (!open || current.length === 0) return;
      const row = rowAt(rowIndex);
      if (!row) return;
      const gliding = wasHovering && hovering;
      wasHovering = hovering;
      setFill({ y: row.offsetTop, h: row.offsetHeight, glide: gliding });
      // Move the panel's own scroll box only; scrollIntoView would also drag
      // the page when the panel sits near a viewport edge.
      const panel = panelEl!;
      const top = row.offsetTop;
      const bottom = top + row.offsetHeight;
      if (top < panel.scrollTop) panel.scrollTop = top;
      else if (bottom > panel.scrollTop + panel.clientHeight) {
        panel.scrollTop = bottom - panel.clientHeight;
      }
    },
  );

  createEffect(
    () => props.open,
    (isOpen) => {
      if (!isOpen) return;
      const onPointerDown = (event: PointerEvent) => {
        const target = event.target as Node | null;
        if (!target) return;
        if (panelEl?.contains(target) || props.trigger()?.contains(target)) return;
        props.onClose();
      };
      document.addEventListener("pointerdown", onPointerDown);
      return () => document.removeEventListener("pointerdown", onPointerDown);
    },
  );

  function onKeyDown(event: KeyboardEvent) {
    const last = rows().length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(last, activeIndex() + 1),
      ArrowUp: Math.max(0, activeIndex() - 1),
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      setIndex(moves[event.key]!);
      setHover(true);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const row = rows()[activeIndex()];
      if (row) props.onSelect(row.id);
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      props.onClose();
      props.trigger()?.focus({ preventScroll: true });
      return;
    }
    if (event.key === "Tab") {
      props.onClose();
    }
  }

  return (
    <div
      ref={(el) => (menuEl = el)}
      class="ccc__menu"
      data-open={openAttr()}
      data-placing={placing()}
      data-up={placement().up}
      data-inline={props.inline ? "" : undefined}
      data-above={props.wide && placement().up ? "" : undefined}
      style={{
        display: hidden() ? "none" : undefined,
        top: `${placement().top}px`,
        left: `${placement().left}px`,
        width: `${placement().width}px`,
        "--from-top": `${placement().fromTop}px`,
        "--from-left": `${placement().fromLeft}px`,
        "--from-bottom": placement().up ? "0px" : "calc(100% - 12px)",
        "--from-radius": "var(--aui-radius-sm)",
      }}
      inert={!openAttr()}
    >
      <div
        ref={(el) => (panelEl = el)}
        class={`ccc__menu-panel ds-glass ${props.class ?? ""}`}
        role={props.head ? "dialog" : (props.role ?? "menu")}
        tabindex={-1}
        aria-label={props.label}
        aria-activedescendant={!props.head && openAttr() && rows().length > 0 ? `${optionBase}-${activeIndex()}` : undefined}
        onKeyDown={onKeyDown}
        onPointerLeave={() => setHover(false)}
        style={{ "max-height": `${placement().maxHeight}px` }}
      >
        <span
          class="ccc__menu-fill"
          aria-hidden="true"
          data-glide={fill().glide ? "true" : "false"}
          style={{
            transform: `translateY(${fill().y}px)`,
            height: `${fill().h}px`,
            opacity: hover() ? 1 : 0,
          }}
        />
        <Show when={props.head}>
          <div class="ccc__menu-head">{props.head}</div>
        </Show>
        <div
          ref={(el) => (listEl = el)}
          role={props.head ? (props.role ?? "menu") : undefined}
          tabindex={props.head ? -1 : undefined}
          aria-label={props.head ? props.label : undefined}
          aria-activedescendant={props.head && openAttr() && rows().length > 0 ? `${optionBase}-${activeIndex()}` : undefined}
        >
        <For each={props.sections}>
          {(section, sectionIndex) => (
            <div class="ccc__menu-section" role="group" aria-label={section.title}>
              <Show when={section.title}>
                <div class="ccc__menu-title" aria-hidden="true">
                  {section.title}
                </div>
              </Show>
              <For each={section.rows}>
                {(row, rowIndex) => {
                  const i = () => sectionOffsets()[sectionIndex()]! + rowIndex();
                  return (
                    <div
                      id={`${optionBase}-${i()}`}
                      data-index={i()}
                      role={
                        props.role === "listbox"
                          ? "option"
                          : row.checked === undefined
                            ? "menuitem"
                            : "menuitemcheckbox"
                      }
                      aria-selected={(props.role === "listbox") ? (!!row.checked ? "true" : "false") : undefined}
                      aria-checked={(props.role !== "listbox" && row.checked !== undefined) ? (row.checked ? "true" : "false") : undefined}
                      data-checked={row.checked || undefined}
                      data-tone={row.tone}
                      class="ccc__option"
                      onPointerEnter={() => {
                        setIndex(i());
                        setHover(true);
                      }}
                      onClick={() => props.onSelect(row.id)}
                    >
                      <span class="ccc__option-logo" aria-hidden="true">
                        {row.icon}
                      </span>
                      <span class="ccc__option-text">
                        <span class="ccc__option-name" title={row.label} dir="auto">
                          {row.label}
                        </span>
                        <Show when={row.description}>
                          <span class="ccc__option-desc" dir="auto">
                            {row.description}
                          </span>
                        </Show>
                      </span>
                      <span class="ccc__option-check" aria-hidden="true">
                        <Check />
                      </span>
                    </div>
                  );
                }}
              </For>
            </div>
          )}
        </For>
        </div>
      </div>
    </div>
  );
}