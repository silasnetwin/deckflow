<div align="center">

<img src="./public/logo.svg" alt="DeckFlow logo" width="132" />

# DeckFlow

### The local-first control deck that feels like real hardware.

A fast, beautiful, customizable control deck for your PC, webhooks, smart home, and daily workflows — running locally on **your** machine.

<p>
  <a href="https://github.com/silasnetwin/deckflow/stargazers"><img src="https://img.shields.io/github/stars/silasnetwin/deckflow?style=for-the-badge&logo=github&label=Star%20on%20GitHub&color=f97316" alt="Star on GitHub" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/License-Apache_2.0-1f2937?style=for-the-badge" alt="License: Apache-2.0" />
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Custom_CSS-Themes-f97316?style=for-the-badge" alt="Custom CSS Themes" />
</p>

<p>
  <sub>Built by <a href="https://silasnet.win"><strong>SilasNetwin</strong></a> · <a href="https://github.com/silasnetwin/deckflow">github.com/silasnetwin/deckflow</a></sub>
</p>

</div>

---

## Why DeckFlow?

Most control decks are either locked to proprietary hardware, trapped behind accounts, or too clunky to customize. **DeckFlow** is different:

- **Local-first.** Your config lives on your machine (`deck-config.json`). No cloud lock-in.
- **Fast by default.** Next.js App Router + clean token-based UI with crisp micro-interactions.
- **Made to be yours.** Rename it, rebrand it, recolor it, or restyle the whole app with your own CSS theme.
- **Actually useful.** Run commands, trigger webhooks, control media, fire hotkeys, chain macros, and monitor live data.

> If DeckFlow saves you time, consider giving it a ⭐ on GitHub — it helps the project a lot.

## Features

### ⚡ Instant Actions
Trigger the things you do every day in one tap/click:
- **Webhooks** (`GET`/`POST`) for smart home, APIs, automations
- **Commands** for local Windows workflows and scripts
- **Hotkeys** (SendKeys) for app shortcuts
- **Windows Media & System Controls**: play/pause, next/prev, volume, mute, mic mute, lock PC

### ⌨️ Keyboard Control (1–9)
In **Deck mode**, press **`1`–`9`** to trigger tiles instantly (with press animation + sound feedback).  
A subtle key-hint legend can be toggled from the header.

### 🧰 Quick Action Presets
Click an empty slot in **Edit mode** and fill it in seconds with built-in presets like **Play/Pause**, **Mute Mic**, **System Monitor**, **Website Ping**, **Open Terminal**, or **Work Mode Macro**.

### 🔁 Multi-Step Macros
Chain multiple actions into one button with per-step delays. Perfect for "start work mode", "stream setup", or multi-app routines.

### 📡 Live Widgets
Turn buttons into live tiles:
- **Server / Website Ping**
- **Weather** (Open-Meteo)
- **Crypto price** (CoinGecko)
- **JSON API reader** (extract a value via JSON path)

### 🎨 Custom CSS Theme Engine + Theme Gallery
DeckFlow ships with a clean, Astryx-inspired token architecture (`--df-*` CSS variables). You can:
- Switch built-in base themes (Obsidian, Paper, Terminal, Midnight)
- Pick from the built-in **Community Theme Gallery** (1-click presets):
  - **Astryx Studio** (ultra-clean, cool studio UI)
  - **Braun / Dieter Rams** (warm off-white, Swiss precision, orange signal)
  - **Hacker Terminal** (monospace, sharp corners, phosphor green)
  - **Nordic Frost** (slate blue + ice accents)
  - **Crimson Pro** (deep anthracite + refined crimson)
- **Upload a `.css` theme file**
- **Edit CSS live** in the built-in editor (applies instantly)
- **Download a CSS template** and share your theme with others
- Save custom CSS in local storage and include it in config export/import

### 🧭 Command Palette (`Ctrl+K`)
Jump to pages, run actions, switch themes, and move fast without clicking around.

### 🧩 Built for real workflows
- **Deck / Edit mode** (clean editing without cluttering the deck)
- **Drag & drop** button reorder in Edit mode
- **Multiple pages** with quick switching
- **Layouts:** 3×2, 4×2, 5×3
- **Config export/import** (JSON)
- **Custom branding** (app name, subtitle, logo, card style)
- **Silent Windows autostart scripts** included (`scripts/`)

## Quick Start

```bash
# install
npm install

# run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Run on your local network (phone/tablet)

```bash
npm run dev -- -H 0.0.0.0
```

Then open `http://<your-pc-ip>:3000` on your device (allow port 3000 through Windows Firewall if needed).

## Windows Silent Start (background / autostart)

The `scripts/` folder includes ready-to-use launchers:

- `scripts/start-deckflow.bat` — starts DeckFlow in a visible terminal (good for debugging)
- `scripts/start-deckflow-hidden.vbs` — starts DeckFlow **silently in the background**

**Autostart (optional):**
1. Press `Win + R`
2. Enter `shell:startup`
3. Place a shortcut to `scripts/start-deckflow-hidden.vbs` in the Startup folder

## Hardware Setup: ESP32 Touchscreen Pairing (Optional)

DeckFlow can run as a **PC-hosted control deck** and sync to an **ESP32-2432S028R ("Cheap Yellow Display", 2.8" touchscreen)** on your local network. The ESP32 renders your active 3x2 layout and sends button presses back to DeckFlow.

### Step 1: Hardware & Libraries

**Supported hardware**
- **ESP32-2432S028R** (Cheap Yellow Display / CYD, 2.8" 320x240 TFT + touch)

**Arduino IDE libraries (Library Manager)**
- `TFT_eSPI` (Bodmer)
- `XPT2046_Touchscreen` (Paul Stoffregen)
- `ArduinoJson` (Benoit Blanchon, v7)
- ESP32 board support (Espressif)

> `TFT_eSPI` must be configured for the CYD (ESP32-2432S028R / ILI9341). Use a known CYD `User_Setup`.

### Step 2: Make the PC server reachable on your network

Start DeckFlow on your PC and expose it to your LAN:

```bash
npm run dev -- -H 0.0.0.0
```

Or use the silent Windows launcher:
- `scripts/start-deckflow-hidden.vbs` (background/autostart)

Then:
1. Find your PC's local IPv4 address (`ipconfig` on Windows)
2. Allow inbound **TCP port 3000** in Windows Firewall (private network)
3. Make sure PC and ESP32 are on the same WiFi/network

### Step 3: Configure & flash the firmware

1. Open `firmware/esp32-cyd/deckflow_esp32.ino` in Arduino IDE
2. Set the config constants at the top:
   - `WIFI_SSID`
   - `WIFI_PASSWORD`
   - `DECKFLOW_HOST` (e.g. `http://192.168.178.42:3000`)
3. Select your ESP32 board/port and flash via USB-C

### Step 4: Live sync (no PC data cable required)

Once flashed, the ESP32 connects over WiFi and pulls the active 3x2 layout from DeckFlow:
- `GET /api/esp32/layout` (layout sync)
- `POST /api/execute` (button press)

When you change buttons/pages in the DeckFlow web editor (`http://localhost:3000`), the ESP32 picks up the updated layout automatically on its next refresh (and you can tap **SYNC** on the device).

See also: [`firmware/esp32-cyd/README.md`](./firmware/esp32-cyd/README.md)

## Create & Share a Custom CSS Theme

DeckFlow's UI is driven by CSS custom properties. That means you can reskin the entire app by overriding tokens.

1. Open **Theme → Custom CSS** in the app
2. Pick a **Theme Gallery** preset or click **Download CSS template**
3. Edit values live (colors, radii, fonts, surfaces, borders)
4. Save/export your config, or share the `.css` file

Example:

```css
:root {
  --df-bg: #0a0a0a;
  --df-surface: #141414;
  --df-surface-hover: #1b1b1b;
  --df-border: rgba(255, 255, 255, 0.10);
  --df-text: #f5f5f5;
  --df-muted: #9a9a9a;
  --df-accent: #22c55e;
  --df-radius: 10px;
}
```

**Tip:** Keep contrast high and borders subtle. The best DeckFlow themes feel calm, precise, and intentional.

Want your theme in the built-in gallery? See [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## Local API (for power users / integrations)

DeckFlow exposes a small local API (used by the UI):

- `GET /api/config` / `POST /api/config` — read/write deck config
- `POST /api/execute` — execute an action (`webhook`, `command`, `media`, `hotkey`, `macro`)
- `POST /api/widget` — resolve widget data (ping/weather/crypto/json)
- `GET /api/stats` — local system stats
- `GET /api/esp32/layout` — compact active 3×2 layout JSON (silent dev/integration endpoint)

## Tech Stack

- **Next.js** (App Router)
- **TypeScript**
- **Tailwind CSS v4**
- **Lucide Icons**
- Local JSON config persistence (`deck-config.json`)

## Project Structure

```text
src/
  app/                 # Next.js app router + API routes
  components/          # Deck UI, editor, command palette
  lib/                 # config, actions, themes, types, utils
public/
  logo.svg             # DeckFlow signature logo
scripts/               # Windows visible/hidden launch scripts
```

## Contributing

Issues and pull requests are welcome — especially **custom CSS themes** for the Community Theme Gallery.  
See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for the theme submission guide.

## License & Attribution

DeckFlow is licensed under the **Apache License 2.0** (see [`LICENSE`](./LICENSE)).

**Attribution (required):** DeckFlow was created by **[SilasNetwin](https://silasnet.win)**.  
If you copy, modify, fork, or redistribute this project, you must retain the copyright notice, the [`NOTICE`](./NOTICE) file, and a visible link to the original repository:

**https://github.com/silasnetwin/deckflow**

---

<div align="center">
  <sub>Built with care by <a href="https://silasnet.win">SilasNetwin</a> · <a href="https://github.com/silasnetwin/deckflow">Star the repo</a> if you want to support the project.</sub>
</div>
