import { createContext, useContext } from "solid-js";

/** State shared by every Terminal part, mirroring the Vue context. */
export type TerminalContextValue = {
  output: () => string;
  isStreaming: () => boolean;
  autoScroll: () => boolean;
  hasClear: () => boolean;
  onClear: () => void;
};

const TerminalContext = createContext<TerminalContextValue>();

export function useTerminalContext(componentName: string): TerminalContextValue {
  const context = useContext(TerminalContext);
  if (!context) throw new Error(`${componentName} must be used within Terminal.`);
  return context;
}

export { TerminalContext };
