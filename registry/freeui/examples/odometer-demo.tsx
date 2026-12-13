"use client"

import * as React from "react"

import { Odometer } from "@/registry/freeui/ui/odometer"

const START = 1284

export default function OdometerDemo() {
  const [value, setValue] = React.useState(START)

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-col items-center gap-1">
        <p className="text-sm text-muted-foreground">Tasks closed this quarter</p>
        <Odometer value={value} className="text-6xl font-semibold tracking-tight" />
      </div>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        All time
        <Odometer
          value={value + 40000}
          variant="cells"
          format={{ minimumIntegerDigits: 6, useGrouping: false }}
          className="text-lg font-medium text-foreground"
        />
      </p>
      <div className="flex gap-2">
        {[1, 18, 250].map((step) => (
          <button
            key={step}
            type="button"
            onClick={() => setValue((v) => v + step)}
            className="h-8 rounded-full border px-3 text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            +{step}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setValue(START)}
          className="h-8 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          Reset
        </button>
      </div>
    </div>
  )
}
