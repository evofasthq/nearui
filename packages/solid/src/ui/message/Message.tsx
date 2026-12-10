import { Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export type MessageRole = "user" | "assistant";

export type MessageProps = {
  role: MessageRole;
  author: string;
  timestamp?: string;
  avatar?: JSX.Element;
  actions?: JSX.Element;
  children: JSX.Element;
  class?: string;
  /** Additional class for the avatar column. */
  avatarClass?: string;
  /** Additional class for the generated initials avatar. */
  avatarFallbackClass?: string;
  /** Additional class for the message column. */
  bodyClass?: string;
  /** Additional class for the author and timestamp row. */
  metaClass?: string;
  /** Additional class for the author name. */
  authorClass?: string;
  /** Additional class for the timestamp. */
  timestampClass?: string;
  /** Additional class for the message content. */
  contentClass?: string;
  /** Additional class for the actions row. */
  actionsClass?: string;
};

export function Message(props: MessageProps) {
  const isUser = () => props.role === "user";
  const initial = () => props.author.trim().charAt(0).toUpperCase() || "?";

  return (
    <article
      aria-label={`${props.author}, ${isUser() ? "user" : "assistant"} message`}
      class={`ds-fade-in flex w-full min-w-0 items-start gap-2.5 [overflow-wrap:anywhere] ${isUser() ? "flex-row-reverse" : ""} ${props.class ?? ""}`}
    >
      <div class={`mt-0.5 shrink-0 ${props.avatarClass ?? ""}`}>
        <Show
          when={props.avatar}
          fallback={
            <span
              aria-hidden="true"
              class={`flex h-7 w-7 items-center justify-center rounded-full bg-subtle text-sm font-medium text-muted shadow-card ring-1 ring-border ring-inset ${props.avatarFallbackClass ?? ""}`}
            >
              {initial()}
            </span>
          }
        >
          {props.avatar}
        </Show>
      </div>

      <div class={`flex min-w-0 flex-1 flex-col gap-1 ${isUser() ? "items-end text-right" : "items-start text-left"} ${props.bodyClass ?? ""}`}>
        <div class={`flex max-w-full flex-wrap items-baseline gap-x-2 gap-y-0.5 ${isUser() ? "justify-end" : ""} ${props.metaClass ?? ""}`}>
          <span class={`text-base font-medium text-ink [overflow-wrap:anywhere] ${props.authorClass ?? ""}`}>{props.author}</span>
          <Show when={props.timestamp}>
            <span class={`text-xs text-muted ${props.timestampClass ?? ""}`}>{props.timestamp}</span>
          </Show>
        </div>

        <div class={`min-w-0 max-w-full text-base text-ink [overflow-wrap:anywhere] ${props.contentClass ?? ""}`}>{props.children}</div>

        <Show when={props.actions}>
          <div role="group" aria-label="Message actions" class={`flex max-w-full flex-wrap items-center gap-1 ${isUser() ? "justify-end" : ""} ${props.actionsClass ?? ""}`}>
            {props.actions}
          </div>
        </Show>
      </div>
    </article>
  );
}