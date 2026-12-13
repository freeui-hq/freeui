"use client"

import * as React from "react"

import { SplitText } from "@/registry/freeui/ui/split-text"

const presets = ["rise", "fade", "blur", "mask"] as const

export default function SplitTextDemo() {
  const [preset, setPreset] = React.useState<(typeof presets)[number]>("mask")
  const [run, setRun] = React.useState(0)

  return (
    <div className="flex max-w-xl flex-col items-center gap-6 text-center">
      <SplitText
        key={`${preset}-${run}`}
        preset={preset}
        className="text-4xl font-semibold tracking-tight text-balance"
      >
        Every launch, on one calm timeline.
      </SplitText>
      <div role="group" aria-label="Entrance" className="flex flex-wrap justify-center gap-1">
        {presets.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={preset === p}
            onClick={() => {
              setPreset(p)
              setRun((r) => r + 1)
            }}
            className="h-8 rounded-full px-3 text-sm font-medium text-muted-foreground capitalize transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:bg-muted aria-pressed:text-foreground"
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  )
}
