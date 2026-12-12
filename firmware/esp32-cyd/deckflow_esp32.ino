/*
  DeckFlow ESP32 Firmware (ESP32-2432S028R / "Cheap Yellow Display" / CYD)
  -----------------------------------------------------------------------
  Pairs a 2.8" ESP32 touchscreen with a DeckFlow PC server on your local network.

  What it does:
  - Boots with a DeckFlow splash screen and WiFi status
  - Fetches the active 3x2 layout from: GET  {DECKFLOW_HOST}/api/esp32/layout
  - Draws up to 6 buttons (label + accent color) on the 320x240 TFT
  - Detects touch presses and sends:   POST {DECKFLOW_HOST}/api/execute  { "buttonId": "<id>" }
  - Refreshes layout every 15 seconds (and on top-right refresh tap)

  Board: ESP32-2432S028R (Cheap Yellow Display, 2.8" 320x240 ILI9341 + XPT2046 touch)

  Arduino IDE libraries (Library Manager):
  - TFT_eSPI            by Bodmer
  - XPT2046_Touchscreen by Paul Stoffregen
  - ArduinoJson         by Benoit Blanchon (v7)

  TFT_eSPI setup (important):
  - Install TFT_eSPI, then configure it for the CYD.
  - Easiest: use a known ESP32-2432S028R User_Setup (ILI9341, pins for CYD).
  - In TFT_eSPI/User_Setup_Select.h select the CYD setup, or edit User_Setup.h.
  - This sketch assumes a working CYD TFT_eSPI configuration.

  Created for DeckFlow by SilasNetwin
  https://github.com/silasnetwin/deckflow
*/

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <SPI.h>
#include <TFT_eSPI.h>
#include <XPT2046_Touchscreen.h>

// ======================================================
// CONFIG (EDIT THESE)
// ======================================================
#define WIFI_SSID     "YOUR_WIFI_NAME"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// Your PC's local IP + DeckFlow port (run DeckFlow with: npm run dev -- -H 0.0.0.0)
#define DECKFLOW_HOST "http://192.168.178.42:3000"

// ======================================================
// CYD TOUCH PINS (ESP32-2432S028R)
// ======================================================
#define XPT2046_IRQ  36
#define XPT2046_MOSI 32
#define XPT2046_MISO 39
#define XPT2046_CLK  25
#define XPT2046_CS   33

// Touch calibration (raw values). Adjust if touch is offset.
#define TOUCH_MIN_X  200
#define TOUCH_MAX_X  3700
#define TOUCH_MIN_Y  240
#define TOUCH_MAX_Y  3800

// ======================================================
// DISPLAY / LAYOUT
// ======================================================
#define SCREEN_W 320
#define SCREEN_H 240
#define COLS 3
#define ROWS 2
#define GRID_X 10
#define GRID_Y 44
#define GRID_W (SCREEN_W - 20)
#define GRID_H (SCREEN_H - 54)
#define CELL_GAP 8

static const uint16_t COLOR_BG      = TFT_BLACK;
static const uint16_t COLOR_SURFACE = 0x18E3; // dark gray
static const uint16_t COLOR_BORDER  = 0x39E7; // mid gray
static const uint16_t COLOR_TEXT    = TFT_WHITE;
static const uint16_t COLOR_MUTED   = 0x9CD3;
static const uint16_t COLOR_ACCENT  = 0xFD20; // orange-ish default

TFT_eSPI tft = TFT_eSPI();
SPIClass touchSPI = SPIClass(VSPI);
XPT2046_Touchscreen touch(XPT2046_CS, XPT2046_IRQ);

struct DeckButton {
  String id;
  String label;
  String colorHex;
  bool used;
};

DeckButton buttons[6];
String pageName = "DeckFlow";
unsigned long lastFetchMs = 0;
unsigned long lastTouchMs = 0;
bool lastTouched = false;

uint16_t hexTo565(const String& hexIn) {
  String hex = hexIn;
  hex.trim();
  if (hex.startsWith("#")) hex = hex.substring(1);
  if (hex.length() != 6) return COLOR_ACCENT;
  long v = strtol(hex.c_str(), nullptr, 16);
  uint8_t r = (v >> 16) & 0xFF;
  uint8_t g = (v >> 8) & 0xFF;
  uint8_t b = v & 0xFF;
  return tft.color565(r, g, b);
}

void drawBoot(const String& line2) {
  tft.fillScreen(COLOR_BG);
  tft.setTextDatum(MC_DATUM);
  tft.setTextColor(COLOR_TEXT, COLOR_BG);
  tft.drawString("DECKFLOW", SCREEN_W / 2, 92, 4);
  tft.setTextColor(COLOR_MUTED, COLOR_BG);
  tft.drawString("by SILASNETWIN", SCREEN_W / 2, 122, 2);
  tft.setTextColor(0x07E0, COLOR_BG);
  tft.drawString(line2, SCREEN_W / 2, 160, 2);
}

void drawHeader() {
  tft.fillRect(0, 0, SCREEN_W, 36, COLOR_BG);
  tft.setTextDatum(TL_DATUM);
  tft.setTextColor(COLOR_TEXT, COLOR_BG);
  tft.drawString("DECKFLOW", 10, 8, 2);
  tft.setTextColor(COLOR_MUTED, COLOR_BG);
  String p = pageName;
  if (p.length() > 14) p = p.substring(0, 14) + "..";
  tft.drawString(p, 110, 10, 2);

  // Refresh button (top-right)
  tft.drawRoundRect(SCREEN_W - 58, 6, 48, 24, 6, COLOR_BORDER);
  tft.setTextDatum(MC_DATUM);
  tft.setTextColor(COLOR_MUTED, COLOR_BG);
  tft.drawString("SYNC", SCREEN_W - 34, 18, 2);
}

void cellRect(int index, int &x, int &y, int &w, int &h) {
  int col = index % COLS;
  int row = index / COLS;
  int cellW = (GRID_W - (CELL_GAP * (COLS - 1))) / COLS;
  int cellH = (GRID_H - (CELL_GAP * (ROWS - 1))) / ROWS;
  x = GRID_X + col * (cellW + CELL_GAP);
  y = GRID_Y + row * (cellH + CELL_GAP);
  w = cellW;
  h = cellH;
}

void drawButtonCell(int index, bool pressed = false) {
  int x, y, w, h;
  cellRect(index, x, y, w, h);
  DeckButton &b = buttons[index];

  uint16_t accent = b.used ? hexTo565(b.colorHex) : COLOR_BORDER;
  uint16_t fill = b.used ? (pressed ? 0x2945 : COLOR_SURFACE) : 0x0841;
  uint16_t border = b.used ? accent : 0x2104;

  tft.fillRoundRect(x, y, w, h, 10, fill);
  tft.drawRoundRect(x, y, w, h, 10, border);
  tft.drawRoundRect(x + 1, y + 1, w - 2, h - 2, 9, border);

  if (b.used) {
    // Accent bar
    tft.fillRoundRect(x + 10, y + 10, 18, 6, 3, accent);

    // Label (simple wrap/truncate)
    tft.setTextDatum(MC_DATUM);
    tft.setTextColor(COLOR_TEXT, fill);
    String label = b.label;
    if (label.length() == 0) label = "BUTTON";
    if (label.length() > 11) {
      String l1 = label.substring(0, 11);
      String l2 = label.substring(11);
      if (l2.length() > 11) l2 = l2.substring(0, 10) + ".";
      tft.drawString(l1, x + w / 2, y + h / 2 - 8, 2);
      tft.drawString(l2, x + w / 2, y + h / 2 + 10, 2);
    } else {
      tft.drawString(label, x + w / 2, y + h / 2, 2);
    }
  } else {
    tft.setTextDatum(MC_DATUM);
    tft.setTextColor(0x528A, fill);
    tft.drawString("+", x + w / 2, y + h / 2, 4);
  }
}

void drawGrid() {
  tft.fillRect(0, 36, SCREEN_W, SCREEN_H - 36, COLOR_BG);
  for (int i = 0; i < 6; i++) drawButtonCell(i, false);
}

void clearButtons() {
  for (int i = 0; i < 6; i++) {
    buttons[i].id = "";
    buttons[i].label = "";
    buttons[i].colorHex = "#3b82f6";
    buttons[i].used = false;
  }
}

bool fetchLayout() {
  if (WiFi.status() != WL_CONNECTED) return false;

  HTTPClient http;
  String url = String(DECKFLOW_HOST) + "/api/esp32/layout";
  http.begin(url);
  http.setTimeout(5000);
  int code = http.GET();
  if (code != 200) {
    http.end();
    return false;
  }

  String payload = http.getString();
  http.end();

  StaticJsonDocument<4096> doc;
  DeserializationError err = deserializeJson(doc, payload);
  if (err) return false;

  pageName = String((const char*)(doc["pageName"] | "DeckFlow"));
  clearButtons();
  JsonArray layout = doc["layout"].as<JsonArray>();
  int i = 0;
  for (JsonObject b : layout) {
    if (i >= 6) break;
    buttons[i].used = true;
    buttons[i].id = String((const char*)(b["id"] | ""));
    buttons[i].label = String((const char*)(b["label"] | ""));
    buttons[i].colorHex = String((const char*)(b["color"] | "#3b82f6"));
    i++;
  }

  drawHeader();
  drawGrid();
  return true;
}

bool postExecute(const String& buttonId) {
  if (WiFi.status() != WL_CONNECTED || buttonId.length() == 0) return false;

  HTTPClient http;
  String url = String(DECKFLOW_HOST) + "/api/execute";
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(8000);

  StaticJsonDocument<256> body;
  body["buttonId"] = buttonId;
  String out;
  serializeJson(body, out);

  int code = http.POST(out);
  http.end();
  return code >= 200 && code < 300;
}

int touchToIndex(int tx, int ty) {
  // Refresh tap area
  if (tx >= SCREEN_W - 70 && ty >= 0 && ty <= 40) return -2;

  for (int i = 0; i < 6; i++) {
    int x, y, w, h;
    cellRect(i, x, y, w, h);
    if (tx >= x && tx <= (x + w) && ty >= y && ty <= (y + h)) return i;
  }
  return -1;
}

void connectWifi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  drawBoot("CONNECTING WIFI...");
  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < 20000) {
    delay(250);
  }

  if (WiFi.status() == WL_CONNECTED) {
    drawBoot("WIFI CONNECTED");
    delay(500);
    drawBoot("SYNCING LAYOUT...");
  } else {
    drawBoot("WIFI FAILED - CHECK CONFIG");
    delay(1500);
  }
}

void setup() {
  Serial.begin(115200);
  delay(200);

  tft.init();
  tft.setRotation(1); // landscape 320x240
  tft.fillScreen(COLOR_BG);

  touchSPI.begin(XPT2046_CLK, XPT2046_MISO, XPT2046_MOSI, XPT2046_CS);
  touch.begin(touchSPI);
  touch.setRotation(1);

  drawBoot("BOOTING DISPLAY...");
  delay(500);

  connectWifi();
  fetchLayout();
  lastFetchMs = millis();
}

void loop() {
  // Periodic refresh
  if (millis() - lastFetchMs > 15000) {
    fetchLayout();
    lastFetchMs = millis();
  }

  bool touched = touch.touched();
  if (touched && !lastTouched && (millis() - lastTouchMs > 250)) {
    TS_Point p = touch.getPoint();

    // Map raw touch to screen coordinates (landscape rotation 1)
    int tx = map(p.x, TOUCH_MIN_X, TOUCH_MAX_X, 0, SCREEN_W);
    int ty = map(p.y, TOUCH_MIN_Y, TOUCH_MAX_Y, 0, SCREEN_H);
    tx = constrain(tx, 0, SCREEN_W - 1);
    ty = constrain(ty, 0, SCREEN_H - 1);

    int idx = touchToIndex(tx, ty);
    if (idx == -2) {
      drawBoot("SYNCING LAYOUT...");
      fetchLayout();
      lastFetchMs = millis();
    } else if (idx >= 0 && buttons[idx].used) {
      drawButtonCell(idx, true);
      bool ok = postExecute(buttons[idx].id);
      delay(120);
      drawButtonCell(idx, false);

      // Small status flash in header area
      tft.fillRect(0, 36, SCREEN_W, 6, ok ? 0x07E0 : 0xF800);
      delay(80);
      tft.fillRect(0, 36, SCREEN_W, 6, COLOR_BG);
    }

    lastTouchMs = millis();
  }

  lastTouched = touched;
  delay(20);
}
