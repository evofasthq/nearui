import { createEffect, createSignal, Show } from "solid-js";

export type AvatarStatus = "online" | "away" | "busy" | "offline";

export type AvatarProps = {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  status?: AvatarStatus;
  class?: string;
  /** Additional class for the circular image or initials element. */
  circleClass?: string;
  /** Additional class for the image. */
  imageClass?: string;
  /** Additional class for the initials fallback. */
  initialsClass?: string;
  /** Additional class for the status dot. */
  statusClass?: string;
};

const tints = ["blue", "green", "purple", "orange", "teal", "pink"] as const;

const sizes = {
  sm: "h-6 w-6 text-xs",
  md: "h-8 w-8 text-sm",
  lg: "h-10 w-10 text-base",
};

const dots = {
  sm: "h-1.5 w-1.5",
  md: "h-2 w-2",
  lg: "h-2.5 w-2.5",
};

const statusTones = {
  online: "bg-success",
  away: "bg-warning",
  busy: "bg-danger",
  offline: "bg-muted",
};

const statusLabels = {
  online: "Online",
  away: "Away",
  busy: "Busy",
  offline: "Offline",
};

function tintFor(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
  return tints[hash % tints.length];
}

function initialsFor(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

export function Avatar(props: AvatarProps) {
  const size = () => props.size ?? "md";
  const tint = () => tintFor(props.name);
  const [failed, setFailed] = createSignal(false);

  createEffect(
    () => props.src,
    () => {
      setFailed(false);
    },
  );

  return (
    <span class={`relative inline-flex shrink-0 ${props.class ?? ""}`}>
      <span
        role="img"
        aria-label={props.name}
        class={`inline-flex items-center justify-center overflow-hidden rounded-full font-medium text-ink shadow-card ring-1 ring-border ring-inset ${sizes[size()]} ${props.circleClass ?? ""}`}
        style={{ background: `color-mix(in srgb, var(--aui-${tint()}) 30%, transparent)` }}
      >
        <Show
          when={props.src && !failed()}
          fallback={<span aria-hidden="true" class={props.initialsClass}>{initialsFor(props.name)}</span>}
        >
          <img
            src={props.src}
            alt=""
            class={`h-full w-full object-cover ${props.imageClass ?? ""}`}
            onError={() => setFailed(true)}
          />
        </Show>
      </span>
      <Show when={props.status}>
        {(status) => (
          <span class={`absolute right-0 bottom-0 rounded-full ring-2 ring-surface ${dots[size()]} ${statusTones[status()]} ${props.statusClass ?? ""}`}>
            <span class="sr-only">{statusLabels[status()]}</span>
          </span>
        )}
      </Show>
    </span>
  );
}