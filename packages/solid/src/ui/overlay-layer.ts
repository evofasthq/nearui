import { createEffect, createSignal } from "solid-js";

type Layer = {
  panel: () => HTMLElement | undefined;
  /** Element the layer was opened from; its DOM position decides the parent. */
  origin: () => Element | null | undefined;
  /** The layer handles Escape right now; an outer layer must leave Escape alone. */
  escape: () => boolean;
  /** Modal layers own the Tab trap while they are the topmost open modal. */
  modal: boolean;
};

/** Every portaled overlay currently open, in open order. */
const layers: Layer[] = [];
const [version, setVersion] = createSignal(0);
const listeners = new Set<() => void>();

function changed() {
  setVersion((value) => value + 1);
  for (const listener of listeners) listener();
}

/**
 * Runs after every overlay open, close, or re-mount. Consumers that keep
 * document state in sync with the open overlays (the modal inert background)
 * re-evaluate on it instead of snapshotting the layer list.
 */
export function onOverlayLayerChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * The layer a panel was opened from, resolved from the DOM on every read
 * rather than once at registration. A panel that mounts before the panel it
 * was opened from, or a card portaled from a popover that registered later,
 * still lands under the right ancestor: nesting follows where the origin sits,
 * not the order the layers happened to register in.
 */
function parentOf(layer: Layer): Layer | undefined {
  const origin = layer.origin();
  if (!origin) return undefined;
  for (let index = layers.length - 1; index >= 0; index--) {
    const candidate = layers[index];
    if (candidate === layer) continue;
    if (candidate.panel()?.contains(origin)) return candidate;
  }
  return undefined;
}

function inside(layer: Layer, target: Node, seen: Set<Layer>): boolean {
  if (layer.panel()?.contains(target)) return true;
  for (const candidate of layers) {
    if (seen.has(candidate) || parentOf(candidate) !== layer) continue;
    seen.add(candidate);
    if (inside(candidate, target, seen)) return true;
  }
  return false;
}

/** Every layer opened from inside `layer`, at any depth. */
function descendants(layer: Layer): Layer[] {
  const found: Layer[] = [];
  const seen = new Set<Layer>([layer]);
  const walk = (node: Layer) => {
    for (const candidate of layers) {
      if (seen.has(candidate) || parentOf(candidate) !== node) continue;
      seen.add(candidate);
      found.push(candidate);
      walk(candidate);
    }
  };
  walk(layer);
  return found;
}

function topEscapeLayer(): Layer | undefined {
  for (let index = layers.length - 1; index >= 0; index--) {
    if (layers[index].escape()) return layers[index];
  }
}

function topModalLayer(): Layer | undefined {
  for (let index = layers.length - 1; index >= 0; index--) {
    if (layers[index].modal) return layers[index];
  }
}

/**
 * Tracks a portaled panel as one overlay layer. A panel opened from inside
 * another panel (a popover inside a popover, a color card inside a popover, a
 * tooltip inside a dialog) becomes a child of that layer, so the outer layer
 * treats pointer and focus inside the inner panel as its own and does not
 * close.
 *
 * Escape belongs to exactly one open layer: the most recently opened one that
 * handles Escape right now. That makes a stacked dialog close alone, and a
 * popover, color card, or focused tooltip close before the dialog holding it.
 *
 * Tab belongs to the topmost modal layer, which traps focus across its own
 * panel and every panel portaled from inside it, including panels mounted
 * after the modal opened.
 */
export function createOverlayLayer(options: {
  active: () => boolean;
  panel: () => HTMLElement | undefined;
  origin?: () => Element | null | undefined;
  /**
   * Whether the layer handles Escape right now. A layer that only reacts while
   * it owns focus (a tooltip) reports false otherwise, so an enclosing modal
   * takes Escape instead. Defaults to always.
   */
  escape?: boolean | (() => boolean);
  /** True for a modal panel, which owns the Tab trap while it is the topmost modal. */
  modal?: boolean;
}): {
  contains: (target: Node) => boolean;
  ownsEscape: () => boolean;
  topModal: () => boolean;
  /** The layer's panel followed by every panel portaled from inside it. */
  panels: () => HTMLElement[];
} {
  let layer: Layer | undefined;

  createEffect(
    () => (options.active() ? options.panel() : undefined),
    (panel) => {
      if (!panel) {
        layer = undefined;
        return;
      }
      const own: Layer = {
        panel: () => options.panel(),
        origin: () => options.origin?.(),
        escape: typeof options.escape === "function" ? options.escape : () => options.escape !== false,
        modal: Boolean(options.modal),
      };
      layers.push(own);
      layer = own;
      changed();
      return () => {
        const index = layers.indexOf(own);
        if (index >= 0) layers.splice(index, 1);
        if (layer === own) layer = undefined;
        changed();
      };
    },
  );

  return {
    contains: (target) => (layer ? inside(layer, target, new Set([layer])) : false),
    ownsEscape: () => Boolean(layer) && topEscapeLayer() === layer,
    topModal: () => Boolean(layer) && topModalLayer() === layer,
    panels: () => {
      version();
      if (!layer) return [];
      const result: HTMLElement[] = [];
      const own = layer.panel();
      if (own) result.push(own);
      for (const candidate of descendants(layer)) {
        const panel = candidate.panel();
        if (panel && !result.includes(panel)) result.push(panel);
      }
      return result;
    },
  };
}
