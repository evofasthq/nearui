import { For, Show } from "solid-js";
import {
  FileArchive,
  FileCode,
  FileImage,
  FileMusic,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Paperclip,
  X,
} from "@lucide/solid";

export type AttachmentKind =
  | "image"
  | "pdf"
  | "document"
  | "spreadsheet"
  | "archive"
  | "audio"
  | "video"
  | "code"
  | "file";

export type AttachmentFile = {
  id: string;
  name: string;
  size?: string;
  kind?: AttachmentKind;
  mimeType?: string;
  /** Overrides the default "Remove <name>" accessible name. */
  removeLabel?: string;
};

export type AttachmentProps = {
  files: AttachmentFile[];
  label?: string;
  onRemove?: (file: AttachmentFile) => void;
  class?: string;
  /** Additional class for each file row. */
  itemClass?: string;
  /** Additional class for the file type icon wrapper. */
  iconClass?: string;
  /** Additional class for the file name. */
  nameClass?: string;
  /** Additional class for the file size. */
  sizeClass?: string;
  /** Additional class for the remove button. */
  removeClass?: string;
};

const extensions = {
  image: ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif", "heic"],
  pdf: ["pdf"],
  document: ["doc", "docx", "rtf", "txt", "md", "pages"],
  spreadsheet: ["csv", "tsv", "xls", "xlsx", "ods"],
  archive: ["zip", "rar", "7z", "tar", "gz", "bz2"],
  audio: ["mp3", "wav", "m4a", "ogg", "flac", "aac"],
  video: ["mp4", "mov", "webm", "mkv", "avi"],
  code: ["ts", "tsx", "js", "jsx", "json", "css", "html", "xml", "yml", "yaml", "sh", "py"],
} as const;

function kindOf(file: AttachmentFile): AttachmentKind {
  if (file.kind) return file.kind;

  const mime = file.mimeType?.toLowerCase();
  if (mime) {
    if (mime.startsWith("image/")) return "image";
    if (mime === "application/pdf") return "pdf";
    if (mime.startsWith("audio/")) return "audio";
    if (mime.startsWith("video/")) return "video";
    if (mime.includes("spreadsheet") || mime === "text/csv" || mime === "text/tab-separated-values") return "spreadsheet";
    if (mime.includes("zip") || mime.includes("compressed") || mime.includes("tar")) return "archive";
    if (mime.startsWith("text/")) return "document";
  }

  const match = /\.([a-z0-9]+)$/i.exec(file.name);
  const extension = match?.[1].toLowerCase();
  if (!extension) return "file";

  for (const kind of Object.keys(extensions) as Exclude<AttachmentKind, "file">[]) {
    if ((extensions[kind] as readonly string[]).includes(extension)) return kind;
  }
  return "file";
}

function AttachmentIcon(props: { kind: AttachmentKind }) {
  const common = { size: 16, "aria-hidden": "true", class: "text-muted" } as const;
  switch (props.kind) {
    case "image":
      return <FileImage {...common} />;
    case "pdf":
    case "document":
      return <FileText {...common} />;
    case "spreadsheet":
      return <FileSpreadsheet {...common} />;
    case "archive":
      return <FileArchive {...common} />;
    case "audio":
      return <FileMusic {...common} />;
    case "video":
      return <FileVideo {...common} />;
    case "code":
      return <FileCode {...common} />;
    default:
      return <Paperclip {...common} />;
  }
}

export function Attachment(props: AttachmentProps) {
  return (
    <ul aria-label={props.label ?? "Attachments"} class={`flex min-w-0 flex-wrap items-center gap-2 ${props.class ?? ""}`}>
      <For each={props.files}>
        {(file) => (
          <li class={`ds-pop-in flex min-h-9 max-w-full min-w-0 items-center gap-2 rounded-md border border-border bg-surface py-1 pr-1 pl-2 shadow-card ${props.itemClass ?? ""}`}>
            <span class={`flex shrink-0 items-center justify-center ${props.iconClass ?? ""}`} aria-hidden="true">
              <AttachmentIcon kind={kindOf(file)} />
            </span>
            <span class="flex min-w-0 items-baseline gap-1.5">
              <span class={`min-w-0 truncate text-base text-ink ${props.nameClass ?? ""}`} title={file.name}>
                {file.name}
              </span>
              <Show when={file.size}>
                <span class={`shrink-0 text-xs text-muted ${props.sizeClass ?? ""}`}>{file.size}</span>
              </Show>
            </span>
            <Show when={props.onRemove}>
              <button
                type="button"
                aria-label={file.removeLabel ?? `Remove ${file.name}`}
                title={file.removeLabel ?? `Remove ${file.name}`}
                class={`ds-ring ds-press flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted select-none hover:bg-subtle hover:text-ink ${props.removeClass ?? ""}`}
                onClick={() => props.onRemove?.(file)}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </Show>
          </li>
        )}
      </For>
    </ul>
  );
}