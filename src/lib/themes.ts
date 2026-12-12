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
    description: "Tiefschwarz, Glas & Orange",
    vars: {
      "--df-bg": "#09090b",
      "--df-bg-2": "#111111",
      "--df-surface": "#141414",
      "--df-surface-2": "#181818",
      "--df-border": "rgba(255,255,255,0.08)",
      "--df-border-strong": "rgba(255,255,255,0.18)",
      "--df-text": "#f5f5f5",
      "--df-muted": "#7a7a7a",
      "--df-muted-2": "#555555",
      "--df-accent": "#ff6a00",
      "--df-accent-2": "#00d4ff",
      "--df-glow": "rgba(255,106,0,0.16)",
      "--df-grid-line": "rgba(255,255,255,0.012)",
      "--df-radius": "16px",
      "--df-font": "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
      "--df-mono": "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
      "--df-shadow": "0 18px 50px rgba(0,0,0,0.45)",
    },
  },
  {
    id: "te01",
    name: "TE-01",
    short: "TE",
    description: "Technisches Grau / Hardware-Orange",
    vars: {
      "--df-bg": "#d8d8d3",
      "--df-bg-2": "#e4e4e7",
      "--df-surface": "#efefea",
      "--df-surface-2": "#f7f7f2",
      "--df-border": "rgba(0,0,0,0.14)",
      "--df-border-strong": "rgba(0,0,0,0.35)",
      "--df-text": "#141414",
      "--df-muted": "#4f4f4a",
      "--df-muted-2": "#6b6b65",
      "--df-accent": "#ff5a00",
      "--df-accent-2": "#111111",
      "--df-glow": "rgba(255,90,0,0.12)",
      "--df-grid-line": "rgba(0,0,0,0.04)",
      "--df-radius": "10px",
      "--df-font": "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
      "--df-mono": "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
      "--df-shadow": "0 8px 0 rgba(0,0,0,0.12), 0 18px 30px rgba(0,0,0,0.08)",
    },
  },
  {
    id: "matrix",
    name: "Matrix OLED",
    short: "MX",
    description: "Pure Black / Neon Emerald",
    vars: {
      "--df-bg": "#000000",
      "--df-bg-2": "#050805",
      "--df-surface": "#050a06",
      "--df-surface-2": "#08110a",
      "--df-border": "rgba(0,255,128,0.18)",
      "--df-border-strong": "rgba(0,255,128,0.45)",
      "--df-text": "#d7ffe8",
      "--df-muted": "#6fd89f",
      "--df-muted-2": "#3f8f66",
      "--df-accent": "#00ff7f",
      "--df-accent-2": "#7dffbf",
      "--df-glow": "rgba(0,255,127,0.18)",
      "--df-grid-line": "rgba(0,255,128,0.05)",
      "--df-radius": "12px",
      "--df-font": "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
      "--df-mono": "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
      "--df-shadow": "0 0 0 1px rgba(0,255,128,0.08), 0 18px 50px rgba(0,0,0,0.7)",
    },
  },
  {
    id: "vapor",
    name: "Vapor",
    short: "VP",
    description: "Midnight Blue / Cyan & Magenta",
    vars: {
      "--df-bg": "#070816",
      "--df-bg-2": "#0d1024",
      "--df-surface": "#11162d",
      "--df-surface-2": "#171d3a",
      "--df-border": "rgba(120,160,255,0.16)",
      "--df-border-strong": "rgba(0,240,255,0.45)",
      "--df-text": "#f3f6ff",
      "--df-muted": "#9aa6d6",
      "--df-muted-2": "#6f7aa8",
      "--df-accent": "#00f0ff",
      "--df-accent-2": "#ff4fd8",
      "--df-glow": "rgba(0,240,255,0.16)",
      "--df-grid-line": "rgba(120,160,255,0.05)",
      "--df-radius": "18px",
      "--df-font": "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
      "--df-mono": "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
      "--df-shadow": "0 18px 60px rgba(0,0,0,0.5)",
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
