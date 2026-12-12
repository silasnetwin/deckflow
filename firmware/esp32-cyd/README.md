# DeckFlow ESP32 Firmware (CYD / ESP32-2432S028R)

This folder contains a ready-to-flash Arduino sketch for pairing a **Cheap Yellow Display (ESP32-2432S028R, 2.8" 320x240 touchscreen)** with your local DeckFlow server.

## What it does

- Shows a DeckFlow boot screen on power-up
- Connects to WiFi
- Fetches the active 3x2 layout from `GET /api/esp32/layout`
- Renders up to 6 buttons (labels + colors)
- Sends button presses to `POST /api/execute` (`{"buttonId":"..."}`)
- Auto-refreshes every 15 seconds (and manual `SYNC` tap)

## Hardware

- **Board:** ESP32-2432S028R ("Cheap Yellow Display", CYD)
- **Display:** 2.8" ILI9341 TFT (320x240)
- **Touch:** XPT2046 resistive touch

## Arduino IDE libraries

Install these via Arduino Library Manager:

- **TFT_eSPI** (Bodmer)
- **XPT2046_Touchscreen** (Paul Stoffregen)
- **ArduinoJson** (Benoit Blanchon, v7)

Also install ESP32 board support in Arduino IDE (Espressif ESP32).

## TFT_eSPI configuration (important)

`TFT_eSPI` must be configured for the ESP32-2432S028R (CYD).  
Use a known CYD `User_Setup` for ILI9341 / ESP32-2432S028R (pins + display driver). In many setups this means selecting the correct setup in `TFT_eSPI/User_Setup_Select.h`.

## Configure & flash

1. Open `deckflow_esp32.ino` in Arduino IDE
2. Edit the config constants at the top:
   - `WIFI_SSID`
   - `WIFI_PASSWORD`
   - `DECKFLOW_HOST` (example: `http://192.168.178.42:3000`)
3. Select your ESP32 board/port
4. Flash via USB-C

## Network notes

- Your PC and the ESP32 must be on the same local network.
- Start DeckFlow so it listens on LAN:
  ```bash
  npm run dev -- -H 0.0.0.0
  ```
- Make sure Windows Firewall allows inbound access to port `3000` (private network).

## Touch calibration

If touches are offset, adjust these constants in the sketch:

- `TOUCH_MIN_X`, `TOUCH_MAX_X`
- `TOUCH_MIN_Y`, `TOUCH_MAX_Y`

## API used by the firmware

- `GET /api/esp32/layout` (compact active 3x2 layout)
- `POST /api/execute` with `{ "buttonId": "<id>" }`
