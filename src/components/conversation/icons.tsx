type IconProps = { class?: string };

export function ArrowDown(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class={props.class}>
      <path d="M12 5V19" />
      <path d="M6 13L12 19L18 13" />
    </svg>
  );
}

export function ChatBubble(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class={props.class}>
      <path d="M4 5.5C4 4.7 4.7 4 5.5 4H18.5C19.3 4 20 4.7 20 5.5V15.5C20 16.3 19.3 17 18.5 17H9L5 20V15.5C4.4 15.5 4 15.1 4 14.5V5.5Z" />
      <path d="M7.5 8H16.5M7.5 11.5H13.5" />
    </svg>
  );
}

export function Copy(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class={props.class}>
      <rect x="9" y="9" width="10.5" height="10.5" rx="2" />
      <path d="M5 15V6.5C5 5.7 5.7 5 6.5 5H15" />
    </svg>
  );
}

export function Check(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class={props.class}>
      <path d="M5 12.5L9.5 17L19 7" />
    </svg>
  );
}

export function Refresh(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class={props.class}>
      <path d="M19 8V4L15.5 7.5" />
      <path d="M18.4 7.5A8 8 0 1 0 20 14" />
    </svg>
  );
}

export function FileText(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class={props.class}>
      <path d="M6.5 3.5H14L19 8.5V19C19 19.8 18.3 20.5 17.5 20.5H6.5C5.7 20.5 5 19.8 5 19V5C5 4.2 5.7 3.5 6.5 3.5Z" />
      <path d="M14 3.5V8.5H19" />
      <path d="M8.5 13H15.5M8.5 16.5H13" />
    </svg>
  );
}

export function ImageIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class={props.class}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="M4.5 17L9.5 12.5L13 15.5L15.5 13L19.5 17" />
    </svg>
  );
}
