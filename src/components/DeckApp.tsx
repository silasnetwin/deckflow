"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Command,
  Cpu,
  Download,
  Grip,
  HardDrive,
  Info,
  Keyboard,
  LayoutGrid,
  Maximize,
  Minimize,
  Pencil,
  Play,
  Plus,
  Save,
  Search,
  Settings2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { ACCENT_PRESETS, LAYOUT_SLOTS, type DeckAction, type DeckButton, type DeckConfig, type GridLayout } from "@/lib/types";
import { getIcon } from "@/lib/icons";
import { ButtonEditor } from "@/components/ButtonEditor";
import { isSoundEnabled, playDeckSound, toggleSoundEnabled } from "@/lib/sound";
import { THEMES, getThemeById, loadThemeId, saveThemeId, loadCustomCss, saveCustomCss, CUSTOM_CSS_TEMPLATE, type ThemeId } from "@/lib/themes";
import { THEME_GALLERY } from "@/lib/themeGallery";
import { CommandPalette } from "@/components/CommandPalette";
import { BrandLogo } from "@/components/BrandLogo";

type Mode = "deck" | "edit";

type Toast = { id: number; kind: "ok" | "error" | "info"; text: string };

type Stats = {
  cpu: number;
  ram: { used: number; total: number; percent: number };
  hostname?: string;
};

type WidgetResult = {
  ok: boolean;
  error?: string;
  widget?: string;
  label?: string;
  // ping
  online?: boolean;
  ms?: number;
  // weather
  city?: string;
  temp?: number;
  condition?: string;
  // crypto
  price?: number;
  change24h?: number | null;
  changeLabel?: string;
  // json
  value?: unknown;
};

const DEFAULT_ACTION: DeckAction = { type: "none" };

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function formatBytes(bytes: number) {
  const gb = bytes / 1024 / 1024 / 1024;
  return `${gb.toFixed(1)} GB`;
}

function classNames(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function makeButton(partial?: Partial<DeckButton>): DeckButton {
  return {
    id: uid(),
    label: "New Button",
    sublabel: "",
    icon: "Zap",
    color: "#3b82f6",
    size: "1x1",
    action: { ...DEFAULT_ACTION },
    ...partial,
  };
}

function normalizePageButtons(buttons: (DeckButton | null)[], slots: number): (DeckButton | null)[] {
  const next = buttons.slice(0, slots);
  while (next.length < slots) next.push(null);
  return next;
}

export default function DeckApp() {
  const [config, setConfig] = useState<DeckConfig | null>(null);
  const [mode, setMode] = useState<Mode>("deck");
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [selectedSlotIsNew, setSelectedSlotIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [clock, setClock] = useState<string>("");
  const [pressedId, setPressedId] = useState<string | null>(null);
  const [runningId, setRunningId] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [widgetData, setWidgetData] = useState<Record<string, WidgetResult>>({});
  const [widgetLoading, setWidgetLoading] = useState<Record<string, boolean>>({});
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [themeId, setThemeId] = useState<ThemeId>("obsidian");
  const [customCss, setCustomCss] = useState("");
  const [accentColor, setAccentColor] = useState("#3b82f6");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [brandingOpen, setBrandingOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [themeModalTab, setThemeModalTab] = useState<"editor" | "gallery">("gallery");
  const [showKeyHints, setShowKeyHints] = useState(true);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastId = useRef(0);
  const didDragRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const handleSlotClickRef = useRef<(slotIndex: number) => void>(() => {});

  const pushToast = useCallback((kind: Toast["kind"], text: string) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  // Load config
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/config", { cache: "no-store" });
        const data = (await res.json()) as DeckConfig;
        setConfig(data);
        if (data.themeId && (data.themeId === "obsidian" || data.themeId === "te01" || data.themeId === "matrix" || data.themeId === "vapor")) {
          setThemeId(data.themeId);
        }
        if (typeof data.customCss === "string" && data.customCss.trim() && !loadCustomCss().trim()) {
          setCustomCss(data.customCss);
        }
        if (typeof data.accentColor === "string" && /^#[0-9a-fA-F]{6}$/.test(data.accentColor)) {
          setAccentColor(data.accentColor);
        }
      } catch {
        pushToast("error", "Failed to load config");
      }
    })();
  }, [pushToast]);

  // Clock
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setClock(
        d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      );
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  // Sound preference + fullscreen state
  useEffect(() => {
    setSoundOn(isSoundEnabled());
    setThemeId(loadThemeId());
    setCustomCss(loadCustomCss());
    const kh = localStorage.getItem("deckflow:show-key-hints");
    if (kh === "0") setShowKeyHints(false);
    const ac = localStorage.getItem("deckflow:accent");
    if (ac && /^#[0-9a-fA-F]{6}$/.test(ac)) setAccentColor(ac);
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    onFs();
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  // Command palette shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setPaletteOpen(false);
        setThemeModalOpen(false);
        setBrandingOpen(false);
        setAboutOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Keyboard 1-9 triggers in Deck mode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (mode !== "deck") return;
      if (paletteOpen || themeModalOpen || brandingOpen || aboutOpen) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) return;
      if (!/^[1-9]$/.test(e.key)) return;
      const idx = Number(e.key) - 1;
      handleSlotClickRef.current(idx);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, paletteOpen, themeModalOpen, brandingOpen, aboutOpen]);

  const activePage = useMemo(() => {
    if (!config) return null;
    return config.pages.find((p) => p.id === config.activePageId) ?? config.pages[0] ?? null;
  }, [config]);

  const layoutDef = useMemo(() => LAYOUT_SLOTS[config?.layout ?? "3x2"], [config?.layout]);
  const theme = useMemo(() => getThemeById(themeId), [themeId]);
  const themeVars = useMemo(() => ({ ...theme.vars, "--df-accent": accentColor } as React.CSSProperties), [theme, accentColor]);
  const branding = config?.branding ?? { appName: "DECKFLOW", subtitle: "BY SILASNETWIN", logoMode: "builtin" as const, builtinLogo: "signature" as const, cardStyle: "glass" as const };

  useEffect(() => {
    document.body.style.background = theme.vars["--df-bg"];
    document.documentElement.style.background = theme.vars["--df-bg"];
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("deckflow:show-key-hints", showKeyHints ? "1" : "0");
  }, [showKeyHints]);

  useEffect(() => {
    localStorage.setItem("deckflow:accent", accentColor);
  }, [accentColor]);

  useEffect(() => {
    saveCustomCss(customCss);
    let el = document.getElementById("deckflow-custom-css") as HTMLStyleElement | null;
    if (!el) {
      el = document.createElement("style");
      el.id = "deckflow-custom-css";
      document.head.appendChild(el);
    }
    el.textContent = customCss;
  }, [customCss]);

  const visibleSlots = useMemo(() => {
    const slots = layoutDef.slots;
    const raw = (activePage?.buttons ?? []).slice(0, slots);
    while (raw.length < slots) raw.push(null);
    return raw;
  }, [activePage, layoutDef.slots]);

  // Determine which slots are "covered" by a 2x1 button in the same row
  const coveredIndices = useMemo(() => {
    const covered = new Set<number>();
    const cols = layoutDef.cols;
    for (let i = 0; i < visibleSlots.length; i++) {
      if (covered.has(i)) continue;
      const btn = visibleSlots[i];
      if (btn && btn.size === "2x1") {
        const col = i % cols;
        if (col < cols - 1) {
          // covers next slot
          covered.add(i + 1);
        }
      }
    }
    return covered;
  }, [visibleSlots, layoutDef.cols]);

  // Poll stats if any visible stats button exists
  const hasStats = useMemo(() => visibleSlots.some((b) => b && b.action.type === "stats"), [visibleSlots]);

  useEffect(() => {
    if (!hasStats) return;
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch("/api/stats", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as Stats;
        if (alive) setStats(data);
      } catch {
        /* ignore transient */
      }
    };
    load();
    const t = setInterval(load, 3000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [hasStats]);

  const refreshWidget = useCallback(async (btn: DeckButton) => {
    if (btn.action.type !== "widget") return;
    setWidgetLoading((prev) => ({ ...prev, [btn.id]: true }));
    try {
      const res = await fetch("/api/widget", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: btn.action }),
      });
      const data = (await res.json()) as WidgetResult;
      setWidgetData((prev) => ({ ...prev, [btn.id]: data }));
    } catch {
      setWidgetData((prev) => ({
        ...prev,
        [btn.id]: { ok: false, error: "Widget request failed", label: "Fehler" },
      }));
    } finally {
      setWidgetLoading((prev) => ({ ...prev, [btn.id]: false }));
    }
  }, []);

  // Poll widgets every 10s
  useEffect(() => {
    const widgetButtons = visibleSlots.filter((b): b is DeckButton => !!b && b.action.type === "widget");
    if (widgetButtons.length === 0) return;
    let alive = true;

    const loadAll = async () => {
      await Promise.all(widgetButtons.map(async (btn) => {
        if (!alive) return;
        try {
          const res = await fetch("/api/widget", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: btn.action }),
          });
          const data = (await res.json()) as WidgetResult;
          if (alive) setWidgetData((prev) => ({ ...prev, [btn.id]: data }));
        } catch {
          if (alive) {
            setWidgetData((prev) => ({
              ...prev,
              [btn.id]: { ok: false, error: "Widget request failed", label: "Fehler" },
            }));
          }
        }
      }));
    };

    loadAll();
    const t = setInterval(loadAll, 10000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [visibleSlots]);

  const persist = useCallback(async (next: DeckConfig, toast = false) => {
    setSaving(true);
    try {
      const merged: DeckConfig = {
        ...next,
        customCss: localStorage.getItem("deckflow:custom-css") || "",
        themeId: localStorage.getItem("deckflow:theme") || "obsidian",
        accentColor: localStorage.getItem("deckflow:accent") || "#3b82f6",
      };
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(merged),
      });
      if (!res.ok) throw new Error("save failed");
      setLastSavedAt(Date.now());
      if (toast) pushToast("ok", "Config saved");
    } catch {
      pushToast("error", "Could not save config");
    } finally {
      setSaving(false);
    }
  }, [pushToast]);

  const updateConfig = useCallback((updater: (prev: DeckConfig) => DeckConfig, save = true) => {
    setConfig((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      if (save) {
        if (saveTimer.current) clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => {
          persist(next);
        }, 350);
      }
      return next;
    });
  }, [persist]);

  const setLayout = (layout: GridLayout) => {
    updateConfig((prev) => ({ ...prev, layout }));
    setSelectedSlot(null); setSelectedSlotIsNew(false);
  };

  const setActivePage = (pageId: string) => {
    updateConfig((prev) => ({ ...prev, activePageId: pageId }));
    setSelectedSlot(null); setSelectedSlotIsNew(false);
  };

  const switchPageByOffset = useCallback((offset: number) => {
    setConfig((prev) => {
      if (!prev || prev.pages.length === 0) return prev;
      const idx = prev.pages.findIndex((p) => p.id === prev.activePageId);
      const current = idx >= 0 ? idx : 0;
      const nextIdx = (current + offset + prev.pages.length) % prev.pages.length;
      const next = { ...prev, activePageId: prev.pages[nextIdx].id };
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => persist(next), 350);
      return next;
    });
    setSelectedSlot(null); setSelectedSlotIsNew(false);
  }, [persist]);

  // Arrow key page switching (only when not typing)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || (e.target as HTMLElement | null)?.isContentEditable) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); switchPageByOffset(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); switchPageByOffset(1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [switchPageByOffset]);

  const updateSlot = (slotIndex: number, button: DeckButton | null) => {
    if (!config || !activePage) return;
    updateConfig((prev) => {
      const pages = prev.pages.map((p) => {
        if (p.id !== prev.activePageId) return p;
        const buttons = normalizePageButtons(p.buttons, 15);
        const cols = LAYOUT_SLOTS[prev.layout].cols;

        // If placing a 2x1 at last column, force to 1x1.
        let nextButton = button;
        if (nextButton && nextButton.size === "2x1") {
          const col = slotIndex % cols;
          if (col >= cols - 1) {
            nextButton = { ...nextButton, size: "1x1" };
          }
        }

        buttons[slotIndex] = nextButton;
        // If setting a 2x1, clear the next slot (covered) when in same row
        if (nextButton && nextButton.size === "2x1") {
          const col = slotIndex % cols;
          if (col < cols - 1 && slotIndex + 1 < buttons.length) {
            buttons[slotIndex + 1] = null;
          }
        }
        return { ...p, buttons };
      });
      return { ...prev, pages };
    });
  };

  const swapSlots = (from: number, to: number) => {
    if (from === to || !config || !activePage) return;
    updateConfig((prev) => {
      const cols = LAYOUT_SLOTS[prev.layout].cols;
      const pages = prev.pages.map((p) => {
        if (p.id !== prev.activePageId) return p;
        const buttons = normalizePageButtons(p.buttons, 15);
        const a = buttons[from] ?? null;
        const b = buttons[to] ?? null;
        buttons[from] = b;
        buttons[to] = a;

        // Normalize 2x1 buttons that would overflow row end after swap
        for (const idx of [from, to]) {
          const btn = buttons[idx];
          if (btn && btn.size === "2x1") {
            const col = idx % cols;
            if (col >= cols - 1) {
              buttons[idx] = { ...btn, size: "1x1" };
            } else {
              // ensure covered slot is empty
              if (idx + 1 < buttons.length) buttons[idx + 1] = null;
            }
          }
        }
        return { ...p, buttons };
      });
      return { ...prev, pages };
    });
  };

  const handleToggleSound = () => {
    const next = toggleSoundEnabled();
    setSoundOn(next);
    if (next) playDeckSound("click");
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      pushToast("error", "Fullscreen konnte nicht umgeschaltet werden");
    }
  };

  const handleSlotClick = async (slotIndex: number) => {
    const btn = visibleSlots[slotIndex];
    if (mode === "edit") {
      setSelectedSlot(slotIndex);
      setSelectedSlotIsNew(false);
      return;
    }
    // deck mode
    if (!btn) return;
    playDeckSound("click");

    if (btn.action.type === "widget") {
      setPressedId(btn.id);
      setRunningId(btn.id);
      await refreshWidget(btn);
      playDeckSound("success");
      setRunningId(null);
      setTimeout(() => setPressedId(null), 180);
      return;
    }

    if (btn.action.type === "none" || btn.action.type === "stats") {
      // stats is display-only; none does nothing
      setPressedId(btn.id);
      setTimeout(() => setPressedId(null), 180);
      return;
    }
    setPressedId(btn.id);
    setRunningId(btn.id);
    try {
      const res = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: btn.action, buttonId: btn.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.ok === false) {
        playDeckSound("error");
        pushToast("error", data.error || data.message || "Action failed");
      } else {
        playDeckSound("success");
        pushToast("ok", data.message || `${btn.label} executed`);
      }
    } catch {
      playDeckSound("error");
      pushToast("error", "Request failed");
    } finally {
      setRunningId(null);
      setTimeout(() => setPressedId(null), 180);
    }
  };

  const selectedButton = selectedSlot !== null ? (visibleSlots[selectedSlot] ?? null) : null;

  const openNewButton = (slotIndex: number) => {
    const btn = makeButton({ label: "New Action", icon: "Zap", color: ACCENT_PRESETS[slotIndex % ACCENT_PRESETS.length] });
    updateSlot(slotIndex, btn);
    setSelectedSlot(slotIndex);
    setSelectedSlotIsNew(true);
  };

  const deleteSlot = (slotIndex: number) => {
    updateSlot(slotIndex, null);
    setSelectedSlot(null); setSelectedSlotIsNew(false);
  };

  const exportConfig = () => {
    if (!config) return;
    const exportData: DeckConfig = { ...config, customCss, themeId, accentColor };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "deckflow-config.json";
    a.click();
    URL.revokeObjectURL(url);
    pushToast("ok", "Config exported");
  };

  const importConfig = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as DeckConfig;
      if (!parsed || !Array.isArray(parsed.pages) || parsed.pages.length === 0) {
        throw new Error("Ungültige Config");
      }
      setConfig(parsed);
      await persist(parsed, false);
      pushToast("ok", "Config importiert");
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Import fehlgeschlagen");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const addPage = () => {
    if (!config) return;
    const name = `Page ${config.pages.length + 1}`;
    const page = { id: uid(), name, buttons: Array.from({ length: 15 }, () => null) };
    updateConfig((prev) => ({ ...prev, pages: [...prev.pages, page], activePageId: page.id }));
  };

  const renamePage = (pageId: string, name: string) => {
    updateConfig((prev) => ({
      ...prev,
      pages: prev.pages.map((p) => (p.id === pageId ? { ...p, name } : p)),
    }));
  };

  const deletePage = (pageId: string) => {
    if (!config || config.pages.length <= 1) return;
    updateConfig((prev) => {
      const pages = prev.pages.filter((p) => p.id !== pageId);
      const activePageId = prev.activePageId === pageId ? pages[0].id : prev.activePageId;
      return { ...prev, pages, activePageId };
    });
    setSelectedSlot(null); setSelectedSlotIsNew(false);
  };

  const manualSave = async () => {
    if (!config) return;
    if (saveTimer.current) { clearTimeout(saveTimer.current); saveTimer.current = null; }
    await persist(config, true);
  };

  handleSlotClickRef.current = handleSlotClick;

  if (!config || !activePage) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ background: "var(--df-bg)", color: "var(--df-text)" }}>
        <div className="flex items-center gap-3" style={{ color: "var(--df-muted)" }}>
          <div className="h-5 w-5 animate-spin rounded-full border-2" style={{ borderColor: "var(--df-border)", borderTopColor: "var(--df-accent)" }} />
          <span className="font-mono text-sm tracking-wide">BOOTING DECKFLOW</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen selection:bg-[color:color-mix(in_srgb,var(--df-accent)_30%,transparent)]"
      style={{
        ...themeVars,
        background: "var(--df-bg)",
        color: "var(--df-text)",
        fontFamily: "var(--df-font)",
      }}
    >
      {/* ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-80 w-[600px] -translate-x-1/2 rounded-full blur-[120px]" style={{ background: "var(--df-glow)" }} />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full blur-[100px]" style={{ background: "color-mix(in srgb, var(--df-accent-2) 12%, transparent)" }} />
        <div className="absolute inset-0 opacity-40" style={{ backgroundImage: `linear-gradient(var(--df-grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--df-grid-line) 1px, transparent 1px)`, backgroundSize: "32px 32px" }} />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-[1600px] flex-col px-4 py-4 sm:px-6 sm:py-6">
        {/* Header */}
        <header className="mb-5 flex flex-col gap-4 rounded-2xl border px-4 py-4 backdrop-blur-md sm:px-5" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-bg-2) 82%, transparent)", boxShadow: "var(--df-shadow)" }}>
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border" style={{ borderColor: "color-mix(in srgb, var(--df-accent) 35%, transparent)", background: "color-mix(in srgb, var(--df-accent) 10%, transparent)", boxShadow: "0 1px 2px rgba(0,0,0,0.2)" }}>
                {branding.logoMode === "upload" && branding.logoDataUrl ? (
                  <img src={branding.logoDataUrl} alt="Logo" className="h-full w-full object-cover" />
                ) : branding.logoMode === "none" ? (
                  <span className="font-mono text-xs font-bold" style={{ color: "var(--df-accent)" }}>DF</span>
                ) : branding.logoMode === "builtin" && branding.builtinLogo === "bolt" ? (
                  <span className="text-lg font-bold" style={{ color: "var(--df-accent)" }}>⚡</span>
                ) : branding.logoMode === "builtin" && branding.builtinLogo === "terminal" ? (
                  <span className="font-mono text-sm font-bold" style={{ color: "var(--df-accent)" }}>&gt;_</span>
                ) : branding.logoMode === "builtin" && branding.builtinLogo === "chip" ? (
                  <Grip className="h-5 w-5" style={{ color: "var(--df-accent)" }} />
                ) : (
                  <BrandLogo size={40} accent={accentColor} />
                )}
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <h1 className="text-lg font-semibold tracking-[0.08em]" style={{ color: "var(--df-text)" }}>{branding.appName || "DECKFLOW"}</h1>
                  <span className="text-[10px] font-medium tracking-[0.2em]" style={{ color: "var(--df-muted-2)" }}>{branding.subtitle || "BY SILASNETWIN"}</span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-3 text-[11px] font-mono tracking-wide" style={{ color: "var(--df-muted)" }}>
                  <span className="flex items-center gap-1.5">
                    <Clock3 className="h-3 w-3" style={{ color: "var(--df-accent)" }} />
                    <span className="tabular-nums" style={{ color: "var(--df-text)" }}>{clock}</span>
                  </span>
                  <span className="h-3 w-px" style={{ background: "var(--df-border)" }} />
                  <span className="flex items-center gap-1.5">
                    <span className={classNames("inline-block h-1.5 w-1.5 rounded-full", saving ? "animate-pulse" : "")} style={{ background: saving ? "#F5C542" : "#00E5A0" }} />
                    {saving ? "SYNCING" : "READY"}
                  </span>
                  {stats && (
                    <>
                      <span className="h-3 w-px" style={{ background: "var(--df-border)" }} />
                      <span className="hidden sm:inline">CPU {stats.cpu}% · RAM {stats.ram.percent}%</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setPaletteOpen(true)}
                className="flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-[11px] font-mono tracking-wide transition-all hover:opacity-100 active:scale-[0.97]"
                style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)", color: "var(--df-muted)" }}
                title="Command Palette (Ctrl+K)"
              >
                <Search className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Suchen...</span>
                <span className="ml-1 hidden rounded border px-1.5 py-0.5 text-[9px] md:inline" style={{ borderColor: "var(--df-border)" }}>Ctrl K</span>
              </button>

              <div className="flex items-center rounded-xl border p-1" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)" }}>
                {(["3x2", "4x2", "5x3"] as GridLayout[]).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLayout(l)}
                    className="rounded-lg px-3 py-2 text-[11px] font-mono tracking-wider transition-all duration-150 active:scale-[0.97]"
                    style={config.layout === l ? { background: "color-mix(in srgb, var(--df-accent) 18%, transparent)", color: "var(--df-text)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)" } : { color: "var(--df-muted)" }}
                    title={`${LAYOUT_SLOTS[l].cols}x${LAYOUT_SLOTS[l].rows} grid`}
                  >
                    {l}
                  </button>
                ))}
              </div>

              <div className="flex items-center rounded-xl border p-1" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)" }}>
                <button
                  onClick={() => { setMode("deck"); setSelectedSlot(null); setSelectedSlotIsNew(false); }}
                  className="flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-[11px] font-semibold tracking-wider transition-all duration-150 active:scale-[0.97]"
                  style={mode === "deck" ? { background: "var(--df-accent)", color: "#111" } : { color: "var(--df-muted)" }}
                >
                  <Play className="h-3.5 w-3.5" />
                  DECK
                </button>
                <button
                  onClick={() => setMode("edit")}
                  className="flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-[11px] font-semibold tracking-wider transition-all duration-150 active:scale-[0.97]"
                  style={mode === "edit" ? { background: "var(--df-accent)", color: "#111" } : { color: "var(--df-muted)" }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  EDIT
                </button>
              </div>

              <button
                onClick={() => setAboutOpen(true)}
                className="flex items-center gap-2 rounded-xl border px-3 py-2.5 text-[11px] font-semibold tracking-wider transition-all active:scale-[0.97]"
                style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)", color: "var(--df-muted)" }}
                title="About DeckFlow"
              >
                <Info className="h-4 w-4" />
                <span className="hidden sm:inline">ABOUT</span>
              </button>

              <button
                onClick={handleToggleSound}
                className="flex items-center justify-center rounded-xl border px-3 py-2.5 transition-all active:scale-[0.97]"
                style={soundOn ? { borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)", color: "var(--df-muted)" } : { borderColor: "color-mix(in srgb, var(--df-accent) 35%, transparent)", background: "color-mix(in srgb, var(--df-accent) 10%, transparent)", color: "var(--df-accent)" }}
                title={soundOn ? "Deck-Sound stummschalten" : "Deck-Sound aktivieren"}
              >
                {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>

              <button
                onClick={handleToggleFullscreen}
                className="flex items-center justify-center rounded-xl border px-3 py-2.5 transition-all active:scale-[0.97]"
                style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)", color: "var(--df-muted)" }}
                title={isFullscreen ? "Fullscreen verlassen" : "Fullscreen / Kiosk-Modus"}
              >
                {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
              </button>

              <button
                onClick={() => setShowKeyHints((v) => !v)}
                className="flex items-center justify-center rounded-xl border px-3 py-2.5 transition-all active:scale-[0.97]"
                style={showKeyHints ? { borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)", color: "var(--df-muted)" } : { borderColor: "color-mix(in srgb, var(--df-accent) 35%, transparent)", background: "color-mix(in srgb, var(--df-accent) 10%, transparent)", color: "var(--df-accent)" }}
                title={showKeyHints ? "Hide keyboard key hints (1-9)" : "Show keyboard key hints (1-9)"}
              >
                <Keyboard className="h-4 w-4" />
              </button>

              <button
                onClick={manualSave}
                className="flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-[11px] font-semibold tracking-wider transition-all active:scale-[0.97]"
                style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)", color: "var(--df-muted)" }}
                title="Save config"
              >
                <Save className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">SAVE</span>
              </button>
            </div>
          </div>

          {/* Theme switcher */}
          <div className="flex flex-wrap items-center gap-2 border-t pt-3" style={{ borderColor: "var(--df-border)" }}>
            <span className="mr-1 text-[10px] font-mono tracking-[0.18em]" style={{ color: "var(--df-muted-2)" }}>THEME</span>
            {THEMES.map((t) => (
              <button
                key={t.id}
                onClick={() => { setThemeId(t.id); saveThemeId(t.id); }}
                className="rounded-full border px-3 py-1 text-xs font-medium transition-all active:scale-[0.98]"
                style={themeId === t.id
                  ? { borderColor: "color-mix(in srgb, var(--df-accent) 45%, transparent)", background: "color-mix(in srgb, var(--df-accent) 10%, transparent)", color: "var(--df-text)" }
                  : { borderColor: "var(--df-border)", background: "transparent", color: "var(--df-muted)" }}
                title={t.description}
              >
                {t.name}
              </button>
            ))}
            <button
              onClick={() => setThemeModalOpen(true)}
              className="rounded-full border px-3 py-1 text-xs font-medium transition-all active:scale-[0.98]"
              style={customCss.trim()
                ? { borderColor: "color-mix(in srgb, var(--df-accent-2) 45%, transparent)", background: "color-mix(in srgb, var(--df-accent-2) 10%, transparent)", color: "var(--df-text)" }
                : { borderColor: "var(--df-border)", background: "transparent", color: "var(--df-muted)" }}
              title="Custom CSS theme editor"
            >
              Custom CSS
            </button>

            <div className="ml-auto flex items-center gap-2 rounded-full border px-3 py-1.5" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 65%, transparent)" }}>
              <span className="text-[10px] font-mono tracking-[0.14em] uppercase" style={{ color: "var(--df-muted-2)" }}>Accent</span>
              <div className="flex items-center gap-1.5">
                {[
                  { name: "Electric Blue", value: "#3b82f6" },
                  { name: "Emerald", value: "#10b981" },
                  { name: "Violet", value: "#8b5cf6" },
                  { name: "Rose", value: "#f43f5e" },
                  { name: "Cyan", value: "#06b6d4" },
                  { name: "Amber", value: "#f97316" },
                  { name: "Silver", value: "#e4e4e7" },
                ].map((c) => (
                  <button
                    key={c.value}
                    onClick={() => setAccentColor(c.value)}
                    className="h-4 w-4 rounded-full border transition-transform active:scale-[0.92]"
                    style={{
                      backgroundColor: c.value,
                      borderColor: accentColor.toLowerCase() === c.value.toLowerCase() ? "var(--df-text)" : "rgba(255,255,255,0.14)",
                      boxShadow: accentColor.toLowerCase() === c.value.toLowerCase() ? `0 0 0 2px color-mix(in srgb, ${c.value} 30%, transparent)` : "none",
                    }}
                    title={c.name}
                    aria-label={`Set accent ${c.name}`}
                  />
                ))}
                <label className="relative ml-0.5 flex h-5 w-5 cursor-pointer items-center justify-center overflow-hidden rounded-full border" style={{ borderColor: "var(--df-border-strong)", background: "conic-gradient(from 180deg, #3b82f6, #10b981, #f59e0b, #f43f5e, #8b5cf6, #3b82f6)" }} title="Custom accent color">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="absolute inset-0 cursor-pointer opacity-0"
                    aria-label="Pick custom accent color"
                  />
                </label>
              </div>
            </div>
          </div>
        </header>

        {/* Page tabs */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-xl border p-1" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 75%, transparent)" }}>
            <button
              onClick={() => switchPageByOffset(-1)}
              className="rounded-lg p-2 transition active:scale-[0.96]"
              style={{ color: "var(--df-muted)" }}
              title="Previous page (Arrow Left)"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {config.pages.map((page) => (
              <button
                key={page.id}
                onClick={() => setActivePage(page.id)}
                className="rounded-lg px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] uppercase transition-all duration-150 active:scale-[0.97]"
                style={page.id === activePage.id
                  ? { background: "color-mix(in srgb, var(--df-accent) 14%, transparent)", color: "var(--df-text)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)" }
                  : { color: "var(--df-muted)" }}
              >
                {page.name}
              </button>
            ))}
            <button
              onClick={() => switchPageByOffset(1)}
              className="rounded-lg p-2 transition active:scale-[0.96]"
              style={{ color: "var(--df-muted)" }}
              title="Next page (Arrow Right)"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {mode === "edit" && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={addPage}
                className="flex items-center gap-1.5 rounded-lg border border-dashed px-3 py-2 text-[11px] font-medium tracking-wide transition active:scale-[0.97]"
                style={{ borderColor: "var(--df-border-strong)", color: "var(--df-muted)" }}
              >
                <Plus className="h-3.5 w-3.5" /> Seite
              </button>
              <button
                onClick={() => {
                  const name = window.prompt("Seite umbenennen", activePage.name);
                  if (name && name.trim()) renamePage(activePage.id, name.trim());
                }}
                className="rounded-lg border px-3 py-2 text-[11px] font-medium tracking-wide transition active:scale-[0.97]"
                style={{ borderColor: "var(--df-border)", color: "var(--df-muted)" }}
              >
                Umbenennen
              </button>
              {config.pages.length > 1 && (
                <button
                  onClick={() => {
                    if (window.confirm(`Seite "${activePage.name}" wirklich löschen?`)) deletePage(activePage.id);
                  }}
                  className="rounded-lg border px-3 py-2 text-[11px] font-medium tracking-wide transition active:scale-[0.97]"
                  style={{ borderColor: "rgba(255,61,90,0.25)", color: "#ff9aaa" }}
                >
                  Löschen
                </button>
              )}
              <div className="mx-1 h-5 w-px" style={{ background: "var(--df-border)" }} />
              <button
                onClick={exportConfig}
                className="flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[11px] font-medium tracking-wide transition active:scale-[0.97]"
                style={{ borderColor: "var(--df-border)", color: "var(--df-muted)" }}
              >
                <Download className="h-3.5 w-3.5" /> Export Config
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[11px] font-medium tracking-wide transition active:scale-[0.97]"
                style={{ borderColor: "var(--df-border)", color: "var(--df-muted)" }}
              >
                <Upload className="h-3.5 w-3.5" /> Import Config
              </button>
              <button
                onClick={() => setBrandingOpen(true)}
                className="flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[11px] font-medium tracking-wide transition active:scale-[0.97]"
                style={{ borderColor: "color-mix(in srgb, var(--df-accent) 35%, transparent)", color: "var(--df-text)", background: "color-mix(in srgb, var(--df-accent) 8%, transparent)" }}
              >
                <Settings2 className="h-3.5 w-3.5" /> Branding / Design
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void importConfig(f);
                }}
              />
            </div>
          )}

          <div className="ml-auto hidden items-center gap-2 text-[10px] font-mono tracking-[0.18em] text-[#555] md:flex">
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>{layoutDef.cols}×{layoutDef.rows} GRID</span>
            <span className="text-[#333]">/</span>
            <span>{activePage.name.toUpperCase()}</span>
          </div>
        </div>

        {/* Main content */}
        <div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row">
          {/* Grid */}
          <div className="min-w-0 flex-1">
            <div
              className="grid gap-3 sm:gap-4"
              style={{
                gridTemplateColumns: `repeat(${layoutDef.cols}, minmax(0, 1fr))`,
              }}
            >
              {visibleSlots.map((btn, index) => {
                if (coveredIndices.has(index)) return null;
                const isSelected = mode === "edit" && selectedSlot === index;
                const isPressed = btn && pressedId === btn.id;
                const isRunning = btn && runningId === btn.id;
                const isDropTarget = mode === "edit" && dragOver === index && dragFrom !== null && dragFrom !== index;
                const colSpan = btn?.size === "2x1" && (index % layoutDef.cols) < layoutDef.cols - 1 ? 2 : 1;
                const Icon = btn ? getIcon(btn.icon) : Plus;
                const accent = btn?.color ?? "#333";
                const isStats = btn?.action.type === "stats";
                const isWidget = btn?.action.type === "widget";
                const widget = btn ? widgetData[btn.id] : undefined;
                const widgetBusy = btn ? !!widgetLoading[btn.id] : false;

                return (
                  <button
                    key={index}
                    draggable={mode === "edit"}
                    onDragStart={(e) => {
                      if (mode !== "edit") return;
                      didDragRef.current = true;
                      setDragFrom(index);
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", String(index));
                    }}
                    onDragOver={(e) => {
                      if (mode !== "edit" || dragFrom === null) return;
                      e.preventDefault();
                      e.dataTransfer.dropEffect = "move";
                      if (dragOver !== index) setDragOver(index);
                    }}
                    onDragLeave={() => {
                      if (dragOver === index) setDragOver(null);
                    }}
                    onDrop={(e) => {
                      if (mode !== "edit") return;
                      e.preventDefault();
                      const from = dragFrom ?? Number(e.dataTransfer.getData("text/plain"));
                      if (Number.isFinite(from) && from !== index) swapSlots(from, index);
                      setDragFrom(null);
                      setDragOver(null);
                      window.setTimeout(() => { didDragRef.current = false; }, 0);
                    }}
                    onDragEnd={() => {
                      setDragFrom(null);
                      setDragOver(null);
                      window.setTimeout(() => { didDragRef.current = false; }, 0);
                    }}
                    onClick={() => {
                      if (didDragRef.current) {
                        didDragRef.current = false;
                        return;
                      }
                      handleSlotClick(index);
                    }}
                    className={classNames(
                      "group relative flex min-h-[148px] sm:min-h-[168px] flex-col justify-between overflow-hidden border p-5 text-left transition-all duration-150",
                      "rounded-2xl",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--df-accent)]/50",
                      "active:scale-[0.985]",
                      btn
                        ? "border-white/[0.08] bg-[linear-gradient(180deg,rgba(255,255,255,0.035)_0%,rgba(255,255,255,0.015)_100%)] hover:border-[color:var(--btn-accent)]"
                        : "border-dashed border-white/[0.10] bg-transparent hover:bg-white/[0.02] hover:border-white/[0.18]",
                      isSelected && "ring-2 ring-[var(--df-accent-2)] border-[color:var(--df-accent-2)]/40",
                      isDropTarget && "ring-2 ring-[var(--df-accent)] border-[color:var(--df-accent)]/50 scale-[1.01]",
                      dragFrom === index && mode === "edit" && "opacity-40",
                      mode === "edit" && "cursor-grab",
                      isPressed && "scale-[0.97]",
                    )}
                    style={{
                      gridColumn: `span ${colSpan}`,
                      ["--btn-accent" as string]: `${accent}66`,
                      backgroundColor: btn ? "color-mix(in srgb, var(--df-surface) 92%, black)" : undefined,
                      boxShadow: btn
                        ? (isPressed
                          ? `0 0 0 1px ${accent}55, 0 8px 24px rgba(0,0,0,0.35)`
                          : `inset 0 1px 0 rgba(255,255,255,0.06), 0 1px 2px rgba(0,0,0,0.25), 0 10px 28px rgba(0,0,0,0.18)`)
                        : undefined,
                    }}
                  >
                    {/* top edge highlight */}
                    {btn && (
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent)" }} />
                    )}
                    {showKeyHints && index < 9 && (
                      <div
                        className="pointer-events-none absolute bottom-2 right-2 rounded border px-1.5 py-0.5 text-[9px] font-mono leading-none"
                        style={{ borderColor: "var(--df-border)", color: "var(--df-muted-2)", background: "color-mix(in srgb, var(--df-bg) 65%, transparent)" }}
                      >
                        {index + 1}
                      </div>
                    )}

                    <div className="relative flex items-start justify-between gap-3">
                      <div
                        className={classNames(
                          "flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border transition-all duration-200",
                          btn ? "border-transparent" : "border-white/[0.06] bg-white/[0.02]",
                        )}
                        style={btn ? { color: accent, backgroundColor: `color-mix(in srgb, ${accent} 15%, transparent)` } : { color: "var(--df-muted-2)" }}
                      >
                        {btn?.iconKind === "emoji" && btn.emoji ? (
                          <span className="text-2xl leading-none" style={{ opacity: btn.imageOpacity ?? 1, transform: `scale(${btn.imageScale ?? 1})` }}>{btn.emoji}</span>
                        ) : btn?.iconKind === "image" && btn.imageUrl ? (
                          <img src={btn.imageUrl} alt="" className="h-full w-full object-cover" style={{ opacity: btn.imageOpacity ?? 1, transform: `scale(${btn.imageScale ?? 1})` }} />
                        ) : (
                          <Icon className={classNames("h-5 w-5", !btn && "text-[#444]", (isRunning || widgetBusy) && "animate-spin")} />
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {isRunning && (
                          <span className="h-2 w-2 animate-ping rounded-full" style={{ backgroundColor: accent }} />
                        )}
                        {btn && (
                          <span className="rounded-md border px-2 py-1 text-[9px] font-mono tracking-[0.14em] uppercase" style={{ borderColor: "var(--df-border)", color: "var(--df-muted-2)", background: "color-mix(in srgb, var(--df-bg) 35%, transparent)" }}>
                            {btn.action.type}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="relative mt-4">
                      {btn ? (
                        <>
                          <div className="flex items-end justify-between gap-3">
                            <div className="min-w-0">
                              <div className="truncate text-base font-semibold tracking-tight" style={{ color: "var(--df-text)" }}>
                                {btn.label}
                              </div>
                              <div className="mt-1 truncate text-xs" style={{ color: "var(--df-muted)" }}>
                                {btn.sublabel || (
                                  btn.action.type === "command" ? "Run command"
                                  : btn.action.type === "webhook" ? "Trigger webhook"
                                  : btn.action.type === "stats" ? "Live monitor"
                                  : btn.action.type === "media" ? "Media control"
                                  : "No action"
                                )}
                              </div>
                            </div>
                            {btn.size === "2x1" && (
                              <span className="shrink-0 text-[9px] font-mono tracking-widest text-[#555]">2×1</span>
                            )}
                          </div>

                          {/* Stats widget */}
                          {isStats && (
                            <div className="mt-4 space-y-2">
                              <div>
                                <div className="mb-1 flex items-center justify-between text-[10px] font-mono text-[#888]">
                                  <span className="flex items-center gap-1.5"><Cpu className="h-3 w-3" style={{ color: accent }} />CPU</span>
                                  <span className="tabular-nums text-[#DADADA]">{stats?.cpu ?? "—"}%</span>
                                </div>
                                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                                  <div
                                    className="h-full rounded-full transition-all duration-700"
                                    style={{ width: `${stats?.cpu ?? 0}%`, backgroundColor: accent, boxShadow: `0 0 12px ${accent}` }}
                                  />
                                </div>
                              </div>
                              <div>
                                <div className="mb-1 flex items-center justify-between text-[10px] font-mono text-[#888]">
                                  <span className="flex items-center gap-1.5"><HardDrive className="h-3 w-3" style={{ color: accent }} />RAM</span>
                                  <span className="tabular-nums text-[#DADADA]">
                                    {stats ? `${stats.ram.percent}% · ${formatBytes(stats.ram.used)}` : "—"}
                                  </span>
                                </div>
                                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                                  <div
                                    className="h-full rounded-full transition-all duration-700"
                                    style={{ width: `${stats?.ram.percent ?? 0}%`, backgroundColor: accent, opacity: 0.7 }}
                                  />
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Live widget */}
                          {isWidget && (
                            <div className="mt-4">
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  {btn.action.widgetType === "ping" ? (
                                    <div className="flex items-center gap-2">
                                      <span className={classNames(
                                        "inline-block h-2 w-2 shrink-0 rounded-full",
                                        widget?.ok && widget.online ? "bg-[#00E5A0] shadow-[0_0_10px_#00E5A0]" : widget ? "bg-[#FF3D5A] shadow-[0_0_10px_#FF3D5A]" : "bg-[#555]"
                                      )} />
                                      <span className={classNames(
                                        "truncate text-sm font-semibold tracking-wide",
                                        widget?.ok && widget.online ? "text-[#9AF2D2]" : widget ? "text-[#FF9AAA]" : "text-[#888]"
                                      )}>
                                        {widget?.label ?? "Prüfe..."}
                                      </span>
                                    </div>
                                  ) : btn.action.widgetType === "crypto" ? (
                                    <div>
                                      <div className="truncate text-sm font-semibold tracking-wide text-white">
                                        {widget?.label ?? "Lädt..."}
                                      </div>
                                      {widget?.changeLabel && (
                                        <div className={classNames(
                                          "mt-1 text-[11px] font-mono",
                                          (widget.change24h ?? 0) >= 0 ? "text-[#7EF2C2]" : "text-[#FF9AAA]"
                                        )}>
                                          {widget.changeLabel} (24h)
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="truncate text-sm font-semibold tracking-wide text-white">
                                      {widget?.ok ? widget.label : widget?.error ? "Fehler" : "Lädt..."}
                                    </div>
                                  )}
                                  <div className="mt-1 truncate text-[10px] font-mono tracking-wider text-[#666]">
                                    {btn.action.widgetType === "ping" && (btn.action.pingUrl || "URL fehlt")}
                                    {btn.action.widgetType === "weather" && (widget?.city || btn.action.weatherCity || "Stadt")}
                                    {btn.action.widgetType === "crypto" && `${(btn.action.cryptoId || "bitcoin").toUpperCase()} · ${(btn.action.cryptoVs || "eur").toUpperCase()}`}
                                    {btn.action.widgetType === "json_value" && (btn.action.jsonLabel || btn.action.jsonPath || "JSON Wert")}
                                  </div>
                                </div>
                                <div className={classNames(
                                  "shrink-0 rounded-md border border-white/[0.07] bg-black/20 px-2 py-1 text-[9px] font-mono tracking-widest text-[#777]",
                                  (isRunning || widgetBusy) && "animate-pulse"
                                )}>
                                  {(isRunning || widgetBusy) ? "SYNC" : "LIVE"}
                                </div>
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium tracking-wide text-[#555] group-hover:text-[#888] transition-colors">
                              {mode === "edit" ? "Empty slot" : "—"}
                            </div>
                            <div className="mt-1 text-[10px] font-mono tracking-wider text-[#3E3E3E] group-hover:text-[#666] transition-colors">
                              {mode === "edit" ? "Click to configure" : "Configure in edit mode"}
                            </div>
                          </div>
                          {mode === "edit" && (
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-dashed border-white/10 text-[#555] group-hover:border-[#00D4FF]/30 group-hover:text-[#00D4FF]">
                              <Plus className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between px-1 text-[10px] font-mono tracking-[0.16em]" style={{ color: "var(--df-muted-2)" }}>
              <span className="flex items-center gap-2">
                <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: "var(--df-accent)" }} />
                {mode === "deck" ? "DECK MODE — TAP A BUTTON TO EXECUTE / REFRESH WIDGET" : "EDIT MODE — CLICK TO EDIT · DRAG TO REORDER"}
              </span>
              <span className="hidden sm:inline">
                {lastSavedAt ? `SAVED ${new Date(lastSavedAt).toLocaleTimeString()}` : "LOCAL CONFIG"}
              </span>
            </div>
          </div>

          {/* Edit drawer */}
          {mode === "edit" && (
            <aside className="w-full max-w-full shrink-0 rounded-2xl border border-white/[0.07] bg-[#111111]/90 backdrop-blur-md lg:w-[380px] xl:w-[420px]">
              <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold tracking-wide text-white">
                    <Settings2 className="h-4 w-4 text-[#00D4FF]" />
                    Slot Editor
                  </div>
                  <p className="mt-1 text-[11px] font-mono tracking-wide text-[#666]">
                    {selectedSlot !== null ? `SLOT ${selectedSlot + 1} · ${activePage.name.toUpperCase()}` : "Select a slot to edit"}
                  </p>
                </div>
                {selectedSlot !== null && (
                  <button
                    onClick={() => setSelectedSlot(null)}
                    className="rounded-lg p-2 text-[#666] hover:bg-white/[0.05] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="max-h-[calc(100vh-260px)] overflow-y-auto p-5">
                {selectedSlot === null ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                      <Pencil className="h-6 w-6 text-[#444]" />
                    </div>
                    <p className="text-sm font-medium text-[#888]">No slot selected</p>
                    <p className="mt-2 max-w-[240px] text-[11px] leading-relaxed text-[#555]">
                      Click any slot in the grid to edit it, or create a new button in an empty slot.
                    </p>
                  </div>
                ) : selectedButton ? (
                  <ButtonEditor
                    button={selectedButton}
                    onChange={(next) => { updateSlot(selectedSlot, next); setSelectedSlotIsNew(false); }}
                    onDelete={() => deleteSlot(selectedSlot)}
                    showQuickPresets={selectedSlotIsNew}
                  />
                ) : (
                  <div className="py-4 space-y-4">
                    <div>
                      <p className="text-sm font-medium" style={{ color: "var(--df-text)" }}>Empty slot</p>
                      <p className="mt-1 text-[11px] leading-relaxed" style={{ color: "var(--df-muted)" }}>Pick a quick preset or create a custom button.</p>
                    </div>
                    <div className="rounded-xl border p-3" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 60%, transparent)" }}>
                      <div className="mb-2 text-[10px] font-mono tracking-[0.16em] uppercase" style={{ color: "var(--df-muted-2)" }}>Quick Presets</div>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { label: "Play / Pause", hint: "Media", btn: { label: "Play / Pause", icon: "Play", color: "#3B82F6", action: { type: "media" as const, mediaKey: "play_pause" as const } } },
                          { label: "Mute Mic", hint: "System", btn: { label: "Mute Mic", icon: "MicOff", color: "#FF3D5A", action: { type: "media" as const, mediaKey: "mic_mute" as const } } },
                          { label: "System Monitor", hint: "Widget", btn: { label: "System", sublabel: "CPU / RAM", icon: "Cpu", color: "#00D4FF", action: { type: "stats" as const } } },
                          { label: "Website Ping", hint: "Widget", btn: { label: "Ping", sublabel: "silasnet.win", icon: "Wifi", color: "#A3FF12", action: { type: "widget" as const, widgetType: "ping" as const, pingUrl: "https://silasnet.win" } } },
                          { label: "Open Terminal", hint: "Command", btn: { label: "Terminal", icon: "Terminal", color: "#8B5CF6", action: { type: "command" as const, command: "start cmd" } } },
                          { label: "Work Mode", hint: "Macro", btn: { label: "Work Mode", sublabel: "Multi-step", icon: "Workflow", color: "#F5C542", action: { type: "macro" as const, steps: [
                            { id: "m1", label: "Open VS Code", delayMs: 0, action: { type: "command" as const, command: "code" } },
                            { id: "m2", label: "Open GitHub", delayMs: 500, action: { type: "command" as const, command: "start https://github.com" } },
                            { id: "m3", label: "Play", delayMs: 400, action: { type: "media" as const, mediaKey: "play_pause" as const } },
                          ] } } },
                        ].map((p) => (
                          <button
                            key={p.label}
                            onClick={() => { const b = makeButton(p.btn as any); updateSlot(selectedSlot!, b); setSelectedSlotIsNew(false); }}
                            className="rounded-lg border px-3 py-2 text-left transition active:scale-[0.98]"
                            style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-bg-2) 70%, transparent)" }}
                          >
                            <div className="text-[11px] font-medium" style={{ color: "var(--df-text)" }}>{p.label}</div>
                            <div className="mt-0.5 text-[9px] font-mono uppercase tracking-wider" style={{ color: "var(--df-muted-2)" }}>{p.hint}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={() => openNewButton(selectedSlot!)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition active:scale-[0.98]"
                      style={{ borderColor: "color-mix(in srgb, var(--df-accent) 35%, transparent)", background: "color-mix(in srgb, var(--df-accent) 10%, transparent)", color: "var(--df-text)" }}
                    >
                      <Plus className="h-4 w-4" />
                      Create custom button
                    </button>
                  </div>
                )}
              </div>
            </aside>
          )}
        </div>
      </div>

      {brandingOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center px-4" onMouseDown={() => setBrandingOpen(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="relative w-full max-w-xl rounded-2xl border p-5" style={{ borderColor: "var(--df-border-strong)", background: "color-mix(in srgb, var(--df-bg-2) 96%, black)", color: "var(--df-text)" }} onMouseDown={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold tracking-wide">Branding / Design</div>
                <div className="mt-1 text-[11px] font-mono" style={{ color: "var(--df-muted)" }}>DeckFlow personalisieren (Live-Vorschau)</div>
              </div>
              <button onClick={() => setBrandingOpen(false)} className="rounded-lg p-2" style={{ color: "var(--df-muted)" }}><X className="h-4 w-4" /></button>
            </div>

            {/* Live preview */}
            <div className="mb-5 flex items-center gap-4 rounded-xl border p-4" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)" }}>
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border" style={{ borderColor: "color-mix(in srgb, var(--df-accent) 35%, transparent)", background: "color-mix(in srgb, var(--df-accent) 10%, transparent)" }}>
                {branding.logoMode === "upload" && branding.logoDataUrl ? (
                  <img src={branding.logoDataUrl} alt="Logo" className="h-full w-full object-cover" />
                ) : branding.logoMode === "none" ? (
                  <span className="font-mono text-sm font-bold" style={{ color: "var(--df-accent)" }}>DF</span>
                ) : branding.logoMode === "builtin" && branding.builtinLogo === "bolt" ? (
                  <span className="text-xl">⚡</span>
                ) : branding.logoMode === "builtin" && branding.builtinLogo === "terminal" ? (
                  <span className="font-mono text-sm font-bold" style={{ color: "var(--df-accent)" }}>&gt;_</span>
                ) : branding.logoMode === "builtin" && branding.builtinLogo === "chip" ? (
                  <Grip className="h-6 w-6" style={{ color: "var(--df-accent)" }} />
                ) : (
                  <BrandLogo size={52} accent={accentColor} />
                )}
              </div>
              <div>
                <div className="text-lg font-semibold tracking-[0.08em]">{branding.appName || "DECKFLOW"}</div>
                <div className="text-[10px] font-medium tracking-[0.2em]" style={{ color: "var(--df-muted)" }}>{branding.subtitle || "BY SILASNETWIN"}</div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[10px] font-mono tracking-[0.16em] uppercase" style={{ color: "var(--df-muted)" }}>App-Name</label>
                <input className="w-full rounded-xl border px-3 py-2.5 text-sm outline-none" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)", color: "var(--df-text)" }} value={branding.appName} onChange={(e) => updateConfig((prev) => ({ ...prev, branding: { ...branding, appName: e.target.value } }))} />
              </div>
              <div>
                <label className="mb-1.5 block text-[10px] font-mono tracking-[0.16em] uppercase" style={{ color: "var(--df-muted)" }}>Untertitel</label>
                <input className="w-full rounded-xl border px-3 py-2.5 text-sm outline-none" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)", color: "var(--df-text)" }} value={branding.subtitle} onChange={(e) => updateConfig((prev) => ({ ...prev, branding: { ...branding, subtitle: e.target.value } }))} />
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-mono tracking-[0.16em] uppercase" style={{ color: "var(--df-muted)" }}>Logo</label>
                <div className="flex flex-wrap gap-2">
                  {(["builtin", "upload", "none"] as const).map((m) => (
                    <button key={m} onClick={() => updateConfig((prev) => ({ ...prev, branding: { ...branding, logoMode: m, ...(m === "builtin" && !prev.branding?.builtinLogo ? { builtinLogo: "signature" } : {}) } }))} className="rounded-lg border px-3 py-2 text-xs" style={branding.logoMode === m ? { borderColor: "var(--df-accent)", color: "var(--df-text)", background: "color-mix(in srgb, var(--df-accent) 10%, transparent)" } : { borderColor: "var(--df-border)", color: "var(--df-muted)" }}>
                      {m === "builtin" ? "DeckFlow Signature / Built-in" : m === "upload" ? "Upload" : "Keins"}
                    </button>
                  ))}
                </div>
                {branding.logoMode === "builtin" && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {([
                      { key: "signature", label: "Default / DeckFlow Signature" },
                      { key: "chip", label: "Chip" },
                      { key: "bolt", label: "Bolt" },
                      { key: "terminal", label: "Terminal" },
                    ] as const).map((l) => (
                      <button key={l.key} onClick={() => updateConfig((prev) => ({ ...prev, branding: { ...branding, logoMode: "builtin", builtinLogo: l.key } }))} className="rounded-lg border px-3 py-2 text-xs" style={(branding.builtinLogo ?? "signature") === l.key ? { borderColor: "var(--df-accent)", color: "var(--df-text)" } : { borderColor: "var(--df-border)", color: "var(--df-muted)" }}>{l.label}</button>
                    ))}
                  </div>
                )}
                {branding.logoMode === "upload" && (
                  <div className="mt-2 flex items-center gap-3">
                    <label className="cursor-pointer rounded-lg border px-3 py-2 text-xs" style={{ borderColor: "var(--df-border)", color: "var(--df-muted)" }}>
                      Logo hochladen
                      <input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" className="hidden" onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const reader = new FileReader();
                        reader.onload = () => updateConfig((prev) => ({ ...prev, branding: { ...branding, logoMode: "upload", logoDataUrl: String(reader.result) } }));
                        reader.readAsDataURL(f);
                      }} />
                    </label>
                    {branding.logoDataUrl && <img src={branding.logoDataUrl} alt="Logo preview" className="h-10 w-10 rounded-lg object-cover border" style={{ borderColor: "var(--df-border)" }} />}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-mono tracking-[0.16em] uppercase" style={{ color: "var(--df-muted)" }}>Card Style</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {([
                    { key: "glass", label: "Glass Glow" },
                    { key: "solid", label: "Solid Tactile" },
                    { key: "outline", label: "Minimal Outline" },
                    { key: "cyber", label: "Cyber Grid" },
                  ] as const).map((s) => (
                    <button key={s.key} onClick={() => updateConfig((prev) => ({ ...prev, branding: { ...branding, cardStyle: s.key } }))} className="rounded-xl border px-3 py-2.5 text-xs font-semibold transition" style={(branding.cardStyle ?? "glass") === s.key ? { borderColor: "var(--df-accent)", color: "var(--df-text)", background: "color-mix(in srgb, var(--df-accent) 10%, transparent)" } : { borderColor: "var(--df-border)", color: "var(--df-muted)" }}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between border-t pt-4" style={{ borderColor: "var(--df-border)" }}>
                <button
                  onClick={() => updateConfig((prev) => ({ ...prev, branding: { appName: "DECKFLOW", subtitle: "BY SILASNETWIN", logoMode: "builtin", builtinLogo: "signature", cardStyle: "glass" } }))}
                  className="text-[11px] underline underline-offset-4"
                  style={{ color: "var(--df-muted)" }}
                >
                  Auf Standard zurücksetzen
                </button>
                <span className="text-[10px] font-mono" style={{ color: "var(--df-muted-2)" }}>Logo wird in Config gespeichert</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        config={config}
        themeId={themeId}
        onSelectPage={(pageId) => { setActivePage(pageId); setPaletteOpen(false); }}
        onSelectTheme={(id) => { setThemeId(id); saveThemeId(id); setPaletteOpen(false); }}
        onRunButton={(pageId, slotIndex) => {
          const page = config.pages.find((p) => p.id === pageId);
          const btn = page?.buttons?.[slotIndex] ?? null;
          setActivePage(pageId);
          setMode("deck");
          setPaletteOpen(false);
          if (!btn) return;
          if (btn.action.type === "widget") {
            void refreshWidget(btn);
            return;
          }
          if (btn.action.type === "stats" || btn.action.type === "none") return;
          void (async () => {
            playDeckSound("click");
            setRunningId(btn.id);
            try {
              const res = await fetch("/api/execute", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: btn.action, buttonId: btn.id }) });
              const data = await res.json().catch(() => ({}));
              if (!res.ok || data.ok === false) { playDeckSound("error"); pushToast("error", data.error || data.message || "Action failed"); }
              else { playDeckSound("success"); pushToast("ok", data.message || `${btn.label} executed`); }
            } catch { playDeckSound("error"); pushToast("error", "Request failed"); }
            finally { setRunningId(null); }
          })();
        }}
        onToggleMode={(nextMode) => { setMode(nextMode); setPaletteOpen(false); }}
      />


      {/* Footer */}
      <footer className="mt-6 flex items-center justify-between gap-4 border-t px-1 pt-4 text-[10px] font-mono tracking-[0.12em]" style={{ borderColor: "var(--df-border)", color: "var(--df-muted-2)" }}>
        <span>DECKFLOW v1.1.0</span>
        <a href="https://github.com/silasnetwin/deckflow" target="_blank" rel="noreferrer" className="transition-colors hover:opacity-100" style={{ color: "var(--df-muted)" }}>
          Built by <span style={{ color: "var(--df-text)" }}>SilasNetwin</span> · GitHub
        </a>
      </footer>

      {/* Theme / Custom CSS modal */}
      {themeModalOpen && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center px-4" onMouseDown={() => setThemeModalOpen(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border" style={{ borderColor: "var(--df-border-strong)", background: "color-mix(in srgb, var(--df-bg-2) 96%, black)", color: "var(--df-text)" }} onMouseDown={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--df-border)" }}>
              <div>
                <div className="text-sm font-semibold tracking-wide">Themes & Custom CSS</div>
                <div className="mt-1 text-[11px]" style={{ color: "var(--df-muted)" }}>Use a built-in base, pick a community preset, or write your own CSS tokens.</div>
              </div>
              <button onClick={() => setThemeModalOpen(false)} className="rounded-lg p-2" style={{ color: "var(--df-muted)" }}><X className="h-4 w-4" /></button>
            </div>

            <div className="grid min-h-0 flex-1 gap-0 lg:grid-cols-[260px_minmax(0,1fr)]">
              <div className="border-b p-4 lg:border-b-0 lg:border-r" style={{ borderColor: "var(--df-border)" }}>
                <div className="mb-2 text-[10px] font-mono tracking-[0.16em] uppercase" style={{ color: "var(--df-muted-2)" }}>Base theme</div>
                <div className="space-y-2">
                  {THEMES.map((t) => (
                    <button key={t.id} onClick={() => { setThemeId(t.id); saveThemeId(t.id); }} className="w-full rounded-xl border px-3 py-3 text-left transition" style={themeId === t.id ? { borderColor: "color-mix(in srgb, var(--df-accent) 45%, transparent)", background: "color-mix(in srgb, var(--df-accent) 8%, transparent)" } : { borderColor: "var(--df-border)", background: "transparent" }}>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{t.name}</span>
                        <span className="font-mono text-[10px]" style={{ color: "var(--df-muted-2)" }}>{t.short}</span>
                      </div>
                      <div className="mt-1 text-[11px]" style={{ color: "var(--df-muted)" }}>{t.description}</div>
                    </button>
                  ))}
                </div>
                <div className="mt-5 space-y-2">
                  <div className="text-[10px] font-mono tracking-[0.16em] uppercase" style={{ color: "var(--df-muted-2)" }}>Custom CSS</div>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition" style={{ borderColor: "var(--df-border)", color: "var(--df-muted)" }}>
                    <Upload className="h-3.5 w-3.5" /> Upload .css file
                    <input type="file" accept=".css,text/css" className="hidden" onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const text = await f.text();
                      setCustomCss(text);
                      setThemeModalTab("editor");
                      pushToast("ok", "Custom CSS loaded");
                      e.target.value = "";
                    }} />
                  </label>
                  <button onClick={() => { const blob = new Blob([CUSTOM_CSS_TEMPLATE], {type:"text/css"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="deckflow-custom-theme-template.css"; a.click(); URL.revokeObjectURL(url); }} className="flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition" style={{ borderColor: "var(--df-border)", color: "var(--df-muted)" }}>
                    <Download className="h-3.5 w-3.5" /> Download CSS template
                  </button>
                  <button onClick={() => { setCustomCss(""); pushToast("info", "Custom CSS cleared"); }} className="flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition" style={{ borderColor: "var(--df-border)", color: "var(--df-muted)" }}>
                    <X className="h-3.5 w-3.5" /> Clear custom CSS
                  </button>
                </div>
              </div>

              <div className="flex min-h-0 flex-col p-4">
                <div className="mb-3 flex items-center gap-2">
                  <button onClick={() => setThemeModalTab("gallery")} className="rounded-lg border px-3 py-2 text-[11px] font-semibold tracking-wide transition" style={themeModalTab === "gallery" ? { borderColor: "color-mix(in srgb, var(--df-accent) 45%, transparent)", background: "color-mix(in srgb, var(--df-accent) 10%, transparent)", color: "var(--df-text)" } : { borderColor: "var(--df-border)", color: "var(--df-muted)" }}>Theme Gallery</button>
                  <button onClick={() => setThemeModalTab("editor")} className="rounded-lg border px-3 py-2 text-[11px] font-semibold tracking-wide transition" style={themeModalTab === "editor" ? { borderColor: "color-mix(in srgb, var(--df-accent) 45%, transparent)", background: "color-mix(in srgb, var(--df-accent) 10%, transparent)", color: "var(--df-text)" } : { borderColor: "var(--df-border)", color: "var(--df-muted)" }}>Live CSS Editor</button>
                  <span className="ml-auto text-[10px] font-mono" style={{ color: "var(--df-muted-2)" }}>{customCss.trim() ? "custom css active" : "no custom css"}</span>
                </div>

                {themeModalTab === "gallery" ? (
                  <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                    <div className="grid gap-3 sm:grid-cols-2">
                      {THEME_GALLERY.map((preset) => (
                        <div key={preset.id} className="rounded-xl border p-4" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 65%, transparent)" }}>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="text-sm font-semibold">{preset.name}</div>
                              <div className="mt-1 text-[11px] leading-5" style={{ color: "var(--df-muted)" }}>{preset.description}</div>
                            </div>
                            <div className="flex shrink-0 gap-1.5">
                              {preset.swatches.map((c, i) => (
                                <span key={i} className="h-4 w-4 rounded-full border" style={{ background: c, borderColor: "var(--df-border)" }} />
                              ))}
                            </div>
                          </div>
                          <div className="mt-4 flex items-center gap-2">
                            <button
                              onClick={() => { setCustomCss(preset.css); pushToast("ok", `${preset.name} loaded`); }}
                              className="rounded-lg px-3 py-2 text-[11px] font-semibold transition active:scale-[0.98]"
                              style={{ background: "var(--df-accent)", color: "#111" }}
                            >
                              Apply preset
                            </button>
                            <button
                              onClick={() => { setCustomCss(preset.css); setThemeModalTab("editor"); }}
                              className="rounded-lg border px-3 py-2 text-[11px] font-semibold transition active:scale-[0.98]"
                              style={{ borderColor: "var(--df-border)", color: "var(--df-muted)" }}
                            >
                              Load & edit
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="mt-4 text-[11px] leading-6" style={{ color: "var(--df-muted)" }}>
                      Presets are handcrafted starting points. Apply one, then tweak any <span className="font-mono" style={{ color: "var(--df-text)" }}>--df-*</span> token in the Live CSS Editor to make it yours.
                    </p>
                  </div>
                ) : (
                  <div className="flex min-h-0 flex-1 flex-col">
                    <div className="mb-2 flex items-center justify-between">
                      <div className="text-[10px] font-mono tracking-[0.16em] uppercase" style={{ color: "var(--df-muted-2)" }}>Live CSS editor</div>
                      <span className="text-[10px] font-mono" style={{ color: "var(--df-muted-2)" }}>{customCss.trim() ? `${customCss.split('\n').length} lines` : "empty"}</span>
                    </div>
                    <textarea
                      value={customCss}
                      onChange={(e) => setCustomCss(e.target.value)}
                      spellCheck={false}
                      placeholder={CUSTOM_CSS_TEMPLATE}
                      className="min-h-[340px] flex-1 resize-y rounded-xl border p-4 font-mono text-[12px] leading-6 outline-none"
                      style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-bg) 80%, black)", color: "var(--df-text)" }}
                    />
                    <p className="mt-3 text-[11px] leading-relaxed" style={{ color: "var(--df-muted)" }}>
                      Tip: override <span className="font-mono" style={{ color: "var(--df-text)" }}>--df-*</span> tokens to restyle the whole app. Your CSS is saved locally and included in config export.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* About modal */}
      {aboutOpen && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center px-4" onMouseDown={() => setAboutOpen(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="relative w-full max-w-lg rounded-2xl border p-6" style={{ borderColor: "var(--df-border-strong)", background: "color-mix(in srgb, var(--df-bg-2) 96%, black)", color: "var(--df-text)" }} onMouseDown={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)" }}>
                  <BrandLogo size={48} accent={accentColor} />
                </div>
                <div>
                  <div className="text-xl font-semibold tracking-tight">DeckFlow</div>
                  <div className="mt-1 text-[11px] font-mono tracking-[0.14em]" style={{ color: "var(--df-muted)" }}>v1.1.0 · by SilasNetwin</div>
                </div>
              </div>
              <button onClick={() => setAboutOpen(false)} className="rounded-lg p-2" style={{ color: "var(--df-muted)" }}><X className="h-4 w-4" /></button>
            </div>
            <p className="mt-5 text-sm leading-7" style={{ color: "var(--df-muted)" }}>
              DeckFlow is a fast, local-first control deck for your PC, webhooks, and smart home workflows. Built to feel like a real tool: precise, quiet, and yours to customize.
            </p>
            <div className="mt-5 grid gap-2">
              <a href="https://github.com/silasnetwin/deckflow" target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)" }}>
                <span>GitHub Repository</span>
                <span className="font-mono text-[11px]" style={{ color: "var(--df-muted)" }}>github.com/silasnetwin/deckflow</span>
              </a>
              <a href="https://silasnet.win" target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)" }}>
                <span>SilasNetwin Website</span>
                <span className="font-mono text-[11px]" style={{ color: "var(--df-muted)" }}>silasnet.win</span>
              </a>
            </div>
            <a href="https://github.com/silasnetwin/deckflow" target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition active:scale-[0.99]" style={{ background: "var(--df-accent)", color: "#111" }}>
              ★ Star on GitHub
            </a>
            <p className="mt-5 text-[11px] leading-6" style={{ color: "var(--df-muted-2)" }}>
              Open source under Apache-2.0. Created by SilasNetwin. If you fork or redistribute DeckFlow, please keep the attribution and the link to the original repository.
            </p>
          </div>
        </div>
      )}
      {/* Toasts */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-[340px] max-w-[calc(100vw-2.5rem)] flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={classNames(
              "pointer-events-auto rounded-xl border px-4 py-3 text-[12px] font-medium shadow-2xl backdrop-blur-md",
              t.kind === "ok" && "border-emerald-500/25 text-emerald-100",
              t.kind === "error" && "border-red-500/25 text-red-100",
              t.kind === "info" && "text-[var(--df-text)]",
            )}
          >
            <div className="flex items-start gap-2">
              <span className={classNames("mt-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full", t.kind === "ok" ? "bg-[#00E5A0]" : t.kind === "error" ? "bg-[#FF3D5A]" : "bg-[#888]")} />
              <span className="leading-relaxed">{t.text}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
