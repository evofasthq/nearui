import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export type ItemProps = Omit<JSX.LiHTMLAttributes<HTMLLIElement>, "title" | "children"> & {
  title: JSX.Element;
  description?: JSX.Element;
  /** Leading visual: an avatar, icon or image. */
  media?: JSX.Element;
  /** Trailing controls aligned to the top of the row. */
  actions?: JSX.Element;
  class?: string;
  /** Additional class for the leading media wrapper. */
  mediaClass?: string;
  /** Additional class for the text column. */
  contentClass?: string;
  /** Additional class for the title. */
  titleClass?: string;
  /** Additional class for the description. */
  descriptionClass?: string;
  /** Additional class for the trailing actions wrapper. */
  actionsClass?: string;
};

/** A row for a list of records: leading media, title, description and actions. */
export function Item(props: ItemProps) {
  const local = props;
  const itemProps = omit(props, "title", "description", "media", "actions", "class", "mediaClass", "contentClass", "titleClass", "descriptionClass", "actionsClass");
  return (
    <li {...itemProps} class={`flex min-w-0 items-start gap-3 border-b border-border px-4 py-3 last:border-b-0 ${local.class ?? ""}`}>
      {local.media && <span class={`flex shrink-0 items-center ${local.mediaClass ?? ""}`}>{local.media}</span>}
      <div class={`min-w-0 flex-1 ${local.contentClass ?? ""}`}>
        <p class={`text-base font-medium text-ink [overflow-wrap:anywhere] ${local.titleClass ?? ""}`}>{local.title}</p>
        {local.description && <p class={`mt-0.5 text-sm text-muted [overflow-wrap:anywhere] ${local.descriptionClass ?? ""}`}>{local.description}</p>}
      </div>
      {local.actions && <div class={`flex min-w-0 max-w-full flex-wrap items-center justify-end gap-1.5 ${local.actionsClass ?? ""}`}>{local.actions}</div>}
    </li>
  );
}