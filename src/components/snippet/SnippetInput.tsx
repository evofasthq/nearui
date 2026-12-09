import type { JSX } from "@solidjs/web";
import { useSnippetContext } from "./context";

export type SnippetInputProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "value" | "readonly">;

/** Read-only code field; value comes from the surrounding Snippet. */
export function SnippetInput(props: SnippetInputProps) {
  const { code } = useSnippetContext("SnippetInput");
  const { class: className, ...rest } = props;
  return (
    <input
      {...rest}
      type="text"
      readonly
      value={code()}
      aria-label={props["aria-label"] ?? "Code"}
      class={`ds-snippet__input ds-ring-inside ${className ?? ""}`}
    />
  );
}
