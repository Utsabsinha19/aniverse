import { NextResponse } from "next/server"
import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import { checkRateLimit } from "@/core/clients/rate-limit"
import { createClient } from "@/core/clients/supabase"

export const dynamic = "force-dynamic"

export interface WidgetConfig {
  id: string
  user_id: string
  widget_type: 'WATCH_CARD' | 'GUILD_CARD' | 'SCHEDULE_DOCK'
  theme_variant: 'CYBERPUNK' | 'MINIMAL_DARK' | 'NEON_PINK'
  custom_css?: string | null
  created_at: string
}

const SEED_WIDGETS: WidgetConfig[] = [
  {
    id: "widget-watch-01",
    user_id: "usr-demo-01",
    widget_type: "WATCH_CARD",
    theme_variant: "CYBERPUNK",
    custom_css: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "widget-guild-02",
    user_id: "usr-demo-01",
    widget_type: "GUILD_CARD",
    theme_variant: "NEON_PINK",
    custom_css: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "widget-dock-03",
    user_id: "usr-demo-01",
    widget_type: "SCHEDULE_DOCK",
    theme_variant: "MINIMAL_DARK",
    custom_css: null,
    created_at: new Date().toISOString(),
  },
]

export const GET = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon"
  const rate = await checkRateLimit(`widgets:${clientIp}`, 60, 60 * 1000)
  if (!rate.ok) {
    return apiError("Too many widget requests. Please slow down.", 429, "RATE_LIMITED")
  }

  const { searchParams } = new URL(req.url)
  const widgetType = searchParams.get("type") || "WATCH_CARD"
  const format = searchParams.get("format") || "json"

  // Attempt to fetch from database or fallback to seed widgets
  let widgets = SEED_WIDGETS
  try {
    const supabase = createClient()
    const { data } = await supabase.from('widget_configurations').select('*')
    if (data && data.length > 0) {
      widgets = data as WidgetConfig[]
    }
  } catch {
    // Supabase fallback
  }

  const matched = widgets.filter((w) => w.widget_type === widgetType)

  if (format === "html") {
    const embedHtml = `
      <div id="aniverse-widget" style="font-family: sans-serif; background: #0b0c10; color: #fff; border: 1px solid #ff2a85; border-radius: 12px; padding: 16px; max-width: 320px; box-shadow: 0 0 15px rgba(255, 42, 133, 0.3);">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
          <span style="font-size: 10px; font-weight: bold; color: #ff2a85; text-transform: uppercase; letter-spacing: 0.1em;">AniVerse Widget SDK</span>
          <span style="font-size: 10px; color: #00f0ff;">${widgetType}</span>
        </div>
        <div style="font-size: 14px; font-weight: bold; margin-bottom: 4px;">Now Playing: Cyberpunk Edgerunners</div>
        <div style="font-size: 11px; color: #aaa;">Episode 8 / 10 • In Sync with Guild</div>
        <div style="height: 4px; background: rgba(255,255,255,0.1); border-radius: 2px; margin-top: 8px; overflow: hidden;">
          <div style="width: 80%; height: 100%; background: #ff2a85;"></div>
        </div>
      </div>
    `
    return new NextResponse(embedHtml, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    })
  }

  return apiOk({
    count: matched.length,
    widgets: matched,
    sdk_version: "v11.0",
    embed_snippet: `<iframe src="https://aniverse.net/api/widgets?type=${widgetType}&format=html" width="340" height="120" frameborder="0"></iframe>`,
  })
})
