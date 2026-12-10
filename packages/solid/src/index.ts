/**
 * @nearui/solid — Solid 2.0 components for nearui.
 *
 * Primitives live under `ui/`; chat/AI components under their own folders.
 * Tokens come from `@nearui/tokens` (import its CSS once in your app);
 * shared logic and types come from `@nearui/core`. Per-component CSS is
 * imported by the components themselves.
 */

export * from "./ui/index";

export { default as ChatComposer, type ChatComposerProps } from "./chat-composer/ChatComposer";
export type {
  ComposerApp,
  ComposerApproval,
  ComposerAttachment,
  ComposerFolder,
  ComposerGoal,
  ComposerMenuSection,
  ComposerModel,
} from "./chat-composer/types";

export { Conversation, ConversationContent, ConversationScrollButton, ConversationEmptyState, type ConversationProps } from "./conversation/Conversation";
export {
  Message,
  MessageContent,
  MessageActions,
  MessageAction,
  MessageAttachments,
  MessageResponse,
  copyText,
  type MessageRole,
  type MessageAttachment,
  type MessageProps,
} from "./conversation/Message";

export { CodeBlock, type CodeBlockProps } from "./code-block/CodeBlock";
export { ToolCall, type ToolCallProps, type ToolCallStatus } from "./tool-call/ToolCall";
export { CopyButton, type CopyButtonProps } from "./copy-button/CopyButton";

export { Reasoning, type ReasoningProps, type ReasoningStatus } from "./reasoning/Reasoning";
export {
  ChainOfThought,
  type ChainOfThoughtImage,
  type ChainOfThoughtProps,
  type ChainOfThoughtStep,
  type ChainOfThoughtStepStatus,
} from "./reasoning/ChainOfThought";

export * from "./terminal/index";
export * from "./context-meter/index";
export * from "./question-panel/index";
export * from "./snippet/index";
