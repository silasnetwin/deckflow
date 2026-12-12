<div align="center">

<img src="./public/logo.svg" alt="DeckFlow Logo" width="140" />

# DeckFlow
### by SilasNetwin

**Ein ultra-poliertes, lokal laufendes Control Deck für PC, Smart Home & ESP32.**  
*Touch-optimiert. Hardware-ready. 100% anpassbar.*

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![ESP32](https://img.shields.io/badge/ESP32-Arduino_Ready-E7352C?style=for-the-badge&logo=espressif&logoColor=white)
![Built with OpenCode](https://img.shields.io/badge/Built_with-OpenCode-111111?style=for-the-badge)

</div>

---

## Was ist DeckFlow?

**DeckFlow** ist ein selbst gehostetes, browserbasiertes Macro-/Control-Deck (inspiriert von Stream Deck, Raycast & Teenage-Engineering-Ästhetik).  
Es läuft lokal auf deinem Windows-PC und kann Aktionen direkt auf dem Host ausführen, Webhooks triggern, Live-Daten anzeigen und als UI-Quelle für ein **ESP32-2432S028R (Cheap Yellow Display)** dienen.

> Dieses Projekt wurde vollständig mit **OpenCode** und kostenlosen AI-Modellen entwickelt/iteriert.

## Highlights

- **Deck + Edit Mode**: Ablenkungsfreies Control-Deck und visueller Editor im selben UI
- **Multi-Step-Makros**: Aktionen nacheinander ausführen (Command → Delay → Hotkey → Webhook)
- **Windows-Steuerung**: Commands, Media Keys, Mic Mute, Lock PC, globale Hotkeys (SendKeys/PowerShell)
- **Live-Widgets**: CPU/RAM, Ping/Online-Status, Wetter (Open-Meteo), Crypto (CoinGecko), JSON-API-Reader
- **Theme Engine**: `Obsidian`, `TE-01`, `Matrix OLED`, `Vapor` (persistiert lokal)
- **Custom Branding**: App-Name, Untertitel, eigenes Logo (Upload/Builtin), Card Styles (`Glass Glow`, `Solid Tactile`, `Minimal Outline`, `Cyber Grid`)
- **Custom Button-Icons**: Lucide Icons, Emoji oder eigenes Bild (PNG/GIF/SVG/Data-URL) inkl. Größe/Deckkraft
- **Drag & Drop**: Buttons im Edit-Modus per Drag-and-Drop umsortieren
- **Command Palette**: `Ctrl+K` / `Cmd+K` für schnelles Suchen & Ausführen
- **ESP32 Hardware-Simulator**: 3D/Flat Preview des 2.8" CYD inkl. **Firmware-Export (.ino)**
- **ESP32-Ready API**: Kompaktes Layout-JSON + Execute-Endpoint für Arduino/TFT_eSPI

## Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS v4
- **Icons:** Lucide React
- **Backend (lokal):** Next.js Route Handlers (`/api/*`)
- **Storage:** lokale `deck-config.json` (wird beim ersten Start automatisch erstellt)
- **Hardware Target:** ESP32-2432S028R (2.8" CYD, 320x240)

## Schnellstart (lokal)

```bash
npm install
npm run dev
```

Öffne danach:

- Lokal: `http://localhost:3000`
- Im WLAN (Handy/Tablet): `http://<deine-pc-ip>:3000`

### Dev-Server im lokalen Netzwerk (für Handy/Tablet)

```bash
npm run dev -- -H 0.0.0.0
```

> Tipp: Wenn das Handy nicht verbinden kann, ggf. Windows-Firewall für Port `3000` freigeben.

### Windows Silent-Start (Hintergrund / Autostart)

Im Ordner `scripts/` liegen fertige Start-Skripte:

- `scripts/start-deckflow.bat` – startet DeckFlow sichtbar (gut zum Debuggen)
- `scripts/start-deckflow-hidden.vbs` – startet DeckFlow **unsichtbar im Hintergrund**

**Doppelklick:** einfach `start-deckflow-hidden.vbs` ausführen.

**Windows Autostart (optional):**
1. `Win + R` drücken
2. `shell:startup` eingeben
3. Verknüpfung zu `scripts/start-deckflow-hidden.vbs` in den Autostart-Ordner legen

So läuft DeckFlow nach dem Login im Hintergrund und dein ESP32 kann jederzeit auf die lokale API zugreifen.

## Bedienung (kurz)

- **DECK**: Buttons ausführen / Widgets refreshen
- **EDIT**: Slot anklicken → Drawer bearbeiten (Label, Icon/Emoji/Bild, Farbe, Größe, Aktion)
- **Drag & Drop**: Im Edit-Modus Buttons auf andere Slots ziehen (tauschen)
- **Ctrl+K**: Command Palette öffnen
- **Branding / Design** (Edit-Modus): App-Name, Untertitel, Logo, Card-Style anpassen
- **Export / Import Config**: Deck als JSON sichern/laden

## Action-Typen

- `command` – lokaler Windows-Befehl/Programmstart (`child_process`)
- `webhook` – HTTP GET/POST Request
- `media` – Windows Media/System Controls (Play/Pause, Next/Prev, Volume, Mic Mute, Lock PC)
- `hotkey` – Tastenkombinationen via PowerShell/SendKeys
- `macro` – mehrere Steps mit Delay
- `widget` – Live-Daten (Ping, Wetter, Crypto, JSON-API, System-Stats)
- `stats` – CPU/RAM Live-Monitor

## API Endpoints

### `GET /api/config` / `POST /api/config`
Lädt/speichert die komplette Deck-Konfiguration (`deck-config.json`).

### `POST /api/execute`
Führt Aktionen aus (Command/Webhook/Media/Hotkey/Macro).

```json
{ "action": { "type": "command", "command": "calc" } }
```

```json
{ "action": { "type": "hotkey", "hotkeyKeys": "^+m" } }
```

ESP32/Client-Shortcut per Button-ID:

```json
{ "buttonId": "<id-aus-layout>" }
```

### `GET /api/stats`
Liefert CPU/RAM/Host-Infos.

### `POST /api/widget`
Liefert Live-Widget-Daten (Ping/Wetter/Crypto/JSON).

### `GET /api/esp32/layout`
Kompaktes **3x2** Layout für den ESP32 (Labels, Farben, Icon, Action/Widget-Metadaten, IDs).

## Arduino / ESP32 Integration (ESP32-2432S028R / CYD)

1. Starte DeckFlow lokal im WLAN (`npm run dev -- -H 0.0.0.0`)
2. Öffne im Deck den **HARDWARE**-Simulator
3. Klicke **Export ESP32 Firmware (.ino)**
4. Trage in der `.ino` deine WLAN-Daten und die PC-IP ein
5. Flashen mit Arduino IDE / PlatformIO (TFT_eSPI + ArduinoJson erforderlich)

Der ESP32 lädt das Layout von `/api/esp32/layout` und sendet Button-Touches an `/api/execute`.

## Sicherheitshinweis

DeckFlow kann **lokale Windows-Befehle** ausführen (bewusst, für lokalen Einsatz).  
Nutze das Projekt nur in vertrauenswürdigen Netzwerken und prüfe Actions/Commands, bevor du sie übernimmst.

## Projektstruktur (Auszug)

```text
src/
  app/
    api/
      config/route.ts
      execute/route.ts
      stats/route.ts
      widget/route.ts
      esp32/layout/route.ts
  components/
    DeckApp.tsx
    ButtonEditor.tsx
    CommandPalette.tsx
    HardwarePreview.tsx
  lib/
    config.ts
    types.ts
    themes.ts
    sound.ts
```

## Credits

- Built by **SilasNetwin**
- Entwickelt mit **OpenCode** + kostenlosen AI-Modellen
- Inspiriert von Teenage Engineering, Raycast und modernen Maker-Setups
