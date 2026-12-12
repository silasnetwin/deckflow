"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Command, CornerDownLeft, LayoutGrid, MonitorSmartphone, Moon, Play, Search } from "lucide-react";
import type { DeckConfig } from "@/lib/types";
import { THEMES, type ThemeId } from "@/lib/themes";
import { getIcon } from "@/lib/icons";

type Item = {
  id: string;
  kind: "button" | "page" | "theme" | "action";
  title: string;
  subtitle: string;
  icon?: string;
  run: () => void;
};

export function CommandPalette({
  open,
  onClose,
  config,
  themeId,
  onSelectPage,
  onSelectTheme,
  onRunButton,
  onToggleMode,
  onToggleHardware,
}: {
  open: boolean;
  onClose: () => void;
  config: DeckConfig;
  themeId: ThemeId;
  onSelectPage: (pageId: string) => void;
  onSelectTheme: (id: ThemeId) => void;
  onRunButton: (pageId: string, slotIndex: number) => void;
  onToggleMode: (mode: "deck" | "edit") => void;
  onToggleHardware: () => void;
}) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const list: Item[] = [];
    for (const page of config.pages) {
      list.push({
        id: `page:${page.id}`,
        kind: "page",
        title: `Seite: ${page.name}`,
        subtitle: "Seite öffnen",
        icon: "LayoutGrid",
        run: () => onSelectPage(page.id),
      });
      page.buttons.forEach((btn, slotIndex) => {
        if (!btn) return;
        list.push({
          id: `btn:${page.id}:${btn.id}:${slotIndex}`,
          kind: "button",
          title: btn.label || "Untitled Button",
          subtitle: `${page.name} · ${btn.action.type}${btn.action.type === "widget" ? `/${btn.action.widgetType ?? "widget"}` : ""}`,
          icon: btn.icon,
          run: () => onRunButton(page.id, slotIndex),
        });
      });
    }
    for (const t of THEMES) {
      list.push({
        id: `theme:${t.id}`,
        kind: "theme",
        title: `Theme: ${t.name}`,
        subtitle: t.description + (themeId === t.id ? " (aktiv)" : ""),
        icon: "Moon",
        run: () => onSelectTheme(t.id),
      });
    }
    list.push(
      { id: "action:deck", kind: "action", title: "Modus: Deck", subtitle: "Zum Deck-Modus wechseln", icon: "Play", run: () => onToggleMode("deck") },
      { id: "action:edit", kind: "action", title: "Modus: Edit", subtitle: "Zum Edit-Modus wechseln", icon: "LayoutGrid", run: () => onToggleMode("edit") },
      { id: "action:hardware", kind: "action", title: "Hardware View umschalten", subtitle: "ESP32 2.8\" CYD Preview", icon: "MonitorSmartphone", run: () => onToggleHardware() },
    );

    const needle = q.trim().toLowerCase();
    if (!needle) return list.slice(0, 18);
    return list.filter((it) => `${it.title} ${it.subtitle} ${it.kind}`.toLowerCase().includes(needle)).slice(0, 24);
  }, [config.pages, onRunButton, onSelectPage, onSelectTheme, onToggleHardware, onToggleMode, q, themeId]);

  useEffect(() => { setActive(0); }, [q]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[10vh]" onMouseDown={onClose}>
      <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl"
        style={{ borderColor: "var(--df-border-strong)", background: "color-mix(in srgb, var(--df-bg-2) 94%, black)", boxShadow: "0 30px 100px rgba(0,0,0,0.55)" }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b px-4 py-3" style={{ borderColor: "var(--df-border)" }}>
          <Search className="h-4 w-4" style={{ color: "var(--df-muted)" }} />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(items.length - 1, i + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
              if (e.key === "Enter") { e.preventDefault(); items[active]?.run(); }
              if (e.key === "Escape") onClose();
            }}
            placeholder="Buttons, Seiten, Themes, Aktionen suchen..."
            className="w-full bg-transparent text-sm outline-none placeholder:opacity-60"
            style={{ color: "var(--df-text)" }}
          />
          <span className="hidden rounded border px-1.5 py-0.5 text-[10px] font-mono sm:inline" style={{ borderColor: "var(--df-border)", color: "var(--df-muted-2)" }}>ESC</span>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {items.length === 0 && (
            <div className="px-3 py-8 text-center text-sm" style={{ color: "var(--df-muted)" }}>Keine Treffer.</div>
          )}
          {items.map((item, idx) => {
            const Icon = getIcon(item.icon ?? (item.kind === "page" ? "LayoutGrid" : item.kind === "theme" ? "Moon" : "Command"));
            const selected = idx === active;
            return (
              <button
                key={item.id}
                onMouseEnter={() => setActive(idx)}
                onClick={() => item.run()}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors"
                style={selected ? { background: "color-mix(in srgb, var(--df-accent) 12%, transparent)", color: "var(--df-text)" } : { color: "var(--df-text)" }}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border" style={{ borderColor: "var(--df-border)", background: "color-mix(in srgb, var(--df-surface) 70%, transparent)", color: "var(--df-accent)" }}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{item.title}</div>
                  <div className="truncate text-[11px] font-mono" style={{ color: "var(--df-muted)" }}>{item.subtitle}</div>
                </div>
                <span className="rounded-md border px-2 py-1 text-[9px] font-mono uppercase tracking-wider" style={{ borderColor: "var(--df-border)", color: "var(--df-muted-2)" }}>{item.kind}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-t px-4 py-2 text-[10px] font-mono" style={{ borderColor: "var(--df-border)", color: "var(--df-muted-2)" }}>
          <span className="flex items-center gap-2"><Command className="h-3 w-3" /> Ctrl+K öffnen/schließen</span>
          <span className="flex items-center gap-1"><CornerDownLeft className="h-3 w-3" /> Ausführen</span>
        </div>
      </div>
    </div>
  );
}
