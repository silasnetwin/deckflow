export type ThemePreset = {
  id: string;
  name: string;
  description: string;
  swatches: string[];
  css: string;
};

export const THEME_GALLERY: ThemePreset[] = [
  {
    id: "astryx-studio",
    name: "Astryx Studio",
    description: "Ultra-clean studio UI. Cool grays, crisp hairlines, disciplined contrast.",
    swatches: ["#f6f7f9", "#ffffff", "#2563eb"],
    css: `/* DeckFlow Theme: Astryx Studio */
:root {
  --df-bg: #f4f6f8;
  --df-bg-2: #eef1f4;
  --df-surface: #ffffff;
  --df-surface-2: #fbfcfd;
  --df-surface-hover: #f3f5f7;
  --df-border: rgba(15, 23, 42, 0.08);
  --df-border-strong: rgba(15, 23, 42, 0.20);
  --df-text: #111827;
  --df-muted: #5f6b7a;
  --df-muted-2: #7b8794;
  --df-accent: #2563eb;
  --df-accent-2: #0f172a;
  --df-glow: rgba(37, 99, 235, 0.08);
  --df-grid-line: rgba(15, 23, 42, 0.03);
  --df-radius: 10px;
  --df-font: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --df-mono: var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace;
  --df-shadow: 0 1px 2px rgba(15,23,42,0.04), 0 10px 28px rgba(15,23,42,0.06);
}
body { letter-spacing: -0.01em; }`,
  },
  {
    id: "braun-rams",
    name: "Braun / Dieter Rams",
    description: "Warm off-white, matte controls, precise orange signal. Swiss grid calm.",
    swatches: ["#f4f3ef", "#2b2b28", "#ea580c"],
    css: `/* DeckFlow Theme: Braun / Dieter Rams */
:root {
  --df-bg: #f4f3ef;
  --df-bg-2: #eceae5;
  --df-surface: #f8f7f3;
  --df-surface-2: #fffefb;
  --df-surface-hover: #efeeea;
  --df-border: rgba(43, 43, 40, 0.14);
  --df-border-strong: rgba(43, 43, 40, 0.32);
  --df-text: #1f1f1d;
  --df-muted: #5e5e58;
  --df-muted-2: #7a7a73;
  --df-accent: #ea580c;
  --df-accent-2: #2b2b28;
  --df-glow: rgba(234, 88, 12, 0.06);
  --df-grid-line: rgba(43, 43, 40, 0.04);
  --df-radius: 8px;
  --df-font: "Helvetica Neue", Arial, ui-sans-serif, system-ui, sans-serif;
  --df-mono: ui-monospace, SFMono-Regular, Menlo, monospace;
  --df-shadow: 0 1px 1px rgba(0,0,0,0.04), 0 6px 18px rgba(0,0,0,0.05);
}
body { letter-spacing: 0; }`,
  },
  {
    id: "hacker-terminal",
    name: "Hacker Terminal",
    description: "Monospace, sharp corners, phosphor green on deep black.",
    swatches: ["#050705", "#0a0f0a", "#10b981"],
    css: `/* DeckFlow Theme: Hacker Terminal */
:root {
  --df-bg: #050705;
  --df-bg-2: #070b07;
  --df-surface: #0a0f0a;
  --df-surface-2: #0d140d;
  --df-surface-hover: #111a11;
  --df-border: rgba(16, 185, 129, 0.20);
  --df-border-strong: rgba(16, 185, 129, 0.55);
  --df-text: #d1fae5;
  --df-muted: #6ee7b7;
  --df-muted-2: #34d399;
  --df-accent: #10b981;
  --df-accent-2: #34d399;
  --df-glow: rgba(16, 185, 129, 0.10);
  --df-grid-line: rgba(16, 185, 129, 0.05);
  --df-radius: 2px;
  --df-font: var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace;
  --df-mono: var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace;
  --df-shadow: 0 0 0 1px rgba(16,185,129,0.08), 0 12px 30px rgba(0,0,0,0.65);
}
body { background-image: linear-gradient(rgba(16,185,129,0.025) 1px, transparent 1px); background-size: 100% 24px; }`,
  },
  {
    id: "nordic-frost",
    name: "Nordic Frost",
    description: "Cool slate blue, ice accents, soft surfaces, calm focus.",
    swatches: ["#0f172a", "#1e293b", "#38bdf8"],
    css: `/* DeckFlow Theme: Nordic Frost */
:root {
  --df-bg: #0f172a;
  --df-bg-2: #111c31;
  --df-surface: #17233a;
  --df-surface-2: #1b2942;
  --df-surface-hover: #22314d;
  --df-border: rgba(148, 163, 184, 0.16);
  --df-border-strong: rgba(56, 189, 248, 0.40);
  --df-text: #e6edf7;
  --df-muted: #a8b7cc;
  --df-muted-2: #7f93ad;
  --df-accent: #38bdf8;
  --df-accent-2: #7dd3fc;
  --df-glow: rgba(56, 189, 248, 0.10);
  --df-grid-line: rgba(148, 163, 184, 0.04);
  --df-radius: 14px;
  --df-font: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --df-mono: var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace;
  --df-shadow: 0 1px 2px rgba(0,0,0,0.28), 0 16px 36px rgba(2,6,23,0.35);
}
body { background-image: radial-gradient(circle at top, rgba(56,189,248,0.06), transparent 45%); }`,
  },
  {
    id: "crimson-pro",
    name: "Crimson Pro",
    description: "Deep anthracite, refined crimson accent, high-contrast control-room feel.",
    swatches: ["#0c0a09", "#1c1917", "#e11d48"],
    css: `/* DeckFlow Theme: Crimson Pro */
:root {
  --df-bg: #0c0a09;
  --df-bg-2: #141110;
  --df-surface: #171413;
  --df-surface-2: #1c1917;
  --df-surface-hover: #231f1d;
  --df-border: rgba(255, 255, 255, 0.08);
  --df-border-strong: rgba(225, 29, 72, 0.45);
  --df-text: #fafaf9;
  --df-muted: #a8a29e;
  --df-muted-2: #78716c;
  --df-accent: #e11d48;
  --df-accent-2: #fb7185;
  --df-glow: rgba(225, 29, 72, 0.10);
  --df-grid-line: rgba(255, 255, 255, 0.02);
  --df-radius: 10px;
  --df-font: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --df-mono: var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace;
  --df-shadow: 0 1px 2px rgba(0,0,0,0.35), 0 14px 34px rgba(0,0,0,0.35);
}
body { background-image: radial-gradient(circle at top right, rgba(225,29,72,0.08), transparent 35%); }`,
  },
];
