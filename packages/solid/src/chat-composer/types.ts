import type { JSX } from "@solidjs/web";

export type IconProps = { class?: string };

export type ComposerModel = {
  id: string;
  name: string;
  /** Omitted for `auto`: the target renders no logo in that case. */
  logo?: (props: IconProps) => JSX.Element;
};

export type ComposerApproval = {
  id: string;
  name: string;
  description: string;
  icon: (props: IconProps) => JSX.Element;
};

export type ComposerFolder = { id: string; name: string };

export type ComposerAttachment = {
  id: string;
  name: string;
  /** Human-readable size, e.g. `1.2 MB`. */
  size?: string;
  kind?: "file" | "image" | "pdf";
  /** Object URL used as the chip thumbnail for images. */
  preview?: string;
  /** The picked or dropped file, so the host can upload it. */
  file?: File;
};

export type ComposerGoal = { id: string; text: string };

export type ComposerApp = {
  id: string;
  name: string;
  logo: (props: IconProps) => JSX.Element;
};

export type ComposerMenuItem = {
  id: string;
  label: string;
  description?: string;
  icon?: JSX.Element;
  checked?: boolean;
  tone?: "alert";
};

export type ComposerMenuSection = {
  title?: string;
  rows: ComposerMenuItem[];
};