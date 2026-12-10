import { useTerminalContext } from "./context";
import { CopyButton } from "../copy-button/CopyButton";

export type TerminalCopyButtonProps = {
  /** How long the copied state stays visible, in ms. Defaults to 2000. */
  timeout?: number;
  class?: string;
  onCopy?: (value: string) => void;
};

/** Icon copy button for the full terminal output. */
export function TerminalCopyButton(props: TerminalCopyButtonProps) {
  const { output } = useTerminalContext("TerminalCopyButton");
  return (
    <CopyButton
      value={output()}
      iconOnly
      ariaLabel="Copy terminal output"
      timeout={props.timeout ?? 2000}
      onCopy={props.onCopy}
      class={props.class}
    />
  );
}
