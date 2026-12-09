type Grain = { x: number; y: number; dx: number; dy: number; size: number; alpha: number; color: string; life: number; duration: number; assemble: boolean };

export type ParticleField = {
  trail: (viewport: HTMLElement, delta: number) => boolean;
  stream: (response: Element) => boolean;
  destroy: () => void;
};

/** Samples rendered text, not random decorative dust. The DOM remains selectable. */
export function createParticleField(canvas: HTMLCanvasElement): ParticleField | null {
  const ctx = canvas.getContext("2d");
  const sample = document.createElement("canvas");
  const source = sample.getContext("2d", { willReadFrequently: true });
  if (!ctx || !source) return null;
  const output = ctx;
  const input = source;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let width = 1, height = 1, dpr = 1, frame = 0, previous = 0, lastCapture = 0;
  const grains: Grain[] = [];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    sample.width = width;
    sample.height = height;
    output.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(now: number) {
    frame = 0;
    const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
    previous = now;
    output.clearRect(0, 0, width, height);
    let next = 0;
    for (const grain of grains) {
      grain.life += dt;
      if (grain.life >= grain.duration) continue;
      const progress = grain.life / grain.duration;
      const scatter = grain.assemble ? (1 - progress) ** 2 : progress ** 2;
      output.globalAlpha = grain.alpha * (grain.assemble ? 0.45 + 0.55 * progress : 1 - progress);
      output.fillStyle = grain.color;
      output.fillRect(grain.x + grain.dx * scatter, grain.y + grain.dy * scatter, grain.size, grain.size);
      grains[next++] = grain;
    }
    grains.length = next;
    output.globalAlpha = 1;
    if (grains.length) frame = requestAnimationFrame(draw);
    else previous = 0;
  }

  function capture(root: Element, top: number, bottom: number, assemble: boolean): boolean {
    if (motion.matches || performance.now() - lastCapture < 90 || width <= 1) return false;
    lastCapture = performance.now();
    const canvasRect = canvas.getBoundingClientRect();
    input.clearRect(0, 0, width, height);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let node: Node | null;
    let words = 0;
    while ((node = walker.nextNode()) && words < 300) {
      const element = node.parentElement;
      const text = node.nodeValue;
      if (!element || !text?.trim() || element.closest("button, [aria-hidden='true']")) continue;
      const style = getComputedStyle(element);
      if (style.visibility === "hidden" || style.display === "none") continue;
      input.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      input.fillStyle = style.color;
      input.textBaseline = "top";
      const matches = text.matchAll(/\S+/g);
      for (const match of matches) {
        const start = match.index;
        range.setStart(node, start);
        range.setEnd(node, start + match[0].length);
        const rect = range.getBoundingClientRect();
        const y = rect.top - canvasRect.top;
        if (y + rect.height < top || y > bottom || rect.right < canvasRect.left || rect.left > canvasRect.right) continue;
        input.fillText(match[0], rect.left - canvasRect.left, y + Math.max(0, (rect.height - parseFloat(style.fontSize)) / 2));
        if (++words >= 300) break;
      }
    }
    range.detach();
    if (!words) return false;
    const y0 = Math.max(0, Math.floor(top));
    const y1 = Math.min(height, Math.ceil(bottom));
    if (y1 <= y0) return false;
    const image = input.getImageData(0, y0, width, y1 - y0).data;
    let added = 0;
    for (let y = y0; y < y1 && added < 1800; y += 2) {
      for (let x = 0; x < width && added < 1800; x += 2) {
        const i = ((y - y0) * width + x) * 4;
        if (image[i + 3]! < 70) continue;
        grains.push({ x, y, dx: (Math.random() - 0.5) * 48, dy: 8 + Math.random() * 42, size: 1.5,
          alpha: image[i + 3]! / 255, color: `rgb(${image[i]},${image[i + 1]},${image[i + 2]})`,
          life: 0, duration: 0.45 + Math.random() * 0.35, assemble });
        added++;
      }
    }
    if (grains.length > 3000) grains.splice(0, grains.length - 3000);
    if (added && !frame) frame = requestAnimationFrame(draw);
    return added > 0;
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  const onMotion = () => {
    if (motion.matches) {
      grains.length = 0;
      cancelAnimationFrame(frame);
      frame = 0;
      output.clearRect(0, 0, width, height);
    }
  };
  motion.addEventListener("change", onMotion);
  return {
    trail(viewport, delta) {
      const band = Math.min(100, height / 3);
      return delta < 0 ? capture(viewport, 0, band, false) : capture(viewport, height - band, height, false);
    },
    stream(response) {
      const y = response.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top;
      return capture(response, Math.max(0, y - 35), Math.min(height, y + 4), true);
    },
    destroy() {
      observer.disconnect();
      motion.removeEventListener("change", onMotion);
      cancelAnimationFrame(frame);
      grains.length = 0;
      output.clearRect(0, 0, width, height);
    },
  };
}
