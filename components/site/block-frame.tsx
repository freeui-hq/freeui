"use client"

import * as React from "react"
import { ExternalLink } from "lucide-react"

import { cn } from "@/lib/utils"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

const widths = { desktop: "100%", tablet: "768px", phone: "390px" } as const

/**
 * Blocks preview in an iframe, so their breakpoints respond to the chosen width, not the docs layout.
 * The frame grows to fit its content, unless `fixedHeight` is set: then the page scrolls inside it.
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
  const height = fixedHeight ?? measured
  const frame = React.useRef<HTMLIFrameElement>(null)

  React.useEffect(() => {
    if (fixedHeight) return
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return
      if (event.source !== frame.current?.contentWindow) return
      const data = event.data as { type?: string; height?: number }
      if (data?.type === "freeui:height" && typeof data.height === "number") setHeight(Math.ceil(data.height))
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [fixedHeight])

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
          <iframe
            ref={frame}
            src={`/view/${name}`}
            title={`${title} preview`}
            loading="lazy"
            className={cn(
              "mx-auto block rounded-xl border-0 bg-background transition-[width] duration-300 ease-out",
              width !== "desktop" && "shadow-sm ring-1 ring-border"
            )}
            style={{ width: widths[width], height, maxWidth: "100%" }}
          />
        </div>
      ) : (
        code
      )}
    </div>
  )
}
