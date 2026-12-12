import { NextResponse } from "next/server";
import type { DeckAction } from "@/lib/types";

export const dynamic = "force-dynamic";

function getByPath(obj: unknown, path: string): unknown {
  if (!path.trim()) return obj;
  const parts = path.split(".").map((p) => p.trim()).filter(Boolean);
  let cur: unknown = obj;
  for (const part of parts) {
    if (cur == null) return undefined;
    if (Array.isArray(cur)) {
      const idx = Number(part);
      cur = Number.isFinite(idx) ? cur[idx] : undefined;
    } else if (typeof cur === "object") {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return cur;
}

function formatValue(v: unknown): string {
  if (v == null) return "—";
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : v.toFixed(2);
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "string") return v;
  try { return JSON.stringify(v).slice(0, 80); } catch { return String(v); }
}

async function pingWidget(action: DeckAction) {
  const url = action.pingUrl?.trim() || action.url?.trim();
  if (!url) return { ok: false, error: "Missing URL" };
  const target = url.startsWith("http://") || url.startsWith("https://") ? url : `https://${url}`;
  const started = Date.now();
  try {
    let res = await fetch(target, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(7000), redirect: "follow" });
    // Some servers reject HEAD
    if (!res.ok && (res.status === 405 || res.status === 403)) {
      res = await fetch(target, { method: "GET", cache: "no-store", signal: AbortSignal.timeout(7000), redirect: "follow" });
    }
    const ms = Date.now() - started;
    const online = res.status < 500;
    return {
      ok: true,
      widget: "ping",
      online,
      status: res.status,
      ms,
      label: online ? `ONLINE (${ms}ms)` : `HTTP ${res.status}`,
      url: target,
    };
  } catch {
    const ms = Date.now() - started;
    return { ok: true, widget: "ping", online: false, ms, label: "OFFLINE", url: target };
  }
}

function weatherCodeLabel(code: number): string {
  if (code === 0) return "Klar";
  if (code <= 2) return "Wolkig";
  if (code === 3) return "Bedeckt";
  if (code === 45 || code === 48) return "Nebel";
  if (code >= 51 && code <= 57) return "Niesel";
  if (code >= 61 && code <= 67) return "Regen";
  if (code >= 71 && code <= 77) return "Schnee";
  if (code >= 80 && code <= 82) return "Schauer";
  if (code >= 85 && code <= 86) return "Schneeschauer";
  if (code === 95) return "Gewitter";
  if (code >= 96) return "Gewitter";
  return "Wetter";
}

async function weatherWidget(action: DeckAction) {
  const city = action.weatherCity?.trim() || "Berlin";
  // Geocode
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=de&format=json`;
  const geoRes = await fetch(geoUrl, { cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!geoRes.ok) return { ok: false, error: "Geocoding fehlgeschlagen" };
  const geo = await geoRes.json();
  const place = geo?.results?.[0];
  if (!place) return { ok: false, error: `Stadt nicht gefunden: ${city}` };

  const lat = place.latitude;
  const lon = place.longitude;
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`;
  const wRes = await fetch(weatherUrl, { cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!wRes.ok) return { ok: false, error: "Wetter-API fehlgeschlagen" };
  const w = await wRes.json();
  const temp = w?.current?.temperature_2m;
  const code = w?.current?.weather_code;
  const condition = typeof code === "number" ? weatherCodeLabel(code) : "Wetter";
  const tempStr = typeof temp === "number" ? `${Math.round(temp)}°C` : "—";
  return {
    ok: true,
    widget: "weather",
    city: place.name ?? city,
    temp,
    condition,
    label: `${tempStr} · ${condition}`,
  };
}

async function cryptoWidget(action: DeckAction) {
  const id = (action.cryptoId?.trim() || "bitcoin").toLowerCase();
  const vs = (action.cryptoVs?.trim() || "eur").toLowerCase();
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(id)}&vs_currencies=${encodeURIComponent(vs)}&include_24hr_change=true`;
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!res.ok) return { ok: false, error: `CoinGecko Fehler (${res.status})` };
  const data = await res.json();
  const entry = data?.[id];
  if (!entry || typeof entry[vs] !== "number") return { ok: false, error: `Coin nicht gefunden: ${id}` };
  const price = entry[vs] as number;
  const change = typeof entry[`${vs}_24h_change`] === "number" ? (entry[`${vs}_24h_change`] as number) : null;
  const priceStr = price >= 1
    ? price.toLocaleString("de-DE", { style: "currency", currency: vs.toUpperCase(), maximumFractionDigits: 2 })
    : `${price.toFixed(4)} ${vs.toUpperCase()}`;
  const changeStr = change == null ? "" : `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`;
  return {
    ok: true,
    widget: "crypto",
    id,
    vs,
    price,
    change24h: change,
    label: priceStr,
    changeLabel: changeStr,
  };
}

async function jsonValueWidget(action: DeckAction) {
  const url = action.jsonUrl?.trim();
  if (!url) return { ok: false, error: "Missing JSON URL" };
  const target = url.startsWith("http://") || url.startsWith("https://") ? url : `https://${url}`;
  const res = await fetch(target, { cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
  const data = await res.json();
  const value = action.jsonPath ? getByPath(data, action.jsonPath) : data;
  return {
    ok: true,
    widget: "json_value",
    value,
    label: formatValue(value),
    path: action.jsonPath ?? "",
  };
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const action = (payload.action ?? payload) as DeckAction;
    const type = action?.widgetType;

    if (!type) return NextResponse.json({ ok: false, error: "Missing widgetType" }, { status: 400 });

    if (type === "ping") return NextResponse.json(await pingWidget(action));
    if (type === "weather") return NextResponse.json(await weatherWidget(action));
    if (type === "crypto") return NextResponse.json(await cryptoWidget(action));
    if (type === "json_value") return NextResponse.json(await jsonValueWidget(action));

    return NextResponse.json({ ok: false, error: `Unknown widget type: ${String(type)}` }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Widget request failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
