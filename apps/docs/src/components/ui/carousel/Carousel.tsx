import { createSignal, createUniqueId, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ChevronLeft, ChevronRight } from "@lucide/solid";
import { IconButton } from "../icon-button/IconButton";

export type CarouselSlide = {
  label: string;
  content: JSX.Element;
};

export type CarouselProps = {
  slides: CarouselSlide[];
  /** Accessible name of the carousel region. */
  label: string;
  class?: string;
};

/**
 * A scroll-snap track driven by buttons and the keyboard. It never advances
 * on its own.
 */
export function Carousel(props: CarouselProps) {
  const trackId = createUniqueId();
  const [current, setCurrent] = createSignal(0);
  let track: HTMLDivElement | undefined;

  const count = () => props.slides.length;

  const handleScroll = () => {
    const element = track;
    if (!element || element.clientWidth === 0 || count() === 0) return;
    const next = Math.max(0, Math.min(count() - 1, Math.round(element.scrollLeft / element.clientWidth)));
    if (next !== current()) setCurrent(next);
  };

  const go = (index: number) => {
    const element = track;
    if (!element || count() === 0) return;
    const next = Math.max(0, Math.min(count() - 1, index));
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left: next * element.clientWidth, behavior: reduce ? "auto" : "smooth" });
    setCurrent(next);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={props.label}
      tabindex={0}
      class={`ds-ring min-w-0 rounded-lg ${props.class ?? ""}`}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          go(current() - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          go(current() + 1);
        } else if (event.key === "Home") {
          event.preventDefault();
          go(0);
        } else if (event.key === "End") {
          event.preventDefault();
          go(count() - 1);
        }
      }}
    >
      <Show
        when={count() > 0}
        fallback={
          <p class="ds-fade-in rounded-lg border border-border bg-surface px-4 py-8 text-center text-sm text-muted shadow-card">
            No slides to show.
          </p>
        }
      >
        <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p class="text-sm tabular-nums text-muted" aria-live="polite">
            Slide {current() + 1} of {count()}
          </p>
          <div class="flex items-center gap-1">
            <IconButton
              label="Previous slide"
              size="sm"
              variant="outline"
              class="pointer-coarse:min-h-11 pointer-coarse:min-w-11"
              disabled={current() === 0}
              aria-controls={trackId}
              onClick={() => go(current() - 1)}
            >
              <ChevronLeft size={14} aria-hidden="true" />
            </IconButton>
            <IconButton
              label="Next slide"
              size="sm"
              variant="outline"
              class="pointer-coarse:min-h-11 pointer-coarse:min-w-11"
              disabled={current() >= count() - 1}
              aria-controls={trackId}
              onClick={() => go(current() + 1)}
            >
              <ChevronRight size={14} aria-hidden="true" />
            </IconButton>
          </div>
        </div>

        <div
          id={trackId}
          ref={track}
          role="group"
          aria-label="Slides"
          class="flex snap-x snap-mandatory overflow-x-auto scroll-smooth motion-reduce:scroll-auto"
          onScroll={handleScroll}
        >
          <For each={props.slides}>
            {(slide, index) => (
              <div
                role="group"
                aria-roledescription="slide"
                aria-label={`${index() + 1} of ${count()}: ${slide.label}`}
                aria-hidden={index() === current() ? undefined : "true"}
                inert={index() === current() ? undefined : true}
                class="w-full shrink-0 snap-center"
              >
                <div class="rounded-lg border border-border bg-surface p-4 shadow-card">{slide.content}</div>
              </div>
            )}
          </For>
        </div>
      </Show>
    </section>
  );
}
