"use client";

import { useEffect, useState } from "react";
import { Box, Download, Monitor, Power, Wifi } from "lucide-react";
import type { DeckButton } from "@/lib/types";
import { getIcon } from "@/lib/icons";
import { BrandLogo } from "@/components/BrandLogo";

type WidgetResult = {
  ok: boolean;
  label?: string;
  online?: boolean;
  change24h?: number | null;
  changeLabel?: string;
  error?: string;
};

type Stats = { cpu: number; ram: { used: number; total: number; percent: number } };

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function HardwarePreview({
  pageName,
  buttons,
  widgetData,
  stats,
  pressedId,
  onPress,
  onExportFirmware,
}: {
  pageName: string;
  buttons: (DeckButton | null)[];
  widgetData: Record<string, WidgetResult>;
  stats: Stats | null;
  pressedId: string | null;
  onPress: (slotIndex: number) => void;
  onExportFirmware: () => void;
}) {
  const [mode, setMode] = useState<"3d" | "flat">("3d");
  const [booting, setBooting] = useState(false);
  const [bootStep, setBootStep] = useState(0);
  const host = typeof window !== "undefined" ? window.location.host : "localhost:3000";

  useEffect(() => {
    if (!booting) return;
    setBootStep(0);
    const t1 = setTimeout(() => setBootStep(1), 450);
    const t2 = setTimeout(() => setBootStep(2), 900);
    const t3 = setTimeout(() => setBooting(false), 1600);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [booting]);

  return (
    <div className="flex flex-col items-center gap-5 py-4">
      <div className="flex w-full max-w-[860px] flex-wrap items-end justify-between gap-3">
        <div className="text-center sm:text-left">
          <div className="text-[11px] font-mono tracking-[0.28em]" style={{ color: "var(--df-muted)" }}>ESP32-2432S028R · 2.8" CYD PREVIEW</div>
          <div className="mt-1 text-sm" style={{ color: "var(--df-muted-2)" }}>3×2 Hardware-Simulator · Seite: {pageName}</div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl border p-1" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)" }}>
            <button onClick={() => setMode("3d")} className="flex items-center gap-2 rounded-lg px-3 py-2 text-[10px] font-mono tracking-wider transition" style={mode === "3d" ? { background: "color-mix(in srgb, var(--df-accent) 14%, transparent)", color: "var(--df-text)" } : { color: "var(--df-muted)" }}>
              <Box className="h-3.5 w-3.5" /> 3D-STAND
            </button>
            <button onClick={() => setMode("flat")} className="flex items-center gap-2 rounded-lg px-3 py-2 text-[10px] font-mono tracking-wider transition" style={mode === "flat" ? { background: "color-mix(in srgb, var(--df-accent) 14%, transparent)", color: "var(--df-text)" } : { color: "var(--df-muted)" }}>
              <Monitor className="h-3.5 w-3.5" /> FLAT
            </button>
          </div>
          <button onClick={() => setBooting(true)} className="flex items-center gap-2 rounded-xl border px-3 py-2 text-[10px] font-mono tracking-wider transition active:scale-[0.97]" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)", color: "var(--df-muted)" }}>
            <Power className="h-3.5 w-3.5" /> Boot-Test
          </button>
        </div>
      </div>

      <div className="relative" style={{ perspective: "1400px" }}>
        {/* desk shadow / stand */}
        {mode === "3d" && (
          <>
            <div className="absolute -bottom-8 left-1/2 h-10 w-[78%] -translate-x-1/2 rounded-[999px] blur-2xl" style={{ background: "rgba(0,0,0,0.55)" }} />
            <div className="absolute -bottom-3 left-1/2 h-5 w-[34%] -translate-x-1/2 rounded-b-2xl rounded-t-sm border border-t-0" style={{ background: "linear-gradient(180deg,#2a2a2d,#121214)", borderColor: "#3a3a3d" }} />
          </>
        )}

        {/* USB-C hint */}
        <div className="absolute -left-3 top-24 z-10 h-16 w-3 rounded-l-md border border-r-0" style={{ background: "#6b7280", borderColor: "#9ca3af", boxShadow: "inset 0 1px 2px rgba(255,255,255,0.5)" }} />

        <div
          className="relative rounded-[28px] border p-5 transition-transform duration-300"
          style={{
            width: "min(860px, 92vw)",
            background: "linear-gradient(180deg, #2a2a2d 0%, #141416 18%, #0f0f11 100%)",
            borderColor: "#3a3a3d",
            boxShadow: mode === "3d"
              ? "0 35px 90px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -2px 8px rgba(0,0,0,0.6)"
              : "0 18px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -2px 8px rgba(0,0,0,0.6)",
            transform: mode === "3d" ? "rotateX(10deg) rotateY(-8deg) translateY(-6px)" : "none",
            transformStyle: "preserve-3d",
          }}
        >
          {/* screw holes */}
          {[
            "left-3 top-3", "right-3 top-3", "left-3 bottom-3", "right-3 bottom-3",
          ].map((pos) => (
            <div key={pos} className={cn("absolute h-3 w-3 rounded-full border", pos)} style={{ background: "radial-gradient(circle at 35% 35%, #6b6b6b, #1f1f1f)", borderColor: "#111" }}>
              <div className="absolute left-1/2 top-1/2 h-px w-2 -translate-x-1/2 -translate-y-1/2 bg-black/60" />
            </div>
          ))}

          {/* top bar */}
          <div className="mb-4 flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <div className="font-mono text-[10px] tracking-[0.25em] text-zinc-400">SILASNETWIN / DECKFLOW</div>
              <div className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-mono text-[9px] tracking-widest text-zinc-400">CYD-28</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[9px] tracking-widest text-zinc-500">WIFI</span>
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
              </span>
              <Wifi className="ml-1 h-3.5 w-3.5 text-zinc-500" />
            </div>
          </div>

          {/* screen bezel */}
          <div className="rounded-[18px] border p-3" style={{ background: "linear-gradient(180deg, #050505, #111113)", borderColor: "#2f2f33", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.03), inset 0 12px 30px rgba(0,0,0,0.8)" }}>
            <div className="relative overflow-hidden rounded-[10px] border border-[#1f2937]/60" style={{ background: "#05070b" }}>
              {/* pixel matrix overlay */}
              <div className="pointer-events-none absolute inset-0 z-10 opacity-[0.12]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)", backgroundSize: "3px 3px" }} />
              <div className="pointer-events-none absolute inset-0 z-10" style={{ background: "radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.35) 100%)" }} />

              <div className="relative z-20 p-3 sm:p-4">
                <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-wider text-zinc-500">
                  <span>DECKFLOW // 3x2</span>
                  <span className="text-emerald-400/80">{pageName.toUpperCase()}</span>
                </div>
                {booting ? (
                  <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-emerald-500/10 bg-[#020503] px-6 py-8 text-center sm:min-h-[260px]">
                    <BrandLogo size={84} accent="#F97316" />
                    <div className="mt-5 font-mono text-lg font-semibold tracking-[0.18em] text-zinc-100">DECKFLOW</div>
                    <div className="mt-1 font-mono text-[10px] tracking-[0.28em] text-zinc-500">BY SILASNETWIN</div>
                    <div className="mt-6 font-mono text-[11px] tracking-wider text-emerald-400">
                      {bootStep === 0 && "BOOTING DISPLAY..."}
                      {bootStep === 1 && "CONNECTING WIFI..."}
                      {bootStep === 2 && "SYNCING /api/esp32/layout"}
                    </div>
                    <div className="mt-3 h-1.5 w-48 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-emerald-400 transition-all duration-500" style={{ width: bootStep === 0 ? "20%" : bootStep === 1 ? "62%" : "100%" }} />
                    </div>
                  </div>
                ) : (
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {Array.from({ length: 6 }).map((_, i) => {
                    const btn = buttons[i] ?? null;
                    const Icon = btn ? getIcon(btn.icon) : null;
                    const accent = btn?.color ?? "#2a2a2a";
                    const pressed = btn && pressedId === btn.id;
                    const widget = btn ? widgetData[btn.id] : undefined;
                    const isStats = btn?.action.type === "stats";
                    const isWidget = btn?.action.type === "widget";
                    return (
                      <button
                        key={i}
                        onClick={() => onPress(i)}
                        className={cn(
                          "relative min-h-[96px] sm:min-h-[118px] rounded-xl border p-3 text-left transition-all duration-150 active:scale-95",
                          btn ? "bg-[#0b0f14]" : "bg-[#080a0d] border-dashed",
                        )}
                        style={{
                          borderColor: btn ? `${accent}88` : "#1f2937",
                          boxShadow: btn ? `inset 0 0 0 1px ${accent}22, 0 0 18px ${accent}${pressed ? "55" : "18"}` : undefined,
                          transform: pressed ? "scale(0.96)" : undefined,
                        }}
                      >
                        {btn && <div className="pointer-events-none absolute inset-x-2 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }} />}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-black/40" style={{ color: accent }}>
                            {Icon ? <Icon className="h-4 w-4" /> : <span className="text-[10px] text-zinc-600">—</span>}
                          </div>
                          {btn && <span className="font-mono text-[8px] tracking-widest text-zinc-500 uppercase">{btn.action.type}</span>}
                        </div>
                        <div className="mt-3">
                          <div className="truncate text-[12px] font-semibold tracking-wide text-zinc-100">{btn?.label ?? "EMPTY"}</div>
                          {!isStats && !isWidget && (
                            <div className="mt-1 truncate font-mono text-[9px] tracking-wide text-zinc-500">{btn?.sublabel || (btn ? btn.action.type : "slot")}</div>
                          )}
                          {isStats && (
                            <div className="mt-2 space-y-1 font-mono text-[9px] text-zinc-400">
                              <div className="flex justify-between"><span>CPU</span><span style={{ color: accent }}>{stats?.cpu ?? "—"}%</span></div>
                              <div className="flex justify-between"><span>RAM</span><span style={{ color: accent }}>{stats?.ram.percent ?? "—"}%</span></div>
                            </div>
                          )}
                          {isWidget && (
                            <div className="mt-2 font-mono text-[10px]" style={{ color: widget?.ok === false ? "#fb7185" : accent }}>
                              {widget?.label ?? (btn.action.widgetType === "ping" ? "PING..." : "LIVE...")}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between px-2">
            <div className="font-mono text-[9px] tracking-[0.2em] text-zinc-500">320×240 TOUCH · TFT_eSPI · HTTP API</div>
            <button
              onClick={onExportFirmware}
              className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 font-mono text-[10px] tracking-wider text-emerald-300 transition hover:bg-emerald-500/15 active:scale-[0.97]"
            >
              <Download className="h-3.5 w-3.5" />
              Export ESP32 Firmware (.ino)
            </button>
          </div>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-[10px] tracking-wider" style={{ color: "var(--df-muted-2)" }}>
        <span>Endpoint: <span style={{ color: "var(--df-accent)" }}>http://{host}/api/esp32/layout</span></span>
        <span className="hidden sm:inline" style={{ color: "var(--df-border-strong)" }}>|</span>
        <span>Execute: <span style={{ color: "var(--df-accent)" }}>POST http://{host}/api/execute</span></span>
      </div>
    </div>
  );
}
