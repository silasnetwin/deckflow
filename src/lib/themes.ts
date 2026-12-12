export type ThemeId = "obsidian" | "te01" | "matrix" | "vapor";

export type DeckTheme = {
  id: ThemeId;
  name: string;
  short: string;
  description: string;
  vars: Record<string, string>;
};

export const THEMES: DeckTheme[] = [
  {
    id: "obsidian",
    name: "Obsidian",
    short: "OBX",
    description: "Dark graphite, warm accent. The default.",
    vars: {
      "--df-bg": "#0b0c0e",
      "--df-bg-2": "#111316",
      "--df-surface": "#15171a",
      "--df-surface-2": "#191c20",
      "--df-surface-hover": "#1d2126",
      "--df-border": "rgba(255,255,255,0.08)",
      "--df-border-strong": "rgba(255,255,255,0.18)",
      "--df-text": "#f2f3f5",
      "--df-muted": "#9a9da3",
      "--df-muted-2": "#6f737a",
      "--df-accent": "#f97316",
      "--df-accent-2": "#3dd6c3",
      "--df-glow": "rgba(249,115,22,0.10)",
      "--df-grid-line": "rgba(255,255,255,0.02)",
      "--df-radius": "12px",
      "--df-font": "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
      "--df-mono": "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
      "--df-shadow": "0 1px 2px rgba(0,0,0,0.24), 0 12px 32px rgba(0,0,0,0.28)",
    },
  },
  {
    id: "te01",
    name: "Paper",
    short: "PPR",
    description: "Light technical, crisp lines, hardware orange.",
    vars: {
      "--df-bg": "#e7e7e4",
      "--df-bg-2": "#f0f0ec",
      "--df-surface": "#f7f7f4",
      "--df-surface-2": "#fcfcfa",
      "--df-surface-hover": "#efefeb",
      "--df-border": "rgba(0,0,0,0.10)",
      "--df-border-strong": "rgba(0,0,0,0.28)",
      "--df-text": "#161616",
      "--df-muted": "#5a5a56",
      "--df-muted-2": "#7a7a74",
      "--df-accent": "#e85d10",
      "--df-accent-2": "#161616",
      "--df-glow": "rgba(232,93,16,0.08)",
      "--df-grid-line": "rgba(0,0,0,0.035)",
      "--df-radius": "10px",
      "--df-font": "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
      "--df-mono": "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
      "--df-shadow": "0 1px 2px rgba(0,0,0,0.06), 0 8px 24px rgba(0,0,0,0.06)",
    },
  },
  {
    id: "matrix",
    name: "Terminal",
    short: "TRM",
    description: "Pure black, phosphor green, no nonsense.",
    vars: {
      "--df-bg": "#000000",
      "--df-bg-2": "#060806",
      "--df-surface": "#0a0f0a",
      "--df-surface-2": "#0f150f",
      "--df-surface-hover": "#131c13",
      "--df-border": "rgba(74, 222, 128, 0.16)",
      "--df-border-strong": "rgba(74, 222, 128, 0.38)",
      "--df-text": "#d7fbe3",
      "--df-muted": "#7fbf96",
      "--df-muted-2": "#4f8f68",
      "--df-accent": "#4ade80",
      "--df-accent-2": "#86efac",
      "--df-glow": "rgba(74,222,128,0.10)",
      "--df-grid-line": "rgba(74,222,128,0.04)",
      "--df-radius": "10px",
      "--df-font": "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
      "--df-mono": "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
      "--df-shadow": "0 0 0 1px rgba(74,222,128,0.06), 0 12px 32px rgba(0,0,0,0.6)",
    },
  },
  {
    id: "vapor",
    name: "Midnight",
    short: "MDN",
    description: "Deep navy, cyan accent, calm focus.",
    vars: {
      "--df-bg": "#0a0d16",
      "--df-bg-2": "#101423",
      "--df-surface": "#151a2b",
      "--df-surface-2": "#1a2035",
      "--df-surface-hover": "#202845",
      "--df-border": "rgba(140, 165, 255, 0.14)",
      "--df-border-strong": "rgba(103, 232, 249, 0.35)",
      "--df-text": "#eef2ff",
      "--df-muted": "#9aa6c7",
      "--df-muted-2": "#6f7a9a",
      "--df-accent": "#67e8f9",
      "--df-accent-2": "#a78bfa",
      "--df-glow": "rgba(103,232,249,0.10)",
      "--df-grid-line": "rgba(140,165,255,0.04)",
      "--df-radius": "14px",
      "--df-font": "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
      "--df-mono": "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
      "--df-shadow": "0 1px 2px rgba(0,0,0,0.3), 0 16px 40px rgba(0,0,0,0.35)",
    },
  },
];

export const DEFAULT_THEME_ID: ThemeId = "obsidian";

export function getThemeById(id: string | undefined | null): DeckTheme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function loadThemeId(): ThemeId {
  if (typeof window === "undefined") return DEFAULT_THEME_ID;
  const raw = window.localStorage.getItem("deckflow:theme");
  if (raw === "te01" || raw === "matrix" || raw === "vapor" || raw === "obsidian") return raw;
  return DEFAULT_THEME_ID;
}

export function saveThemeId(id: ThemeId) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("deckflow:theme", id);
}

export const CUSTOM_CSS_KEY = "deckflow:custom-css";

export const CUSTOM_CSS_TEMPLATE = `/* DeckFlow Custom Theme
   Paste this into the Custom CSS editor or upload as a .css file.
   These variables override the active base theme.
   Tip: share this file so others can import your theme.
*/
:root {
  --df-bg: #0b0c0e;
  --df-bg-2: #111316;
  --df-surface: #15171a;
  --df-surface-2: #191c20;
  --df-surface-hover: #1d2126;
  --df-border: rgba(255, 255, 255, 0.08);
  --df-border-strong: rgba(255, 255, 255, 0.18);
  --df-text: #f2f3f5;
  --df-muted: #9a9da3;
  --df-muted-2: #6f737a;
  --df-accent: #f97316;
  --df-accent-2: #3dd6c3;
  --df-radius: 12px;
  --df-font: ui-sans-serif, system-ui, sans-serif;
  --df-mono: ui-monospace, SFMono-Regular, monospace;
}

/* Optional: custom tweaks */
/* body { background-image: radial-gradient(circle at top, #1a1a1a, #0b0c0e); } */
`;

export function loadCustomCss(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(CUSTOM_CSS_KEY) ?? "";
}

export function saveCustomCss(css: string) {
  if (typeof window === "undefined") return;
  if (css.trim()) window.localStorage.setItem(CUSTOM_CSS_KEY, css);
  else window.localStorage.removeItem(CUSTOM_CSS_KEY);
}
