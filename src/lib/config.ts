import { promises as fs } from "fs";
import path from "path";
import type { DeckConfig, DeckPage } from "./types";

const CONFIG_PATH = path.join(process.cwd(), "deck-config.json");

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function emptySlots(count: number): null[] {
  return Array.from({ length: count }, () => null);
}

function makeDefaultConfig(): DeckConfig {
  const main: DeckPage = {
    id: uid(),
    name: "Main",
    buttons: [
      {
        id: uid(),
        label: "System",
        sublabel: "CPU / RAM",
        icon: "Cpu",
        color: "#00D4FF",
        size: "1x1",
        action: { type: "stats" },
      },
      {
        id: uid(),
        label: "Terminal",
        sublabel: "Open shell",
        icon: "Terminal",
        color: "#A3FF12",
        size: "1x1",
        action: { type: "command", command: "start cmd" },
      },
      {
        id: uid(),
        label: "Calculator",
        sublabel: "Quick math",
        icon: "Calculator",
        color: "#F5C542",
        size: "1x1",
        action: { type: "command", command: "calc" },
      },
      {
        id: uid(),
        label: "Browser",
        sublabel: "Open web",
        icon: "Globe",
        color: "#3B82F6",
        size: "1x1",
        action: { type: "command", command: "start https://github.com" },
      },
      {
        id: uid(),
        label: "Test Webhook",
        sublabel: "httpbin POST",
        icon: "Webhook",
        color: "#FF6A00",
        size: "1x1",
        action: {
          type: "webhook",
          url: "https://httpbin.org/post",
          method: "POST",
          body: '{"source":"deckflow","event":"button_press"}',
        },
      },
      {
        id: uid(),
        label: "Notepad",
        sublabel: "Quick note",
        icon: "NotepadText",
        color: "#8B5CF6",
        size: "1x1",
        action: { type: "command", command: "notepad" },
      },
      {
        id: uid(),
        label: "Work Mode",
        sublabel: "Browser + Terminal",
        icon: "Rocket",
        color: "#FF6A00",
        size: "2x1",
        action: {
          type: "macro",
          steps: [
            { id: uid(), label: "Open Browser", delayMs: 0, action: { type: "command", command: "start https://github.com" } },
            { id: uid(), label: "Wait", delayMs: 500, action: { type: "none" } },
            { id: uid(), label: "Open Terminal", delayMs: 0, action: { type: "command", command: "start cmd" } },
          ],
        },
      },
      null,
      ...emptySlots(7),
    ],
  };

  const media: DeckPage = {
    id: uid(),
    name: "Media & Apps",
    buttons: [
      {
        id: uid(),
        label: "Prev",
        sublabel: "Previous track",
        icon: "SkipBack",
        color: "#00D4FF",
        size: "1x1",
        action: { type: "media", mediaKey: "prev_track" },
      },
      {
        id: uid(),
        label: "Play / Pause",
        sublabel: "Toggle playback",
        icon: "Play",
        color: "#A3FF12",
        size: "1x1",
        action: { type: "media", mediaKey: "play_pause" },
      },
      {
        id: uid(),
        label: "Next",
        sublabel: "Next track",
        icon: "SkipForward",
        color: "#00D4FF",
        size: "1x1",
        action: { type: "media", mediaKey: "next_track" },
      },
      {
        id: uid(),
        label: "Vol -",
        sublabel: "Leiser",
        icon: "Volume1",
        color: "#F5C542",
        size: "1x1",
        action: { type: "media", mediaKey: "vol_down" },
      },
      {
        id: uid(),
        label: "Mute",
        sublabel: "Ton an/aus",
        icon: "VolumeX",
        color: "#FF3D5A",
        size: "1x1",
        action: { type: "media", mediaKey: "vol_mute" },
      },
      {
        id: uid(),
        label: "Vol +",
        sublabel: "Lauter",
        icon: "Volume2",
        color: "#00E5A0",
        size: "1x1",
        action: { type: "media", mediaKey: "vol_up" },
      },
      {
        id: uid(),
        label: "YouTube",
        sublabel: "Open",
        icon: "MonitorPlay",
        color: "#FF3D5A",
        size: "1x1",
        action: { type: "command", command: "start https://youtube.com" },
      },
      {
        id: uid(),
        label: "Spotify",
        sublabel: "Web player",
        icon: "Music",
        color: "#00E5A0",
        size: "1x1",
        action: { type: "command", command: "start https://open.spotify.com" },
      },
      {
        id: uid(),
        label: "Explorer",
        sublabel: "Files",
        icon: "FolderOpen",
        color: "#F5C542",
        size: "1x1",
        action: { type: "command", command: "explorer" },
      },
      {
        id: uid(),
        label: "Screenshot",
        sublabel: "Snipping Tool",
        icon: "Scissors",
        color: "#FFFFFF",
        size: "1x1",
        action: { type: "command", command: "snippingtool" },
      },
      null,
      null,
      null,
      null,
      null,
    ],
  };

  const server: DeckPage = {
    id: uid(),
    name: "Server",
    buttons: [
      {
        id: uid(),
        label: "SilasNet",
        sublabel: "Website Ping",
        icon: "Globe",
        color: "#00E5A0",
        size: "1x1",
        action: { type: "widget", widgetType: "ping", pingUrl: "https://silasnet.win" },
      },
      {
        id: uid(),
        label: "Wetter",
        sublabel: "Weilerbach",
        icon: "Cloud",
        color: "#00D4FF",
        size: "1x1",
        action: { type: "widget", widgetType: "weather", weatherCity: "Weilerbach" },
      },
      {
        id: uid(),
        label: "Bitcoin",
        sublabel: "EUR Kurs",
        icon: "Wallet",
        color: "#F5C542",
        size: "1x1",
        action: { type: "widget", widgetType: "crypto", cryptoId: "bitcoin", cryptoVs: "eur" },
      },
      {
        id: uid(),
        label: "Deploy Hook",
        sublabel: "Webhook POST",
        icon: "Rocket",
        color: "#FF6A00",
        size: "1x1",
        action: {
          type: "webhook",
          url: "https://httpbin.org/post",
          method: "POST",
          body: '{"action":"deploy"}',
        },
      },
      {
        id: uid(),
        label: "Health Ping",
        sublabel: "Example GET",
        icon: "Activity",
        color: "#A3FF12",
        size: "1x1",
        action: { type: "webhook", url: "https://httpbin.org/get", method: "GET" },
      },
      {
        id: uid(),
        label: "Lock PC",
        sublabel: "Windows",
        icon: "Lock",
        color: "#FF3D5A",
        size: "1x1",
        action: { type: "command", command: "rundll32.exe user32.dll,LockWorkStation" },
      },
      ...emptySlots(9),
    ],
  };

  return {
    version: 1,
    name: "DeckFlow",
    activePageId: main.id,
    layout: "3x2",
    branding: {
      appName: "DECKFLOW",
      subtitle: "BY SILASNETWIN",
      logoMode: "builtin",
      builtinLogo: "signature",
      cardStyle: "glass",
    },
    pages: [main, media, server],
  };
}

export async function readConfig(): Promise<DeckConfig> {
  try {
    const raw = await fs.readFile(CONFIG_PATH, "utf-8");
    const parsed = JSON.parse(raw) as DeckConfig;
    // basic sanity: ensure pages exist
    if (!parsed.pages || !Array.isArray(parsed.pages) || parsed.pages.length === 0) {
      throw new Error("invalid config");
    }
    return parsed;
  } catch {
    const config = makeDefaultConfig();
    await writeConfig(config);
    return config;
  }
}

export async function writeConfig(config: DeckConfig): Promise<void> {
  await fs.writeFile(CONFIG_PATH, JSON.stringify(config, null, 2), "utf-8");
}

export function getConfigPath(): string {
  return CONFIG_PATH;
}
