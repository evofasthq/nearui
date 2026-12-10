import type { JSX } from "@solidjs/web";

export type AspectRatioProps = {
  /** Width divided by height. Defaults to 16 / 9. */
  ratio?: number;
  children: JSX.Element;
  class?: string;
};

/**
 * Reserves a proportional box before its content paints, which keeps later
 * content from shifting. The child sizes itself against the box.
 */
export function AspectRatio(props: AspectRatioProps) {
  const ratio = () => {
    const value = props.ratio ?? 16 / 9;
    return Number.isFinite(value) && value > 0 ? value : 16 / 9;
  };

  return (
    <div style={{ "aspect-ratio": String(ratio()) }} class={`w-full ${props.class ?? ""}`}>
      {props.children}
    </div>
  );
}
