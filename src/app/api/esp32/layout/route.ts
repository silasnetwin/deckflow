import { NextResponse } from "next/server";
import { readConfig } from "@/lib/config";
import { LAYOUT_SLOTS } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = await readConfig();
  const activePage = config.pages.find((p) => p.id === config.activePageId) ?? config.pages[0];
  const slots = LAYOUT_SLOTS["3x2"].slots; // ESP32 target is always 3x2

  const buttons = (activePage?.buttons ?? []).slice(0, slots).map((btn, index) => {
    if (!btn) {
      return {
        slot: index,
        id: null,
        label: "",
        icon: "",
        color: "#1A1A1A",
        size: "1x1",
        type: "none",
      };
    }
    return {
      slot: index,
      id: btn.id,
      label: btn.label,
      sublabel: btn.sublabel ?? "",
      icon: btn.icon,
      color: btn.color,
      size: btn.size,
      type: btn.action.type,
      // Include action details so the ESP32 can act locally or display them.
      // For command/webhook the ESP32 can trigger via POST /api/execute { "buttonId": "<id>" }.
      action:
        btn.action.type === "webhook"
          ? { type: "webhook", method: btn.action.method ?? "GET", url: btn.action.url ?? "" }
          : btn.action.type === "command"
            ? { type: "command", command: btn.action.command ?? "" }
            : btn.action.type === "media"
              ? { type: "media", mediaKey: btn.action.mediaKey ?? "" }
              : btn.action.type === "widget"
                ? { type: "widget", widgetType: btn.action.widgetType ?? "" }
                : { type: btn.action.type },
    };
  });

  return NextResponse.json({
    name: config.name,
    page: activePage?.name ?? "Main",
    pageId: activePage?.id ?? null,
    layout: "3x2",
    cols: 3,
    rows: 2,
    buttons,
  });
}
