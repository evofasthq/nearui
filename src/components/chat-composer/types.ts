import type { JSX } from "solid-js";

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