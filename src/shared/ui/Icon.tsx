import type { SVGProps } from "react";

const paths = {
  today: "M4 4h16v16H4z|M8 12l3 3 5-6",
  gym: "M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12",
  food: "M7 3v8a2 2 0 0 0 4 0V3M9 11v10M17 3c-2 2-2 6 0 8v10",
  learn: "M4 6l8-3 8 3-8 3z|M7 8v5c0 1.7 2.2 3 5 3s5-1.3 5-3V8",
  progress: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  settings:
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z|M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  check: "M5 12l5 5L20 7",
  close: "M6 6l12 12M18 6L6 18",
  plus: "M12 5v14M5 12h14",
  chevronDown: "M6 9l6 6 6-6",
  chevronUp: "M6 15l6-6 6 6",
  chevronLeft: "M15 6l-6 6 6 6",
  chevronRight: "M9 6l6 6-6 6",
  inbox: "M4 13l2.5-8h11L20 13v6H4z|M4 13h5l1 2h4l1-2h5",
  folder: "M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z",
  swap: "M7 4l-3 3 3 3M4 7h12M17 20l3-3-3-3M20 17H8",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  trash: "M4 7h16|M10 11v6M14 11v6|M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12|M9 7V4h6v3",
  alert: "M12 3l9.5 17h-19z|M12 10v4M12 17.5h.01",
  tip: "M9 18h6M10 21h4|M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z",
  edit: "M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4",
  talk: "M4 5h16v11H9l-5 4z|M8 9h8M8 12h5",
  run: "M13 4.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0|M7 21l3-6 3 2v4|M10 15l1-5 4 3 3-1|M11 10L8 11l-2 3",
  grip: "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z|M20 20l-4-4",
  speaker: "M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z|M15.5 9a4.2 4.2 0 0 1 0 6|M18 6.5a7.8 7.8 0 0 1 0 11",
  headphones: "M4 15v-3a8 8 0 0 1 16 0v3|M4 14h3v6H5.5A1.5 1.5 0 0 1 4 18.5z|M20 14h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5z",
  mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z|M5 11a7 7 0 0 0 14 0M12 18v3",
  cards: "M4 8h11v12H4z|M8 8V4h12v12h-5",
  play: "M7 4.5v15l12-7.5z",
  sunrise: "M3 18h18M7 14a5 5 0 0 1 10 0M12 4v3M4.5 9l1.8 1.4M19.5 9l-1.8 1.4",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z|M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5",
  cup: "M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z|M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16|M8 3v3M12.5 3v3",
  moon: "M20 14.5A8.5 8.5 0 1 1 9.5 4 7 7 0 0 0 20 14.5z",
  dessert: "M7 10a5 5 0 0 1 10 0|M6 10h12l-6 11z",
  minus: "M5 12h14",
  external: "M14 4h6v6M20 4l-9 9|M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  calendar: "M4 6h16v14H4z|M4 10h16M8 3v4M16 3v4",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z|M4 20a8 8 0 0 1 16 0",
  copy: "M9 9h11v11H9z|M5 15H4V4h11v1",
  paste: "M9 4H6v16h12V4h-3|M9 3h6v4H9z|M9 12h6M9 16h4",
  star: "M12 3.5l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 17l-5.3 2.8 1.1-5.9L3.4 9.8l6-.8z",
  target: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z|M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z|M12 12h.01",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z|M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  crown: "M4 18.5h16M4.5 15L3 6.5l5 4 4-6 4 6 5-4L19.5 15z",
  users: "M9 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z|M2.5 20a6.5 6.5 0 0 1 13 0|M16 4.8a3.5 3.5 0 0 1 0 6.4|M18.5 14.5a6.5 6.5 0 0 1 3 5.5",
  gift: "M4 10h16v10H4z|M3 7h18v3H3z|M12 7v13|M12 7C9 7 7.5 6 7.5 4.7S9 3 10 4s2 3 2 3 1-2 2-3 2.5-.6 2.5.7S15 7 12 7z",
} as const;

export type IconName = keyof typeof paths;

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
  strokeWidth?: number;
}

/** Íconos de trazo, decorativos por defecto (el texto o aria-label del botón da el significado). */
export function Icon({ name, size = 20, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {paths[name].split("|").map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
