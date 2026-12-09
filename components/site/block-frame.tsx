"use client"

import * as React from "react"
import { ExternalLink } from "lucide-react"

import { cn } from "@/lib/utils"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

/** The viewport width each option renders at. Desktop is never narrower than the lg breakpoint. */
const widths = { desktop: 1024, tablet: 768, phone: 390 } as const

/**
 * Blocks preview in an iframe, so their breakpoints respond to the chosen width, not the docs layout.
 * The iframe renders at that width and is scaled down when the column is narrower, so Desktop shows
 * the desktop layout. The frame grows to fit its content, unless `fixedHeight` is set: then the page
 * scrolls inside it.
 */
export function BlockFrame({
  name,
  title,
  code,
  fixedHeight,
}: {
  name: string
  title: string
  code: React.ReactNode
  fixedHeight?: number
}) {
  const [tab, setTab] = React.useState("preview")
  const [width, setWidth] = React.useState<keyof typeof widths>("desktop")
  const [measured, setHeight] = React.useState(640)
  const [available, setAvailable] = React.useState<number | null>(null)
  const column = React.useRef<HTMLDivElement>(null)
  const defaulted = React.useRef(false)

  React.useEffect(() => {
    if (fixedHeight) return
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return
      // Match the sender by its path: WebKit stops reporting event.source as the frame's
      // contentWindow after the first message, so an identity check drops every resize.
      const data = event.data as { type?: string; height?: number; path?: string }
      if (data?.type !== "freeui:height" || data.path?.replace(/\/$/, "") !== `/view/${name}`) return
      if (typeof data.height === "number") setHeight(Math.ceil(data.height))
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [fixedHeight, name])

  // Read the column width before paint, then follow it. On first mount, a column too narrow to show
  // the desktop layout legibly (under 60% scale) starts on Phone instead.
  React.useLayoutEffect(() => {
    const el = column.current
    if (!el) return
    if (!defaulted.current && el.clientWidth < widths.desktop * 0.6) setWidth("phone")
    defaulted.current = true
    setAvailable(el.clientWidth)
    const observer = new ResizeObserver(() => setAvailable(el.clientWidth))
    observer.observe(el)
    return () => observer.disconnect()
  }, [tab])

  const viewport = width === "desktop" ? Math.max(widths.desktop, available ?? 0) : widths[width]
  const scale = available ? Math.min(1, available / viewport) : 1
  const frameHeight = fixedHeight ? fixedHeight / scale : measured

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          aria-label="Show preview or code"
          size="sm"
          value={tab}
          onValueChange={setTab}
          options={[
            { value: "preview", label: "Preview" },
            { value: "code", label: "Code" },
          ]}
        />
        <div className="flex flex-wrap items-center gap-2">
          {tab === "preview" ? (
            <SegmentedControl
              aria-label="Preview width"
              size="sm"
              value={width}
              onValueChange={(v) => setWidth(v as keyof typeof widths)}
              options={[
                { value: "desktop", label: "Desktop" },
                { value: "tablet", label: "Tablet" },
                { value: "phone", label: "Phone" },
              ]}
            />
          ) : null}
          <a
            href={`/view/${name}`}
            target="_blank"
            rel="noopener"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-muted px-3 text-xs font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:px-3.5"
          >
            <ExternalLink aria-hidden className="size-3.5" />
            <span className="sr-only sm:not-sr-only">Open in new tab</span>
          </a>
        </div>
      </div>
      {tab === "preview" ? (
        <div className="overflow-hidden rounded-2xl border bg-muted/40 p-0 sm:p-2">
          <div ref={column}>
            <div
              className={cn(
                "mx-auto overflow-hidden rounded-xl bg-background",
                width !== "desktop" && "shadow-sm ring-1 ring-border"
              )}
              style={available ? { width: viewport * scale, height: frameHeight * scale } : undefined}
            >
              <iframe
                src={`/view/${name}`}
                title={`${title} preview`}
                loading="lazy"
                className="block origin-top-left border-0 bg-background"
                style={
                  available
                    ? { width: viewport, height: frameHeight, transform: scale < 1 ? `scale(${scale})` : undefined }
                    : { width: "100%", height: frameHeight }
                }
              />
            </div>
          </div>
        </div>
      ) : (
        code
      )}
    </div>
  )
}
