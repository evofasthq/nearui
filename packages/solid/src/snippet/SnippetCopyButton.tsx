import { useSnippetContext } from "./context";
import { CopyButton } from "../copy-button/CopyButton";

export type SnippetCopyButtonProps = {
  /** How long the copied state stays visible, in ms. Defaults to 2000. */
  timeout?: number;
  class?: string;
  /** Called after a successful copy. */
  onCopy?: (value: string) => void;
};

/** Icon copy button for the Snippet code. Failure shows "Copy failed" on the button itself. */
export function SnippetCopyButton(props: SnippetCopyButtonProps) {
  const { code } = useSnippetContext("SnippetCopyButton");
  return (
    <CopyButton
      value={code()}
      iconOnly
      ariaLabel="Copy code"
      timeout={props.timeout ?? 2000}
      onCopy={props.onCopy}
      class={props.class}
    />
  );
}
