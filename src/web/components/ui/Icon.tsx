import type { ReactNode } from "react";

export type IconName =
  | "mail"
  | "lock"
  | "visibility"
  | "visibility_off"
  | "arrow_forward"
  | "arrow_back"
  | "home"
  | "leaderboard"
  | "emoji_events"
  | "groups"
  | "calendar_month"
  | "add_circle"
  | "logout"
  | "chevron_right"
  | "location_on"
  | "shield"
  | "playing_cards"
  | "trending_up"
  | "search"
  | "edit"
  | "menu"
  | "close";

const PATHS: Record<IconName, ReactNode> = {
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  visibility: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  visibility_off: (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1" />
      <path d="M6.6 6.6C3.7 8.5 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  arrow_forward: <path d="M5 12h14m-6-6 6 6-6 6" />,
  arrow_back: <path d="M19 12H5m6-6-6 6 6 6" />,
  home: (
    <>
      <path d="m3 11 9-8 9 8" />
      <path d="M5 10v10h14V10" />
    </>
  ),
  leaderboard: (
    <>
      <path d="M4 20V10h5v10" />
      <path d="M9.5 20V4h5v16" />
      <path d="M15 20v-7h5v7" />
    </>
  ),
  emoji_events: (
    <>
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4a3 3 0 0 0 3 4" />
      <path d="M17 6h3a3 3 0 0 1-3 4" />
      <path d="M12 14v4" />
      <path d="M8 20h8" />
    </>
  ),
  groups: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20a6 6 0 0 1 12 0" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M16 14.5a5 5 0 0 1 5 5.5" />
    </>
  ),
  calendar_month: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  add_circle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4H5v16h5" />
      <path d="M14 8l4 4-4 4M18 12H9" />
    </>
  ),
  chevron_right: <path d="m9 6 6 6-6 6" />,
  location_on: (
    <>
      <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  shield: <path d="M12 3 5 6v5c0 5 3 8.5 7 10 4-1.5 7-5 7-10V6l-7-3Z" />,
  playing_cards: (
    <>
      <rect x="4" y="6" width="10" height="14" rx="1.5" transform="rotate(-10 9 13)" />
      <rect x="10" y="4" width="10" height="14" rx="1.5" transform="rotate(8 15 11)" />
    </>
  ),
  trending_up: (
    <>
      <path d="m3 17 6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  edit: (
    <>
      <path d="M4 20h4l11-11-4-4L4 16v4Z" />
      <path d="m13 7 4 4" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
};

interface IconProps {
  name: IconName;
  className?: string;
}

/** Ícone decorativo em SVG local, equivalente aos Material Symbols do design. */
export function Icon({ name, className = "size-[18px]" }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      {PATHS[name]}
    </svg>
  );
}

/** Marcador retangular verde-volt usado como marcador de lista no design. */
export function MarcadorVolt({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`inline-block h-3 w-2 shrink-0 rounded-sm bg-volt-lime ${className}`} />;
}
