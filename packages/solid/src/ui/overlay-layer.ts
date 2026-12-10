import { createEffect } from "solid-js";

type Layer = {
  panel: () => HTMLElement | undefined;
  parent: Layer | undefined;
  /** The layer closes on Escape itself, so an outer layer must leave Escape alone. */
  escape: boolean;
};

/** Every portaled overlay currently open, in open order. */
const layers: Layer[] = [];

function inside(layer: Layer, target: Node): boolean {
  if (layer.panel()?.contains(target)) return true;
  return layers.some((candidate) => candidate.parent === layer && inside(candidate, target));
}

/**
 * Tracks a portaled panel as one overlay layer. A panel opened from inside
 * another panel (a popover inside a popover, a color card inside a popover)
 * becomes a child of that layer, so the outer layer treats pointer and focus
 * inside the inner panel as its own and does not close.
 */
export function createOverlayLayer(options: {
  active: () => boolean;
  panel: () => HTMLElement | undefined;
  origin?: () => Element | null | undefined;
  /** True when the layer handles Escape itself. Non-Escape layers (tooltips) never block it. */
  escape?: boolean;
}): { contains: (target: Node) => boolean; hasNested: () => boolean } {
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
      const own: Layer = { panel: () => panel, parent, escape: Boolean(options.escape) };
      layers.push(own);
      layer = own;
      return () => {
        const index = layers.indexOf(own);
        if (index >= 0) layers.splice(index, 1);
        if (layer === own) layer = undefined;
      };
    },
  );

  return {
    contains: (target) => (layer ? inside(layer, target) : false),
    hasNested: () => (layer ? layers.some((candidate) => candidate.parent === layer && candidate.escape) : false),
  };
}