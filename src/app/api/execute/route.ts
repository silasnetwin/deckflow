import { NextResponse } from "next/server";
import { exec, execFile } from "child_process";
import type { DeckAction, MediaKey } from "@/lib/types";
import { readConfig } from "@/lib/config";

export const dynamic = "force-dynamic";

function runCommand(command: string): Promise<{ ok: boolean; message: string }> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (result: { ok: boolean; message: string }) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const child = exec(
      command,
      { windowsHide: false, timeout: 15000, shell: "cmd.exe" },
      (error, stdout, stderr) => {
        if (error) {
          // Some GUI apps return non-zero on close; if we already reported launch, ignore.
          const msg = (stderr || error.message || "Command failed").toString().slice(0, 500);
          finish({ ok: false, message: msg });
          return;
        }
        const out = (stdout || stderr || "OK").toString().trim().slice(0, 500);
        finish({ ok: true, message: out || "Command executed" });
      },
    );

    // For fire-and-forget GUI apps (calc, notepad, start ...) don't hang.
    setTimeout(() => {
      if (!settled && child.exitCode === null) {
        finish({ ok: true, message: "Launched" });
      }
    }, 800);
  });
}

const MEDIA_APPCOMMAND: Record<Exclude<MediaKey, "lock_pc">, number> = {
  play_pause: 14, // APPCOMMAND_MEDIA_PLAY_PAUSE
  next_track: 11, // APPCOMMAND_MEDIA_NEXTTRACK
  prev_track: 12, // APPCOMMAND_MEDIA_PREVIOUSTRACK
  vol_mute: 8,    // APPCOMMAND_VOLUME_MUTE
  vol_down: 9,    // APPCOMMAND_VOLUME_DOWN
  vol_up: 10,     // APPCOMMAND_VOLUME_UP
  mic_mute: 24,   // APPCOMMAND_MICROPHONE_VOLUME_MUTE
};

function runPowerShell(script: string): Promise<{ ok: boolean; message: string }> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (result: { ok: boolean; message: string }) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    execFile(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", script],
      { windowsHide: true, timeout: 8000 },
      (error, stdout, stderr) => {
        if (error) {
          finish({ ok: false, message: (stderr || error.message || "PowerShell error").toString().slice(0, 500) });
          return;
        }
        finish({ ok: true, message: (stdout || "OK").toString().trim().slice(0, 300) || "OK" });
      },
    );

    setTimeout(() => {
      if (!settled) finish({ ok: true, message: "Sent" });
    }, 2000);
  });
}

function escapeForPsSingleQuoted(value: string): string {
  return value.replace(/'/g, "''");
}

async function runHotkey(action: DeckAction): Promise<{ ok: boolean; message: string }> {
  const keys = action.hotkeyKeys?.trim();
  if (!keys) return { ok: false, message: "Missing hotkey keys" };

  // Uses Windows Forms SendKeys. Runs via PowerShell (no npm deps).
  const script =
    "Add-Type -AssemblyName System.Windows.Forms; " +
    `[System.Windows.Forms.SendKeys]::SendWait('${escapeForPsSingleQuoted(keys)}')`;

  const result = await runPowerShell(script);
  return result.ok
    ? { ok: true, message: `Hotkey sent: ${keys}` }
    : result;
}

async function executeAction(action: DeckAction, depth = 0): Promise<{ ok: boolean; message: string; status?: number }> {
  if (action.type === "command") {
    if (!action.command?.trim()) return { ok: false, message: "Missing command" };
    return runCommand(action.command);
  }

  if (action.type === "webhook") {
    return runWebhook(action);
  }

  if (action.type === "media") {
    return runMedia(action);
  }

  if (action.type === "hotkey") {
    return runHotkey(action);
  }

  if (action.type === "macro") {
    if (depth > 2) return { ok: false, message: "Macro nesting too deep" };
    const steps = action.steps ?? [];
    if (steps.length === 0) return { ok: false, message: "Macro has no steps" };
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      if (step.delayMs && step.delayMs > 0) {
        await new Promise((r) => setTimeout(r, Math.min(step.delayMs!, 10000)));
      }
      const result = await executeAction(step.action, depth + 1);
      if (!result.ok) {
        return { ok: false, message: `Macro step ${i + 1} failed: ${result.message}` };
      }
    }
    return { ok: true, message: `Macro executed (${steps.length} steps)` };
  }

  if (action.type === "stats") {
    return { ok: true, message: "Stats are polled via /api/stats" };
  }

  if (action.type === "widget") {
    return { ok: true, message: "Widget refresh handled via /api/widget" };
  }

  if (action.type === "none") {
    return { ok: true, message: "No action configured" };
  }

  return { ok: false, message: `Unknown action type: ${String((action as DeckAction).type)}` };
}

async function runMedia(action: DeckAction): Promise<{ ok: boolean; message: string }> {
  const key = action.mediaKey;
  if (!key) return { ok: false, message: "Missing media key" };

  if (key === "lock_pc") {
    return runCommand("rundll32.exe user32.dll,LockWorkStation");
  }

  const cmd = MEDIA_APPCOMMAND[key];
  if (typeof cmd !== "number") {
    return { ok: false, message: `Unknown media key: ${String(key)}` };
  }

  // Send WM_APPCOMMAND to HWND_BROADCAST (0xFFFF). Native Windows, no npm deps.
  const script =
    "Add-Type -TypeDefinition 'using System;using System.Runtime.InteropServices;public static class D{[DllImport(\"user32.dll\")]public static extern IntPtr SendMessageW(IntPtr hWnd,int Msg,IntPtr wParam,IntPtr lParam);}'; " +
    `[void][D]::SendMessageW([IntPtr]65535,0x0319,[IntPtr]65535,[IntPtr](${cmd} -shl 16))`;

  const result = await runPowerShell(script);
  if (result.ok) {
    const labels: Record<MediaKey, string> = {
      play_pause: "Play/Pause",
      next_track: "Next track",
      prev_track: "Previous track",
      vol_up: "Volume up",
      vol_down: "Volume down",
      vol_mute: "Mute toggled",
      mic_mute: "Mic mute toggled",
      lock_pc: "PC locked",
    };
    return { ok: true, message: labels[key] };
  }
  return result;
}

async function runWebhook(action: DeckAction): Promise<{ ok: boolean; message: string; status?: number }> {
  const url = action.url?.trim();
  if (!url) return { ok: false, message: "Missing URL" };

  const method = action.method === "POST" ? "POST" : "GET";
  const headers: Record<string, string> = {};
  let body: string | undefined;

  if (method === "POST" && action.body) {
    body = action.body;
    // Try to detect JSON
    try {
      JSON.parse(action.body);
      headers["Content-Type"] = "application/json";
    } catch {
      headers["Content-Type"] = "text/plain";
    }
  }

  const res = await fetch(url, {
    method,
    headers,
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });

  const text = await res.text().catch(() => "");
  return {
    ok: res.ok,
    status: res.status,
    message: `HTTP ${res.status} ${res.statusText}${text ? ` — ${text.slice(0, 200)}` : ""}`,
  };
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();

    let action = (payload.action ?? null) as DeckAction | null;

    // Support ESP32/simple clients: { "buttonId": "..." }
    if (!action && typeof payload.buttonId === "string") {
      const config = await readConfig();
      for (const page of config.pages) {
        const btn = page.buttons.find((b) => b && b.id === payload.buttonId);
        if (btn) {
          action = btn.action;
          break;
        }
      }
      if (!action) {
        return NextResponse.json({ ok: false, error: "Button not found" }, { status: 404 });
      }
    }

    // Also allow direct action payload (type at top level)
    if (!action && payload.type) {
      action = payload as DeckAction;
    }

    if (!action || !action.type) {
      return NextResponse.json({ ok: false, error: "Missing action" }, { status: 400 });
    }

    const result = await executeAction(action);
    const status = result.ok ? 200 : (action.type === "webhook" ? 502 : 500);
    return NextResponse.json(result, { status });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Execution failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
