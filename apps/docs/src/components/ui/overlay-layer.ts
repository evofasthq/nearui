import { createEffect, createSignal } from "solid-js";

type Layer = {
  panel: () => HTMLElement | undefined;
  parent: Layer | undefined;
  /** The layer handles Escape right now; an outer layer must leave Escape alone. */
  escape: () => boolean;
  /** Modal layers own the Tab trap while they are the topmost open modal. */
  modal: boolean;
};

/** Every portaled overlay currently open, in open order. */
const layers: Layer[] = [];
const [version, setVersion] = createSignal(0);

function changed() {
  setVersion((value) => value + 1);
}

function isDescendant(candidate: Layer, layer: Layer): boolean {
  for (let node = candidate.parent; node; node = node.parent) {
    if (node === layer) return true;
  }
  return false;
}

function inside(layer: Layer, target: Node): boolean {
  if (layer.panel()?.contains(target)) return true;
  return layers.some((candidate) => candidate.parent === layer && inside(candidate, target));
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
 * panel and every panel portaled from inside it.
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
    () => (options.active() ? { panel: options.panel(), origin: options.origin?.() } : null),
    (entry) => {
      const panel = entry?.panel;
      if (!panel) {
        layer = undefined;
        return;
      }
      let parent: Layer | undefined;
      if (entry.origin) {
        for (let index = layers.length - 1; index >= 0; index--) {
          if (layers[index].panel()?.contains(entry.origin)) {
            parent = layers[index];
            break;
          }
        }
      }
      const own: Layer = {
        panel: () => panel,
        parent,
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
    contains: (target) => (layer ? inside(layer, target) : false),
    ownsEscape: () => Boolean(layer) && topEscapeLayer() === layer,
    topModal: () => Boolean(layer) && topModalLayer() === layer,
    panels: () => {
      version();
      if (!layer) return [];
      const result: HTMLElement[] = [];
      const own = layer.panel();
      if (own) result.push(own);
      for (const candidate of layers) {
        if (!isDescendant(candidate, layer)) continue;
        const panel = candidate.panel();
        if (panel && !result.includes(panel)) result.push(panel);
      }
      return result;
    },
  };
}