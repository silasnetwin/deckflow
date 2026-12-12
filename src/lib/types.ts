export type ActionType = "webhook" | "command" | "stats" | "media" | "widget" | "hotkey" | "macro" | "none";
export type ButtonSize = "1x1" | "2x1";
export type GridLayout = "3x2" | "4x2" | "5x3";

export type MediaKey =
  | "play_pause"
  | "next_track"
  | "prev_track"
  | "vol_up"
  | "vol_down"
  | "vol_mute"
  | "mic_mute"
  | "lock_pc";

export const MEDIA_KEY_LABELS: Record<MediaKey, string> = {
  play_pause: "Play / Pause",
  next_track: "Next Track",
  prev_track: "Previous Track",
  vol_up: "Volume Up",
  vol_down: "Volume Down",
  vol_mute: "Mute / Unmute",
  mic_mute: "Mic Mute / Unmute",
  lock_pc: "Lock PC",
};

export type WidgetType = "ping" | "weather" | "crypto" | "json_value";

export const WIDGET_TYPE_LABELS: Record<WidgetType, string> = {
  ping: "Server / Website Ping",
  weather: "Wetter (Open-Meteo)",
  crypto: "Crypto / Kurs-Ticker",
  json_value: "JSON-API-Reader",
};

export interface MacroStep {
  id: string;
  label?: string;
  delayMs?: number;
  action: DeckAction;
}

export interface DeckAction {
  type: ActionType;
  // webhook
  url?: string;
  method?: "GET" | "POST";
  body?: string;
  // command
  command?: string;
  // media
  mediaKey?: MediaKey;
  // widget
  widgetType?: WidgetType;
  pingUrl?: string;
  weatherCity?: string;
  cryptoId?: string;
  cryptoVs?: string; // default EUR
  jsonUrl?: string;
  jsonPath?: string;
  jsonLabel?: string;
  // hotkey
  hotkeyKeys?: string; // SendKeys format, e.g. ^+m, %{F4}
  // macro
  steps?: MacroStep[];
}

export type IconKind = "lucide" | "emoji" | "image";
export type CardStyle = "glass" | "solid" | "outline" | "cyber";

export interface DeckBranding {
  appName: string;
  subtitle: string;
  logoMode?: "builtin" | "upload" | "none";
  logoDataUrl?: string;
  builtinLogo?: "signature" | "chip" | "bolt" | "terminal";
  cardStyle?: CardStyle;
}

export interface DeckButton {
  id: string;
  label: string;
  sublabel?: string;
  icon: string;
  color: string; // hex
  size: ButtonSize;
  action: DeckAction;
  iconKind?: IconKind;
  emoji?: string;
  imageUrl?: string;
  imageScale?: number; // 0.5 - 1.5
  imageOpacity?: number; // 0.2 - 1
}

export interface DeckPage {
  id: string;
  name: string;
  buttons: (DeckButton | null)[];
}

export interface DeckConfig {
  version: 1;
  name: string;
  activePageId: string;
  layout: GridLayout;
  pages: DeckPage[];
  branding?: DeckBranding;
  customCss?: string;
  themeId?: string;
  accentColor?: string;
}

export const LAYOUT_SLOTS: Record<GridLayout, { cols: number; rows: number; slots: number }> = {
  "3x2": { cols: 3, rows: 2, slots: 6 },
  "4x2": { cols: 4, rows: 2, slots: 8 },
  "5x3": { cols: 5, rows: 3, slots: 15 },
};

export const ACCENT_PRESETS = [
  "#FF6A00", // TE orange
  "#00D4FF", // cyan
  "#A3FF12", // lime
  "#FF3D5A", // red/pink
  "#8B5CF6", // violet
  "#F5C542", // yellow
  "#00E5A0", // mint
  "#3B82F6", // blue
  "#FFFFFF", // white
];
