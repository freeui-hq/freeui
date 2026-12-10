"use client"

import * as React from "react"

import { NumberTicker } from "@/registry/freeui/ui/number-ticker"

export default function NumberTickerDemo() {
  const [value, setValue] = React.useState(12480)

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-col items-center gap-1">
        <p className="text-sm text-muted-foreground">Installs this week</p>
        <NumberTicker value={value} from={0} className="text-6xl font-semibold tracking-tight" />
      </div>
      <div className="flex gap-2">
        {[1, 250, 9000].map((step) => (
          <button
            key={step}
            type="button"
            suppressHydrationWarning
            onClick={() => setValue((v) => v + step)}
            className="h-8 rounded-full border px-3 text-sm font-medium transition-colors hover:bg-muted"
          >
            +{step.toLocaleString("en-US")}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setValue(12480)}
          className="h-8 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          Reset
        </button>
      </div>
    </div>
  )
}
