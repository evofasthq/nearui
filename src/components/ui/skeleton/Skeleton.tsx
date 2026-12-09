import { For } from "solid-js";
import "./skeleton.css";

export type SkeletonProps = { lines?: number; class?: string };

export function Skeleton(props: SkeletonProps) {
  return (
    <div class="grid gap-2" aria-hidden="true">
      <For each={Array.from({ length: props.lines ?? 1 })}>
        {() => <div class={`ds-skeleton h-3 rounded-sm ${props.class ?? ""}`} />}
      </For>
    </div>
  );
}
