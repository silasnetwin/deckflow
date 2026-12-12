"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { ACCENT_PRESETS, MEDIA_KEY_LABELS, WIDGET_TYPE_LABELS, type DeckAction, type DeckButton, type IconKind, type MacroStep, type MediaKey, type WidgetType } from "@/lib/types";
import { ICON_NAMES, getIcon } from "@/lib/icons";

function classNames(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

const FIELD_LABEL = "mb-1.5 block text-[10px] font-mono tracking-[0.16em] text-[#7A7A7A] uppercase";
const INPUT =
  "w-full rounded-xl border border-white/[0.08] bg-black/30 px-3 py-2.5 text-sm text-white placeholder:text-[#444] outline-none transition focus:border-[#00D4FF]/50 focus:ring-2 focus:ring-[#00D4FF]/10";

export function ButtonEditor({
  button,
  onChange,
  onDelete,
  showQuickPresets = false,
}: {
  button: DeckButton;
  onChange: (next: DeckButton) => void;
  onDelete: () => void;
  showQuickPresets?: boolean;
}) {
  const [iconQuery, setIconQuery] = useState("");

  const filteredIcons = useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    if (!q) return ICON_NAMES;
    return ICON_NAMES.filter((n) => n.toLowerCase().includes(q));
  }, [iconQuery]);

  const setAction = (patch: Partial<DeckAction>) => {
    onChange({ ...button, action: { ...button.action, ...patch } });
  };

  const PreviewIcon = getIcon(button.icon);

  const quickPresets: Array<{ label: string; hint: string; patch: Partial<DeckButton> }> = [
    { label: "Play / Pause", hint: "Media key", patch: { label: "Play / Pause", icon: "Play", color: "#3B82F6", action: { type: "media", mediaKey: "play_pause" } } },
    { label: "Mute Mic", hint: "System", patch: { label: "Mute Mic", icon: "MicOff", color: "#FF3D5A", action: { type: "media", mediaKey: "mic_mute" } } },
    { label: "System Monitor", hint: "Widget", patch: { label: "System", sublabel: "CPU / RAM", icon: "Cpu", color: "#00D4FF", action: { type: "stats" } } },
    { label: "Website Ping", hint: "Widget", patch: { label: "Ping", sublabel: "silasnet.win", icon: "Wifi", color: "#A3FF12", action: { type: "widget", widgetType: "ping", pingUrl: "https://silasnet.win" } } },
    { label: "Open Terminal", hint: "Command", patch: { label: "Terminal", icon: "Terminal", color: "#8B5CF6", action: { type: "command", command: "start cmd" } } },
    { label: "Work Mode Macro", hint: "Macro", patch: { label: "Work Mode", sublabel: "Multi-step", icon: "Workflow", color: "#F5C542", action: { type: "macro", steps: [
      { id: "m1", label: "Open VS Code", delayMs: 0, action: { type: "command", command: "code" } },
      { id: "m2", label: "Open Browser", delayMs: 500, action: { type: "command", command: "start https://github.com" } },
      { id: "m3", label: "Play", delayMs: 400, action: { type: "media", mediaKey: "play_pause" } },
    ] } } },
  ];

  return (
    <div className="space-y-5">
      {showQuickPresets && (
        <div className="rounded-xl border p-3" style={{ borderColor: "var(--df-border, rgba(255,255,255,0.08))", background: "color-mix(in srgb, var(--df-surface, #141414) 70%, transparent)" }}>
          <div className="mb-2 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono tracking-[0.16em] uppercase" style={{ color: "var(--df-muted, #7A7A7A)" }}>Quick Presets</div>
              <div className="mt-0.5 text-[11px]" style={{ color: "var(--df-muted-2, #666)" }}>Fill this slot in one click.</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {quickPresets.map((p) => (
              <button
                key={p.label}
                onClick={() => onChange({ ...button, ...p.patch, action: { ...p.patch.action! } as DeckAction })}
                className="rounded-lg border px-3 py-2 text-left transition active:scale-[0.98]"
                style={{ borderColor: "var(--df-border, rgba(255,255,255,0.08))", background: "color-mix(in srgb, var(--df-bg-2, #111) 70%, transparent)" }}
              >
                <div className="text-[11px] font-medium" style={{ color: "var(--df-text, #eee)" }}>{p.label}</div>
                <div className="mt-0.5 text-[9px] font-mono uppercase tracking-wider" style={{ color: "var(--df-muted-2, #666)" }}>{p.hint}</div>
              </button>
            ))}
          </div>
        </div>
      )}
      {/* Preview */}
      <div className="rounded-xl border border-white/[0.07] bg-black/20 p-4">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black/30"
            style={{ color: button.color, boxShadow: `0 0 20px ${button.color}20` }}
          >
            {button.iconKind === "emoji" && button.emoji ? (
              <span className="text-xl">{button.emoji}</span>
            ) : button.iconKind === "image" && button.imageUrl ? (
              <img src={button.imageUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <PreviewIcon className="h-5 w-5" />
            )}
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-white">{button.label || "Untitled"}</div>
            <div className="truncate text-[11px] font-mono text-[#777]">{button.sublabel || button.action.type}</div>
          </div>
          <div className="ml-auto rounded-md border border-white/[0.06] px-2 py-1 text-[9px] font-mono tracking-widest text-[#666] uppercase">
            {button.size}
          </div>
        </div>
      </div>

      {/* Label */}
      <div>
        <label className={FIELD_LABEL}>Label</label>
        <input
          className={INPUT}
          value={button.label}
          onChange={(e) => onChange({ ...button, label: e.target.value })}
          placeholder="Button name"
          maxLength={32}
        />
      </div>

      {/* Sublabel */}
      <div>
        <label className={FIELD_LABEL}>Sublabel</label>
        <input
          className={INPUT}
          value={button.sublabel ?? ""}
          onChange={(e) => onChange({ ...button, sublabel: e.target.value })}
          placeholder="Optional description"
          maxLength={40}
        />
      </div>

      {/* Size */}
      <div>
        <label className={FIELD_LABEL}>Size</label>
        <div className="grid grid-cols-2 gap-2">
          {(["1x1", "2x1"] as const).map((size) => (
            <button
              key={size}
              onClick={() => onChange({ ...button, size })}
              className={classNames(
                "rounded-xl border px-3 py-2.5 text-xs font-semibold tracking-wider transition active:scale-[0.98]",
                button.size === size
                  ? "border-[#00D4FF]/40 bg-[#00D4FF]/10 text-[#7EEBFF]"
                  : "border-white/[0.07] bg-black/20 text-[#777] hover:text-white hover:bg-white/[0.04]",
              )}
            >
              {size === "1x1" ? "1 × 1" : "2 × 1 Wide"}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div>
        <label className={FIELD_LABEL}>Accent Color</label>
        <div className="flex flex-wrap gap-2">
          {ACCENT_PRESETS.map((color) => (
            <button
              key={color}
              onClick={() => onChange({ ...button, color })}
              className={classNames(
                "h-8 w-8 rounded-lg border-2 transition active:scale-[0.95]",
                button.color === color ? "border-white scale-110" : "border-transparent hover:border-white/30",
              )}
              style={{ backgroundColor: color, boxShadow: button.color === color ? `0 0 16px ${color}55` : undefined }}
              title={color}
            />
          ))}
          <label className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-dashed border-white/20 text-[10px] text-[#777] hover:border-white/40 hover:text-white">
            +
            <input
              type="color"
              className="sr-only"
              value={button.color}
              onChange={(e) => onChange({ ...button, color: e.target.value })}
            />
          </label>
        </div>
      </div>

      {/* Icon */}
      <div>
        <label className={FIELD_LABEL}>Icon / Bild</label>
        <div className="mb-2 grid grid-cols-3 gap-2">
          {(["lucide", "emoji", "image"] as IconKind[]).map((kind) => (
            <button key={kind} onClick={() => onChange({ ...button, iconKind: kind })} className={classNames("rounded-lg border px-2 py-2 text-[10px] font-semibold uppercase tracking-wider", (button.iconKind ?? "lucide") === kind ? "border-[#00D4FF]/40 bg-[#00D4FF]/10 text-[#9BEFFF]" : "border-white/[0.07] bg-black/20 text-[#777]")}>
              {kind}
            </button>
          ))}
        </div>

        {(button.iconKind ?? "lucide") === "emoji" && (
          <div className="space-y-2 rounded-xl border border-white/[0.06] bg-black/20 p-3">
            <input className={INPUT} value={button.emoji ?? ""} onChange={(e) => onChange({ ...button, emoji: e.target.value, iconKind: "emoji" })} placeholder="Emoji, z. B. 🚀" maxLength={8} />
            <div className="flex gap-2">
              {["🚀","🎮","🎵","💡","🖥️","⚡","📡","🔥"].map((em) => (
                <button key={em} onClick={() => onChange({ ...button, emoji: em, iconKind: "emoji" })} className="rounded-md border border-white/[0.08] bg-black/20 px-2 py-1 text-base">{em}</button>
              ))}
            </div>
          </div>
        )}

        {(button.iconKind ?? "lucide") === "image" && (
          <div className="space-y-3 rounded-xl border border-white/[0.06] bg-black/20 p-3">
            <label className="cursor-pointer inline-flex rounded-lg border border-white/[0.1] px-3 py-2 text-xs text-[#aaa] hover:text-white">
              Bild hochladen (PNG/GIF/SVG)
              <input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif" className="hidden" onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const reader = new FileReader();
                reader.onload = () => onChange({ ...button, iconKind: "image", imageUrl: String(reader.result) });
                reader.readAsDataURL(f);
              }} />
            </label>
            {button.imageUrl && <img src={button.imageUrl} alt="Button icon" className="h-14 w-14 rounded-xl border border-white/10 object-cover" style={{ opacity: button.imageOpacity ?? 1 }} />}
            <div>
              <label className={FIELD_LABEL}>Bildgröße ({Math.round((button.imageScale ?? 1) * 100)}%)</label>
              <input type="range" min={0.5} max={1.5} step={0.05} value={button.imageScale ?? 1} onChange={(e) => onChange({ ...button, imageScale: Number(e.target.value) })} className="w-full" />
            </div>
            <div>
              <label className={FIELD_LABEL}>Deckkraft ({Math.round((button.imageOpacity ?? 1) * 100)}%)</label>
              <input type="range" min={0.2} max={1} step={0.05} value={button.imageOpacity ?? 1} onChange={(e) => onChange({ ...button, imageOpacity: Number(e.target.value) })} className="w-full" />
            </div>
          </div>
        )}

        {(button.iconKind ?? "lucide") === "lucide" && (
          <>
        <label className={FIELD_LABEL}>Lucide Icon</label>
        <div className="relative mb-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#555]" />
          <input
            className={classNames(INPUT, "pl-9")}
            value={iconQuery}
            onChange={(e) => setIconQuery(e.target.value)}
            placeholder="Search icons..."
          />
        </div>
        <div className="grid max-h-44 grid-cols-8 gap-1 overflow-y-auto rounded-xl border border-white/[0.06] bg-black/20 p-2">
          {filteredIcons.map((name) => {
            const Icon = getIcon(name);
            const active = button.icon === name;
            return (
              <button
                key={name}
                onClick={() => onChange({ ...button, icon: name })}
                title={name}
                className={classNames(
                  "flex h-9 w-full items-center justify-center rounded-lg transition active:scale-[0.95]",
                  active
                    ? "bg-[#00D4FF]/15 text-[#00D4FF] ring-1 ring-[#00D4FF]/40"
                    : "text-[#777] hover:bg-white/[0.06] hover:text-white",
                )}
              >
                <Icon className="h-4 w-4" />
              </button>
            );
          })}
          {filteredIcons.length === 0 && (
            <div className="col-span-8 py-4 text-center text-[11px] text-[#555]">No icons found</div>
          )}
        </div>
          </>
        )}
      </div>

      {/* Action */}
      <div className="border-t border-white/[0.06] pt-5">
        <label className={FIELD_LABEL}>Action Type</label>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { value: "none", label: "None" },
              { value: "webhook", label: "Webhook" },
              { value: "command", label: "Command" },
              { value: "media", label: "Media" },
              { value: "hotkey", label: "Hotkey" },
              { value: "macro", label: "Macro" },
              { value: "widget", label: "Widget" },
              { value: "stats", label: "System Stats" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                if (opt.value === "media") {
                  setAction({ type: opt.value, mediaKey: button.action.mediaKey ?? "play_pause" });
                } else if (opt.value === "widget") {
                  setAction({
                    type: opt.value,
                    widgetType: button.action.widgetType ?? "ping",
                    pingUrl: button.action.pingUrl ?? "https://silasnet.win",
                    weatherCity: button.action.weatherCity ?? "Berlin",
                    cryptoId: button.action.cryptoId ?? "bitcoin",
                    cryptoVs: button.action.cryptoVs ?? "eur",
                    jsonUrl: button.action.jsonUrl ?? "https://api.github.com/repos/vercel/next.js",
                    jsonPath: button.action.jsonPath ?? "stargazers_count",
                    jsonLabel: button.action.jsonLabel ?? "Stars",
                  });
                } else if (opt.value === "hotkey") {
                  setAction({ type: opt.value, hotkeyKeys: button.action.hotkeyKeys ?? "^c" });
                } else if (opt.value === "macro") {
                  setAction({
                    type: opt.value,
                    steps: button.action.steps?.length ? button.action.steps : [
                      { id: Math.random().toString(36).slice(2, 9), label: "Open Notepad", delayMs: 0, action: { type: "command", command: "notepad" } },
                      { id: Math.random().toString(36).slice(2, 9), label: "Wait", delayMs: 400, action: { type: "none" } },
                    ],
                  });
                } else {
                  setAction({ type: opt.value });
                }
              }}
              className={classNames(
                "rounded-xl border px-3 py-2.5 text-xs font-semibold tracking-wide transition active:scale-[0.98]",
                button.action.type === opt.value
                  ? "border-[#FF6A00]/40 bg-[#FF6A00]/10 text-[#FFB27A]"
                  : "border-white/[0.07] bg-black/20 text-[#777] hover:text-white hover:bg-white/[0.04]",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {button.action.type === "webhook" && (
        <div className="space-y-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <div>
            <label className={FIELD_LABEL}>URL</label>
            <input
              className={INPUT}
              value={button.action.url ?? ""}
              onChange={(e) => setAction({ url: e.target.value })}
              placeholder="https://example.com/webhook"
            />
          </div>
          <div>
            <label className={FIELD_LABEL}>Method</label>
            <div className="grid grid-cols-2 gap-2">
              {(["GET", "POST"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setAction({ method: m })}
                  className={classNames(
                    "rounded-lg border px-3 py-2 text-xs font-mono font-semibold transition active:scale-[0.98]",
                    (button.action.method ?? "GET") === m
                      ? "border-white/20 bg-white/10 text-white"
                      : "border-white/[0.07] bg-black/20 text-[#777] hover:text-white",
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          {(button.action.method ?? "GET") === "POST" && (
            <div>
              <label className={FIELD_LABEL}>JSON Body (optional)</label>
              <textarea
                className={classNames(INPUT, "min-h-[96px] font-mono text-xs leading-relaxed")}
                value={button.action.body ?? ""}
                onChange={(e) => setAction({ body: e.target.value })}
                placeholder='{"event":"deck_button"}'
                spellCheck={false}
              />
            </div>
          )}
          <p className="text-[10px] leading-relaxed text-[#5E5E5E]">
            Wird über <span className="font-mono text-[#888]">/api/execute</span> serverseitig ausgeführt (kein CORS-Problem).
          </p>
        </div>
      )}

      {button.action.type === "command" && (
        <div className="space-y-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <div>
            <label className={FIELD_LABEL}>Command (Windows)</label>
            <input
              className={classNames(INPUT, "font-mono text-xs")}
              value={button.action.command ?? ""}
              onChange={(e) => setAction({ command: e.target.value })}
              placeholder="start https://google.com"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: "Calculator", cmd: "calc" },
              { label: "Notepad", cmd: "notepad" },
              { label: "Terminal", cmd: "start cmd" },
              { label: "Explorer", cmd: "explorer" },
              { label: "Lock PC", cmd: "rundll32.exe user32.dll,LockWorkStation" },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => setAction({ command: preset.cmd })}
                className="rounded-md border border-white/[0.07] bg-black/20 px-2 py-1 text-[10px] font-mono text-[#888] transition hover:border-white/20 hover:text-white"
              >
                {preset.label}
              </button>
            ))}
          </div>
          <p className="text-[10px] leading-relaxed text-[#5E5E5E]">
            Läuft lokal auf dem Host-PC über Node.js <span className="font-mono text-[#888]">child_process</span>. Nur für vertrauenswürdige lokale Nutzung.
          </p>
        </div>
      )}

      {button.action.type === "media" && (
        <div className="space-y-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <div>
            <label className={FIELD_LABEL}>Media / System Action</label>
            <select
              className={classNames(INPUT, "font-mono text-xs")}
              value={button.action.mediaKey ?? "play_pause"}
              onChange={(e) => setAction({ mediaKey: e.target.value as MediaKey })}
            >
              {(Object.keys(MEDIA_KEY_LABELS) as MediaKey[]).map((key) => (
                <option key={key} value={key} className="bg-[#111] text-white">
                  {MEDIA_KEY_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
          <p className="text-[10px] leading-relaxed text-[#5E5E5E]">
            Wird nativ auf Windows ausgelöst (PowerShell/Win32, ohne externe npm-Pakete) – ideal für Media-Keys, Lautstärke und Mic-Mute.
          </p>
        </div>
      )}

      {button.action.type === "hotkey" && (
        <HotkeyEditor
          value={button.action.hotkeyKeys ?? ""}
          onChange={(hotkeyKeys) => setAction({ hotkeyKeys })}
        />
      )}

      {button.action.type === "macro" && (
        <MacroEditor
          steps={button.action.steps ?? []}
          onChange={(steps) => setAction({ steps })}
        />
      )}

      {button.action.type === "widget" && (
        <div className="space-y-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <div>
            <label className={FIELD_LABEL}>Widget-Typ</label>
            <select
              className={classNames(INPUT, "font-mono text-xs")}
              value={button.action.widgetType ?? "ping"}
              onChange={(e) => setAction({ widgetType: e.target.value as WidgetType })}
            >
              {(Object.keys(WIDGET_TYPE_LABELS) as WidgetType[]).map((key) => (
                <option key={key} value={key} className="bg-[#111] text-white">
                  {WIDGET_TYPE_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          {(button.action.widgetType ?? "ping") === "ping" && (
            <div>
              <label className={FIELD_LABEL}>Ziel-URL (Ping)</label>
              <input
                className={classNames(INPUT, "font-mono text-xs")}
                value={button.action.pingUrl ?? ""}
                onChange={(e) => setAction({ pingUrl: e.target.value })}
                placeholder="https://silasnet.win"
              />
              <p className="mt-2 text-[10px] leading-relaxed text-[#5E5E5E]">
                Prüft alle 10s per HTTP und zeigt Online/Offline + Latenz auf dem Button.
              </p>
            </div>
          )}

          {button.action.widgetType === "weather" && (
            <div>
              <label className={FIELD_LABEL}>Stadt</label>
              <input
                className={INPUT}
                value={button.action.weatherCity ?? ""}
                onChange={(e) => setAction({ weatherCity: e.target.value })}
                placeholder="Berlin"
              />
              <p className="mt-2 text-[10px] leading-relaxed text-[#5E5E5E]">
                Kostenlos über Open-Meteo (kein API-Key). Zeigt Temperatur + Wetterzustand.
              </p>
            </div>
          )}

          {button.action.widgetType === "crypto" && (
            <div className="space-y-3">
              <div>
                <label className={FIELD_LABEL}>Coin-ID (CoinGecko)</label>
                <input
                  className={classNames(INPUT, "font-mono text-xs")}
                  value={button.action.cryptoId ?? ""}
                  onChange={(e) => setAction({ cryptoId: e.target.value })}
                  placeholder="bitcoin"
                />
              </div>
              <div>
                <label className={FIELD_LABEL}>Währung</label>
                <input
                  className={classNames(INPUT, "font-mono text-xs")}
                  value={button.action.cryptoVs ?? "eur"}
                  onChange={(e) => setAction({ cryptoVs: e.target.value })}
                  placeholder="eur"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["bitcoin", "ethereum", "solana"].map((id) => (
                  <button
                    key={id}
                    onClick={() => setAction({ cryptoId: id })}
                    className="rounded-md border border-white/[0.07] bg-black/20 px-2 py-1 text-[10px] font-mono text-[#888] transition hover:border-white/20 hover:text-white"
                  >
                    {id}
                  </button>
                ))}
              </div>
              <p className="text-[10px] leading-relaxed text-[#5E5E5E]">
                Holt Preis + 24h-Änderung über CoinGecko (kostenlos).
              </p>
            </div>
          )}

          {button.action.widgetType === "json_value" && (
            <div className="space-y-3">
              <div>
                <label className={FIELD_LABEL}>JSON URL</label>
                <input
                  className={classNames(INPUT, "font-mono text-xs")}
                  value={button.action.jsonUrl ?? ""}
                  onChange={(e) => setAction({ jsonUrl: e.target.value })}
                  placeholder="https://api.example.com/status"
                />
              </div>
              <div>
                <label className={FIELD_LABEL}>Wert-Pfad (optional)</label>
                <input
                  className={classNames(INPUT, "font-mono text-xs")}
                  value={button.action.jsonPath ?? ""}
                  onChange={(e) => setAction({ jsonPath: e.target.value })}
                  placeholder="data.price"
                />
              </div>
              <div>
                <label className={FIELD_LABEL}>Label (optional)</label>
                <input
                  className={INPUT}
                  value={button.action.jsonLabel ?? ""}
                  onChange={(e) => setAction({ jsonLabel: e.target.value })}
                  placeholder="Status"
                />
              </div>
              <p className="text-[10px] leading-relaxed text-[#5E5E5E]">
                Ruft eine URL ab und zeigt einen Wert aus dem JSON an (Punkt-Pfad, z. B. <span className="font-mono text-[#888]">data.price</span>).
              </p>
            </div>
          )}
        </div>
      )}

      {button.action.type === "stats" && (
        <div className="rounded-xl border border-[#00D4FF]/10 bg-[#00D4FF]/[0.04] p-4 text-[11px] leading-relaxed text-[#8FBCC7]">
          <p className="font-medium text-[#BFEAF3]">Live System Monitor</p>
          <p className="mt-1.5 text-[#7FAAB5]">
            Dieser Button zeigt live CPU- und RAM-Auslastung an und pollt <span className="font-mono">/api/stats</span> alle 3 Sekunden.
          </p>
        </div>
      )}

      {button.action.type === "none" && (
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-[11px] leading-relaxed text-[#666]">
          Keine Aktion zugewiesen. Der Button ist nur ein Label/Platzhalter.
        </div>
      )}

      <div className="border-t border-white/[0.06] pt-4">
        <button
          onClick={onDelete}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-2.5 text-xs font-semibold tracking-wide text-red-300 transition hover:bg-red-500/10 hover:border-red-500/30 active:scale-[0.98]"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear Slot
        </button>
      </div>
    </div>
  );
}


function HotkeyEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [ctrl, setCtrl] = useState(value.includes("^"));
  const [shift, setShift] = useState(value.includes("+"));
  const [alt, setAlt] = useState(value.includes("%"));
  const [key, setKey] = useState(() => {
    const m = value.match(/\{([^}]+)\}|([a-z0-9])$/i);
    return m ? (m[1] ?? m[2] ?? "M") : "M";
  });

  const apply = (next: { ctrl?: boolean; shift?: boolean; alt?: boolean; key?: string }) => {
    const c = next.ctrl ?? ctrl;
    const s = next.shift ?? shift;
    const a = next.alt ?? alt;
    const k = next.key ?? key;
    setCtrl(c); setShift(s); setAlt(a); setKey(k);
    const prefix = `${c ? "^" : ""}${s ? "+" : ""}${a ? "%" : ""}`;
    const needsBraces = k.length > 1;
    onChange(`${prefix}${needsBraces ? `{${k}}` : k.toLowerCase()}`);
  };

  const keys = ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z","0","1","2","3","4","5","6","7","8","9","F1","F2","F3","F4","F5","F6","F7","F8","F9","F10","F11","F12","F13","F14","F15","F16","F17","F18","F19","F20","F21","F22","F23","F24","TAB","ENTER","ESC","SPACE","LEFT","RIGHT","UP","DOWN","DELETE","BACKSPACE"];

  return (
    <div className="space-y-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
      <div>
        <label className={FIELD_LABEL}>Shortcut Builder</label>
        <div className="flex flex-wrap gap-2">
          {[
            { label: "Ctrl", active: ctrl, toggle: () => apply({ ctrl: !ctrl }) },
            { label: "Shift", active: shift, toggle: () => apply({ shift: !shift }) },
            { label: "Alt", active: alt, toggle: () => apply({ alt: !alt }) },
          ].map((m) => (
            <button key={m.label} type="button" onClick={m.toggle} className={classNames("rounded-lg border px-3 py-2 text-xs font-semibold transition", m.active ? "border-[#00D4FF]/40 bg-[#00D4FF]/10 text-[#9BEFFF]" : "border-white/[0.07] bg-black/20 text-[#777] hover:text-white")}>
              {m.label}
            </button>
          ))}
          <select className={classNames(INPUT, "max-w-[160px] font-mono text-xs")} value={key} onChange={(e) => apply({ key: e.target.value })}>
            {keys.map((k) => <option key={k} value={k} className="bg-[#111]">{k}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className={FIELD_LABEL}>SendKeys String</label>
        <input className={classNames(INPUT, "font-mono text-xs")} value={value} onChange={(e) => onChange(e.target.value)} placeholder="^+m" />
      </div>
      <p className="text-[10px] leading-relaxed text-[#5E5E5E]">
        Windows Hotkey via PowerShell <span className="font-mono text-[#888]">SendKeys</span>. Beispiele: <span className="font-mono text-[#888]">^c</span>, <span className="font-mono text-[#888]">^v</span>, <span className="font-mono text-[#888]">%{"{F4}"}</span>, <span className="font-mono text-[#888]">^{"{F13}"}</span>.
      </p>
    </div>
  );
}

function MacroEditor({ steps, onChange }: { steps: MacroStep[]; onChange: (steps: MacroStep[]) => void }) {
  const updateStep = (id: string, patch: Partial<MacroStep>) => {
    onChange(steps.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };
  const updateStepAction = (id: string, patch: Partial<DeckAction>) => {
    onChange(steps.map((s) => (s.id === id ? { ...s, action: { ...s.action, ...patch } } : s)));
  };
  const addStep = () => {
    onChange([...steps, { id: Math.random().toString(36).slice(2, 9), label: "New step", delayMs: 0, action: { type: "command", command: "" } }]);
  };
  const removeStep = (id: string) => onChange(steps.filter((s) => s.id !== id));

  return (
    <div className="space-y-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
      <div className="flex items-center justify-between">
        <label className={FIELD_LABEL}>Macro Steps</label>
        <button type="button" onClick={addStep} className="flex items-center gap-1 rounded-lg border border-white/[0.08] px-2 py-1 text-[10px] text-[#aaa] hover:text-white">
          <Plus className="h-3 w-3" /> Step
        </button>
      </div>

      <div className="space-y-3">
        {steps.map((step, idx) => (
          <div key={step.id} className="rounded-xl border border-white/[0.06] bg-black/20 p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="text-[10px] font-mono tracking-widest text-[#777]">STEP {idx + 1}</div>
              <button type="button" onClick={() => removeStep(step.id)} className="text-[10px] text-[#888] hover:text-red-300">Entfernen</button>
            </div>
            <div className="grid gap-2">
              <input className={classNames(INPUT, "text-xs")} value={step.label ?? ""} onChange={(e) => updateStep(step.id, { label: e.target.value })} placeholder="Step label" />
              <div className="grid grid-cols-2 gap-2">
                <select className={classNames(INPUT, "font-mono text-xs")} value={step.action.type} onChange={(e) => updateStepAction(step.id, { type: e.target.value as DeckAction["type"] })}>
                  {["command", "hotkey", "media", "webhook", "none"].map((t) => <option key={t} value={t} className="bg-[#111]">{t}</option>)}
                </select>
                <input className={classNames(INPUT, "font-mono text-xs")} type="number" min={0} max={10000} value={step.delayMs ?? 0} onChange={(e) => updateStep(step.id, { delayMs: Number(e.target.value || 0) })} placeholder="Delay ms" />
              </div>

              {step.action.type === "command" && (
                <input className={classNames(INPUT, "font-mono text-xs")} value={step.action.command ?? ""} onChange={(e) => updateStepAction(step.id, { command: e.target.value })} placeholder="notepad / start https://..." />
              )}
              {step.action.type === "hotkey" && (
                <input className={classNames(INPUT, "font-mono text-xs")} value={step.action.hotkeyKeys ?? ""} onChange={(e) => updateStepAction(step.id, { hotkeyKeys: e.target.value })} placeholder="^+m" />
              )}
              {step.action.type === "media" && (
                <select className={classNames(INPUT, "font-mono text-xs")} value={step.action.mediaKey ?? "play_pause"} onChange={(e) => updateStepAction(step.id, { mediaKey: e.target.value as MediaKey })}>
                  {(Object.keys(MEDIA_KEY_LABELS) as MediaKey[]).map((k) => <option key={k} value={k} className="bg-[#111]">{MEDIA_KEY_LABELS[k]}</option>)}
                </select>
              )}
              {step.action.type === "webhook" && (
                <>
                  <input className={classNames(INPUT, "font-mono text-xs")} value={step.action.url ?? ""} onChange={(e) => updateStepAction(step.id, { url: e.target.value })} placeholder="https://..." />
                  <select className={classNames(INPUT, "font-mono text-xs")} value={step.action.method ?? "GET"} onChange={(e) => updateStepAction(step.id, { method: e.target.value as "GET" | "POST" })}>
                    <option value="GET" className="bg-[#111]">GET</option>
                    <option value="POST" className="bg-[#111]">POST</option>
                  </select>
                </>
              )}
            </div>
          </div>
        ))}
        {steps.length === 0 && <div className="text-[11px] text-[#666]">Keine Schritte. Füge einen Step hinzu.</div>}
      </div>

      <p className="text-[10px] leading-relaxed text-[#5E5E5E]">
        Schritte laufen nacheinander. <span className="font-mono text-[#888]">Delay ms</span> wartet vor dem jeweiligen Schritt (z. B. App öffnen → 500ms → Hotkey).
      </p>
    </div>
  );
}

