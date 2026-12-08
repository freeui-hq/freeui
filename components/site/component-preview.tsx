"use client"

import * as React from "react"
import { RotateCcw } from "lucide-react"

import { cn } from "@/lib/utils"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

export function ComponentPreview({
  preview,
  code,
  height = 320,
  className,
}: {
  preview: React.ReactNode
  code: React.ReactNode
  height?: number
  className?: string
}) {
  const [tab, setTab] = React.useState("preview")
  const [run, setRun] = React.useState(0)

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center justify-between gap-2">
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
        {tab === "preview" ? (
          <button
            type="button"
            onClick={() => setRun((n) => n + 1)}
            className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            Replay
          </button>
        ) : null}
      </div>
      {tab === "preview" ? (
        <div
          key={run}
          className="relative isolate flex items-center justify-center overflow-hidden rounded-2xl border bg-background px-6 py-12 sm:px-10"
          style={{ minHeight: height }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 opacity-60 [background-image:radial-gradient(color-mix(in_oklch,var(--foreground)_10%,transparent)_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_at_center,#000,transparent_75%)]"
          />
          {preview}
        </div>
      ) : (
        code
      )}
    </div>
  )
}
