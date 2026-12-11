import {
  createEffect,
  createSignal,
  createUniqueId,
  For,
  Show,
  omit,
} from "solid-js";
import { Portal } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { createPortalTheme } from "../theme-scope";
import { createOverlayLayer } from "../overlay-layer";
import "./color-picker.css";

/** A preset: a color, or a color with a name ("Blue") read out and shown as its tooltip. */
export type ColorPreset = string | { value: string; label: string };

type Rgba = { r: number; g: number; b: number; a: number };
type Hsva = { h: number; s: number; v: number; a: number };

type ValueProps = {
  /** The color as hex – "#0190fe", or "#0190fecc" with opacity. Also takes #rgb and rgb() from outside. */
  value?: string;
  /** The starting color when value isn't controlled. */
  defaultValue?: string;
  /** Called on every change – while dragging too – with a lowercase hex string. */
  onValueChange?: (value: string) => void;
  /** Shows the opacity slider; below 100% the value gets two more digits (#rrggbbaa). */
  alpha?: boolean;
  /** Swatches under the sliders – one press picks one. */
  presets?: ColorPreset[];
};

export type ColorPickerPanelProps = Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange" | "children"
> &
  ValueProps & {
    /** Extra classes for the inner panel (area, sliders, hex field, presets). */
    panelClass?: string;
    /** Extra classes added to every preset swatch. */
    presetClass?: string;
  };

export type ColorPickerProps = Omit<
  Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "onClick">,
  "value" | "defaultValue" | "onChange" | "children" | "name" | "type"
> &
  { onClick?: (event: MouseEvent) => void } &
  ValueProps & {
    /** Whether the card is open – leave it out to let the picker handle it. */
    open?: boolean;
    /** Open from the start, without taking the focus. */
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** What the color is for – names the button and the card for screen readers. */
    label?: string;
    /** Shows the hex next to the swatch; off: only the swatch. */
    showValue?: boolean;
    /** sm 28px · md 32px high. */
    size?: "sm" | "md";
    /** Where the card opens; it flips when there is no room. */
    side?: "bottom" | "top";
    /** Which edges line up with the button. */
    align?: "start" | "end";
    /** Sends the hex with a form (a hidden input). */
    name?: string;
    /** Extra classes for the trigger button. */
    triggerClass?: string;
    /** Extra classes for the inner panel inside the popup. */
    panelClass?: string;
    /** Extra classes for the popup card. */
    popoverClass?: string;
    /** Extra classes added to every preset swatch. */
    presetClass?: string;
  };

const FALLBACK = "#0190fe";
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const hex2 = (n: number) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, "0");
const COMPLETE = /^(#?([0-9a-f]{6}|[0-9a-f]{8})|rgba?\(.*\))$/i;
const NUM = /^-?(\d+\.?\d*|\.\d+)%?$/;

/** "#0190fe", "0190FE", "#09f", "#0190fecc", "rgb(1, 144, 254)", "rgb(1 144 254 / 80%)" – or null. */
function parse(input: string): Rgba | null {
  const s = String(input ?? "").trim().toLowerCase();
  const h = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(s)?.[1];
  if (h) {
    const full = h.length <= 4 ? [...h].map((ch) => ch + ch).join("") : h;
    const n = (i: number) => parseInt(full.slice(i, i + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: full.length === 8 ? n(6) / 255 : 1 };
  }
  const body = /^rgba?\(([^)]*)\)$/.exec(s)?.[1];
  if (body == null) return null;
  const parts = body.trim().split(/\s*[,/]\s*|\s+/).filter(Boolean);
  if ((parts.length !== 3 && parts.length !== 4) || !parts.every((p) => NUM.test(p))) return null;
  const ch = (p: string) => clamp(Math.round(p.endsWith("%") ? parseFloat(p) * 2.55 : parseFloat(p)), 0, 255);
  const a =
    parts[3] == null
      ? 1
      : clamp(parts[3].endsWith("%") ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]), 0, 1);
  return { r: ch(parts[0]), g: ch(parts[1]), b: ch(parts[2]), a };
}

/** Lowercase #rrggbb – with alpha on and below 100%, #rrggbbaa. */
const format = (c: Rgba, withAlpha: boolean) =>
  `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}${withAlpha && c.a < 1 ? hex2(c.a * 255) : ""}`;
const paint = (c: Rgba) => `rgb(${Math.round(c.r)} ${Math.round(c.g)} ${Math.round(c.b)} / ${c.a})`;

function toRgba({ h, s, v, a }: Hsva): Rgba {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255);
  };
  return { r: f(5), g: f(3), b: f(1), a };
}

/** Grays have no hue (and black no saturation) – those keep what the picker had, so thumbs don't jump. */
function toHsva({ r, g, b, a }: Rgba, keepH: number, alpha?: boolean, keepS = 0): Hsva {
  const R = r / 255;
  const G = g / 255;
  const B = b / 255;
  const max = Math.max(R, G, B);
  const d = max - Math.min(R, G, B);
  let h = keepH;
  if (d > 0) {
    h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return { h, s: max === 0 ? keepS : d / max, v: max, a: alpha ? a : 1 };
}

const hueName = (h: number) =>
  h < 15
    ? "red"
    : h < 45
      ? "orange"
      : h < 70
        ? "yellow"
        : h < 165
          ? "green"
          : h < 195
            ? "cyan"
            : h < 255
              ? "blue"
              : h < 290
                ? "purple"
                : h < 335
                  ? "pink"
                  : "red";

/** Arrows ±1, with Shift ±10, Page Up/Down ±10, Home and End – the new value, or null for any other key. */
function keyStep(e: KeyboardEvent, now: number, max: number) {
  const step = e.shiftKey ? 10 : 1;
  const next: Record<string, number> = {
    ArrowRight: now + step,
    ArrowUp: now + step,
    ArrowLeft: now - step,
    ArrowDown: now - step,
    PageUp: now + 10,
    PageDown: now - 10,
    Home: 0,
    End: max,
  };
  if (!(e.key in next)) return null;
  e.preventDefault();
  return clamp(next[e.key], 0, max);
}

/** Under the button, or over it when there is more room there; the aligned edge switches when it would stick out. */
function place(
  el: HTMLElement,
  r: DOMRect,
  side: "top" | "bottom",
  align: "start" | "end",
) {
  const pad = 8;
  const gap = 6;
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const vh = window.innerHeight;
  el.style.maxHeight = "";
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  const roomBottom = vh - r.bottom - gap - pad;
  const roomTop = r.top - gap - pad;
  let s = side;
  if (side === "bottom" && h > roomBottom && roomTop > roomBottom) s = "top";
  else if (side === "top" && h > roomTop && roomBottom > roomTop) s = "bottom";
  const room = s === "bottom" ? roomBottom : roomTop;
  const fit = Math.min(h, Math.max(160, room));
  const top = s === "bottom" ? r.bottom + gap : r.top - gap - fit;
  let a = align;
  let left = a === "start" ? r.left : r.right - w;
  if (a === "start" && left + w > vw - pad && r.right - w >= pad) {
    a = "end";
    left = r.right - w;
  } else if (a === "end" && left < pad && r.left + w <= vw - pad) {
    a = "start";
    left = r.left;
  }
  left = Math.min(Math.max(pad, left), Math.max(pad, vw - pad - w));
  if (h > fit) el.style.maxHeight = `${fit}px`;
  el.style.top = `${Math.round(top)}px`;
  el.style.left = `${Math.round(left)}px`;
  el.dataset.side = s;
  el.dataset.align = a;
}

function useValue(props: ValueProps) {
  const [own, setOwn] = createSignal(props.defaultValue ?? FALLBACK);
  const value = () => (props.value !== undefined ? props.value : own());
  const setValue = (next: string) => {
    if (props.value === undefined) setOwn(next);
    props.onValueChange?.(next);
  };
  return { value, setValue };
}

/* ---------- The panel: area, sliders, hex field, presets ---------- */

type PanelProps = {
  value: () => string;
  onChange: (value: string) => void;
  /** The value lives outside: display what the owner accepted, never a rejected interaction. */
  controlled?: boolean;
  alpha?: boolean;
  presets?: ColorPreset[];
  class?: string;
  presetClass?: string;
};

function Panel(props: PanelProps) {
  const alpha = () => Boolean(props.alpha);
  const [c, setC] = createSignal<Hsva>(() =>
    toHsva(parse(props.value()) ?? parse(FALLBACK)!, 0, alpha()),
  );
  const [draft, setDraft] = createSignal<string | null>(null);
  const [bad, setBad] = createSignal(false);
  let areaEl: HTMLDivElement | undefined;
  let hueEl: HTMLDivElement | undefined;
  let opaEl: HTMLDivElement | undefined;
  const presetEls: HTMLButtonElement[] = [];

  // A new value from outside: follow it, keeping the hue of a gray (it has none of its own).
  // `seen` starts undefined and is seeded by the first apply run, so the body
  // never reads the value prop.
  let seen: string | undefined;
  createEffect(
    () => props.value(),
    (next) => {
      if (seen === undefined) { seen = next; return; }
      if (next === seen) return;
      seen = next;
      const p = parse(next);
      if (p && format(p, alpha()) !== format(toRgba(c()), alpha())) {
        setC(toHsva(p, c().h, alpha(), c().s));
      }
    },
  );

  const rgb = () => toRgba(c());
  const hex = () => format(rgb(), alpha());
  // A controlled panel only shows what the owner accepted: it reports the
  // change and leaves the draft untouched, so a rejected change never leaves
  // the panel disagreeing with the trigger.
  const set = (next: Hsva) => {
    if (!props.controlled) setC(next);
    const out = format(toRgba(next), alpha());
    if (out !== props.value()) props.onChange(out);
  };
  const commit = (t: string) => {
    const p = parse(t);
    if (p) set(toHsva(alpha() ? p : { ...p, a: 1 }, c().h, alpha(), c().s));
    return Boolean(p);
  };

  const S = () => Math.round(c().s * 100);
  const V = () => Math.round(c().v * 100);
  const H = () => Math.round(c().h);
  const A = () => Math.round(c().a * 100);

  const list = () =>
    (props.presets ?? []).map((p) =>
      typeof p === "string" ? { value: p, label: p.toUpperCase() } : p,
    );
  const picked = () =>
    list().findIndex((p) => {
      const q = parse(p.value);
      return Boolean(q) && format(q!, alpha()) === hex();
    });

  // Press and drag: window listeners while pressed, so dragging past the card keeps working
  // (setPointerCapture throws on synthetic/inactive pointers in some engines).
  const dragHandlers = (
    el: () => HTMLDivElement | undefined,
    to: (x: number, y: number) => void,
    area = false,
  ) => {
    const at = (e: PointerEvent) => {
      const node = el();
      if (!node) return;
      const r = node.getBoundingClientRect();
      const inset = area ? 0 : r.height / 2;
      const x = clamp((e.clientX - r.left - inset) / Math.max(1, r.width - inset * 2), 0, 1);
      const y = clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1);
      to(x, y);
    };
    return {
      onPointerDown: (e: PointerEvent) => {
        if (e.button !== 0) return;
        const node = el();
        if (!node) return;
        e.preventDefault();
        node.focus({ preventScroll: true });
        at(e);
        const move = (ev: PointerEvent) => at(ev);
        const up = () => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
          window.removeEventListener("pointercancel", up);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
      },
    };
  };

  return (
    <div
      class={`ds-clp__panel ${props.class ?? ""}`}
      style={{
        "--ui-clp-c": paint(rgb()),
        "--ui-clp-solid": paint({ ...rgb(), a: 1 }),
        "--ui-clp-hue": `hsl(${H()} 100% 50%)`,
      }}
    >
      <div
        ref={(el) => (areaEl = el)}
        class="ds-clp__area"
        role="slider"
        tabindex={0}
        dir="ltr"
        aria-label="Saturation and brightness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={S()}
        aria-valuetext={`Saturation ${S()}%, brightness ${V()}%`}
        {...dragHandlers(
          () => areaEl,
          (x, y) => set({ ...c(), s: x, v: 1 - y }),
          true,
        )}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 10 : 1;
          const moves: Record<string, [number, number]> = {
            ArrowRight: [step, 0],
            ArrowLeft: [-step, 0],
            ArrowUp: [0, step],
            ArrowDown: [0, -step],
            PageUp: [0, 10],
            PageDown: [0, -10],
            Home: [-100, 0],
            End: [100, 0],
          };
          const m = moves[e.key];
          if (!m) return;
          e.preventDefault();
          set({
            ...c(),
            s: clamp(S() + m[0], 0, 100) / 100,
            v: clamp(V() + m[1], 0, 100) / 100,
          });
        }}
      >
        <span
          class="ds-clp__thumb"
          style={{ left: `${c().s * 100}%`, top: `${(1 - c().v) * 100}%` }}
        />
      </div>

      <div
        ref={(el) => (hueEl = el)}
        class="ds-clp__slider ds-clp__slider--hue"
        role="slider"
        tabindex={0}
        dir="ltr"
        aria-label="Hue"
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={H()}
        aria-valuetext={`${H()}°, ${hueName(H())}`}
        {...dragHandlers(
          () => hueEl,
          (x) => set({ ...c(), h: x * 360 }),
        )}
        onKeyDown={(e) => {
          const v = keyStep(e, H(), 360);
          if (v != null) set({ ...c(), h: v });
        }}
      >
        <span
          class="ds-clp__knob"
          style={{ "--p": c().h / 360, background: `hsl(${H()} 100% 50%)` }}
        />
      </div>

      <Show when={alpha()}>
        <div
          ref={(el) => (opaEl = el)}
          class="ds-clp__slider ds-clp__slider--alpha"
          role="slider"
          tabindex={0}
          dir="ltr"
          aria-label="Opacity"
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={A()}
          aria-valuetext={`${A()}%`}
          {...dragHandlers(
            () => opaEl,
            (x) => set({ ...c(), a: Math.round(x * 100) / 100 }),
          )}
          onKeyDown={(e) => {
            const v = keyStep(e, A(), 100);
            if (v != null) set({ ...c(), a: v / 100 });
          }}
        >
          <span class="ds-clp__knob" style={{ "--p": c().a }} />
        </div>
      </Show>

      <div class="ds-clp__fields">
        <span class="ds-clp__preview" aria-hidden="true" />
        <label class="ds-clp__hex" data-invalid={bad() || undefined}>
          <span class="ds-clp__hash" aria-hidden="true">
            #
          </span>
          <input
            class="ds-clp__input"
            value={draft() ?? hex().slice(1).toUpperCase()}
            aria-label="Hex color"
            aria-invalid={bad() ? "true" : undefined}
            spellcheck={false}
            autocomplete="off"
            autocapitalize="off"
            onInput={(e) => {
              const t = e.currentTarget.value;
              setDraft(t);
              setBad(false);
              // Six or eight digits, or a closed rgb(), apply as you type; #rgb waits for Enter.
              if (COMPLETE.test(t.trim())) commit(t);
            }}
            onBlur={() => {
              if (draft() != null && !commit(draft()!)) return setBad(true);
              setDraft(null);
              setBad(false);
            }}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || draft() == null) return;
              e.preventDefault();
              if (commit(draft()!)) setDraft(null);
              else setBad(true);
            }}
          />
        </label>
        <Show when={alpha()}>
          <span class="ds-clp__pct">{A()}%</span>
        </Show>
      </div>

      <Show when={list().length > 0}>
        <div class="ds-clp__presets" role="radiogroup" aria-label="Presets">
          <For each={list()}>
            {(p, i) => (
              <button
                ref={(el) => (presetEls[i()] = el)}
                type="button"
                role="radio"
                class={`ds-clp__preset ${props.presetClass ?? ""}`}
                aria-checked={i() === picked() ? "true" : "false"}
                aria-label={p.label}
                title={p.label}
                tabindex={i() === (picked() >= 0 ? picked() : 0) ? 0 : -1}
                style={{ "--ui-clp-p": p.value }}
                onClick={() => {
                  const q = parse(p.value);
                  if (q)
                    set(toHsva(alpha() ? q : { ...q, a: 1 }, c().h, alpha(), c().s));
                }}
                onKeyDown={(e) => {
                  const back = getComputedStyle(e.currentTarget).direction === "rtl";
                  const d = (
                    { ArrowRight: back ? -1 : 1, ArrowDown: 1, ArrowLeft: back ? 1 : -1, ArrowUp: -1 } as Record<
                      string,
                      number
                    >
                  )[e.key];
                  const to =
                    e.key === "Home"
                      ? 0
                      : e.key === "End"
                        ? list().length - 1
                        : d != null
                          ? (i() + d + list().length) % list().length
                          : null;
                  if (to == null) return;
                  e.preventDefault();
                  const next = presetEls[to];
                  next?.focus();
                  next?.click();
                }}
              />
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}

/* ---------- The card on its own ---------- */

export function ColorPickerPanel(props: ColorPickerPanelProps) {
  const { value, setValue } = useValue(props);
  const local = props;
  const divProps = omit(props, "value", "defaultValue", "onValueChange", "alpha", "presets", "panelClass", "presetClass", "class", "ref");
  return (
    <div
      {...divProps}
      ref={(el) => {
        const forwarded = local.ref;
        if (typeof forwarded === "function") forwarded(el);
      }}
      class={`ds-clp ds-clp--inline ${local.class ?? ""}`}
    >
      <Panel
        value={value}
        onChange={setValue}
        controlled={props.value !== undefined}
        alpha={props.alpha}
        presets={props.presets}
        class={props.panelClass}
        presetClass={props.presetClass}
      />
    </div>
  );
}

/* ---------- The button and its card ---------- */

export function ColorPicker(props: ColorPickerProps) {
  const local = props;
  const { value, setValue } = useValue(props);
  const [internalOpen, setInternalOpen] = createSignal(props.defaultOpen ?? false);
  const isControlled = () => props.open !== undefined;
  const open = () => (isControlled() ? Boolean(props.open) : internalOpen());
  const requestOpen = (next: boolean) => {
    if (next === open()) return;
    if (!isControlled()) setInternalOpen(next);
    props.onOpenChange?.(next);
  };

  const uid = createUniqueId();
  const label = () => props.label ?? "Color";
  const side = () => props.side ?? "bottom";
  const align = () => props.align ?? "start";

  let wrapEl: HTMLSpanElement | undefined;
  let buttonEl: HTMLButtonElement | undefined;
  let cardEl: HTMLDivElement | undefined;
  const [cardVisible, setCardVisible] = createSignal(false);
  const [cardPos, setCardPos] = createSignal({ top: 0, left: 0, actualSide: side(), actualAlign: align() });

  const theme = createPortalTheme(() => wrapEl, open);
  // Register the card so a popover holding the trigger treats it as nested.
  createOverlayLayer({ active: open, panel: () => cardEl, origin: () => buttonEl, escape: true });
  const rgba = () => parse(value());
  const shown = () => (rgba() ? format(rgba()!, false).toUpperCase() : value());
  const opacityLabel = () =>
    rgba() && props.alpha && rgba()!.a < 1 ? `${Math.round(rgba()!.a * 100)}%` : null;
  const inside = (n: Node | null) =>
    Boolean(n) && Boolean(cardEl?.contains(n as Node) || wrapEl?.contains(n as Node));

  const updatePosition = () => {
    if (!cardEl || !buttonEl) return;
    place(cardEl, buttonEl.getBoundingClientRect(), side(), align());
    setCardPos({
      top: cardEl.offsetTop,
      left: cardEl.offsetLeft,
      actualSide: (cardEl.dataset.side as "top" | "bottom") ?? side(),
      actualAlign: (cardEl.dataset.align as "start" | "end") ?? align(),
    });
  };

  // Position after the card mounts, then keep it following the button.
  createEffect(
    () => open(),
    (isOpen) => {
      if (!isOpen) {
        setCardVisible(false);
        return;
      }
      updatePosition();
      setCardVisible(true);
      const onViewport = () => updatePosition();
      const observer = new ResizeObserver(onViewport);
      if (cardEl) observer.observe(cardEl);
      if (buttonEl) observer.observe(buttonEl);
      window.addEventListener("resize", onViewport);
      window.addEventListener("scroll", onViewport, true);
      return () => {
        observer.disconnect();
        window.removeEventListener("resize", onViewport);
        window.removeEventListener("scroll", onViewport, true);
      };
    },
  );

  // Focus, outside press, Escape, tab-away.
  createEffect(
    () => open(),
    (isOpen, wasOpen) => {
      if (!isOpen) return;
      // A real closed -> open transition moves focus; `defaultOpen` does not.
      if (wasOpen === false && cardEl && !cardEl.contains(document.activeElement)) {
        cardEl.querySelector<HTMLElement>("[role=slider]")?.focus({ preventScroll: true });
      }

      let within = Boolean(cardEl?.contains(document.activeElement));
      const onPointerDown = (e: PointerEvent) => {
        if (!inside(e.target as Node)) requestOpen(false);
      };
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== "Escape" || e.defaultPrevented) return;
        e.preventDefault();
        e.stopPropagation();
        const back = inside(document.activeElement);
        requestOpen(false);
        if (back) buttonEl?.focus({ preventScroll: true });
      };
      const onFocusOut = (e: FocusEvent) => {
        const to = e.relatedTarget as Node | null;
        if (inside(e.target as Node) && to && !inside(to)) requestOpen(false);
      };
      const onFocusIn = () => (within = true);
      cardEl?.addEventListener("focusin", onFocusIn);
      const onCardFocusOut = (e: FocusEvent) => {
        within = Boolean(e.relatedTarget && cardEl?.contains(e.relatedTarget as Node));
      };
      cardEl?.addEventListener("focusout", onCardFocusOut);

      document.addEventListener("pointerdown", onPointerDown, true);
      window.addEventListener("keydown", onKeyDown, true);
      document.addEventListener("focusout", onFocusOut);
      return () => {
        document.removeEventListener("pointerdown", onPointerDown, true);
        window.removeEventListener("keydown", onKeyDown, true);
        document.removeEventListener("focusout", onFocusOut);
        cardEl?.removeEventListener("focusin", onFocusIn);
        cardEl?.removeEventListener("focusout", onCardFocusOut);
        // Closed while focus was inside: back to the button, unless something moved it on purpose.
        if (within) {
          queueMicrotask(() => {
            const at = document.activeElement;
            if (buttonEl?.isConnected && (!at || at === document.body)) {
              buttonEl.focus({ preventScroll: true });
            }
          });
        }
      };
    },
  );

  const buttonProps = omit(
    props,
    "value",
    "defaultValue",
    "onValueChange",
    "alpha",
    "presets",
    "open",
    "defaultOpen",
    "onOpenChange",
    "label",
    "showValue",
    "size",
    "side",
    "align",
    "name",
    "triggerClass",
    "panelClass",
    "popoverClass",
    "presetClass",
    "class",
    "disabled",
    "onClick",
    "ref",
  );

  return (
    <span
      ref={(el) => (wrapEl = el)}
      class={`ds-clp ${local.class ?? ""}`}
      data-size={props.size === "sm" ? "sm" : "md"}
    >
      <button
        {...buttonProps}
        ref={(el) => {
          buttonEl = el;
          const forwarded = local.ref;
          if (typeof forwarded === "function") forwarded(el);
        }}
        type="button"
        class={`ds-clp__trigger ${local.triggerClass ?? ""}`}
        data-bare={props.showValue === false || undefined}
        disabled={local.disabled}
        aria-haspopup="dialog"
        aria-expanded={open() ? "true" : "false"}
        aria-controls={open() ? `${uid}-card` : undefined}
        onClick={(e) => {
          local.onClick?.(e);
          if (!e.defaultPrevented) requestOpen(!open());
        }}
      >
        <span
          class="ds-clp__swatch"
          style={{ "--ui-clp-c": rgba() ? paint(rgba()!) : value() }}
          aria-hidden="true"
        />
        <Show
          when={props.showValue !== false}
          fallback={
            <span class="ds-clp__sr">
              {label()}: {shown()}
            </span>
          }
        >
          <span class="ds-clp__value">
            <span class="ds-clp__sr">{label()}: </span>
            {shown()}
            <Show when={opacityLabel()}>
              <span class="ds-clp__alpha"> {opacityLabel()}</span>
            </Show>
          </span>
        </Show>
      </button>
      <Show when={props.name}>
        <input type="hidden" name={props.name} value={rgba() ? format(rgba()!, Boolean(props.alpha)) : value()} />
      </Show>
      <Show when={open()}>
        <Portal>
          <div
            ref={(el) => (cardEl = el)}
            id={`${uid}-card`}
            class={`${theme().className}ds-clp__pop ${local.popoverClass ?? ""}`}
            role="dialog"
            aria-label={label()}
            data-theme={theme().theme}
            data-side={cardPos().actualSide}
            data-align={cardPos().actualAlign}
            data-ready={cardVisible() ? "true" : "false"}
            style={{ top: `${cardPos().top}px`, left: `${cardPos().left}px` }}
          >
            <Panel
              value={value}
              onChange={setValue}
              controlled={props.value !== undefined}
              alpha={props.alpha}
              presets={props.presets}
              class={local.panelClass}
              presetClass={local.presetClass}
            />
          </div>
        </Portal>
      </Show>
    </span>
  );
}
