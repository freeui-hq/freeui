"use client"

import * as React from "react"

import { MixSlider, type Mix } from "@/registry/freeui/ui/mix-slider"

const KINDS = [
  { id: "news", label: "Product news" },
  { id: "guides", label: "Guides" },
  { id: "stories", label: "Customer stories" },
  { id: "team", label: "Behind the scenes" },
]

const PLAN: Mix = { news: 35, guides: 30, stories: 20, team: 15 }

export default function MixSliderDemo() {
  const [mix, setMix] = React.useState<Mix>({ news: 40, guides: 30, stories: 20, team: 10 })

  return (
    <div className="w-full max-w-2xl rounded-2xl border bg-card p-5 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 sm:p-6">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="text-sm">
          <p className="font-medium">Content in December</p>
          <p className="mt-0.5 text-muted-foreground">The thin bar is the mix we planned.</p>
        </div>
        <button
          type="button"
          onClick={() => setMix(PLAN)}
          className="relative h-8 rounded-lg border bg-background px-3 text-sm font-medium shadow-xs outline-none transition-colors hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.75"
        >
          Match the plan
        </button>
      </div>
      <MixSlider label="Content in December" parts={KINDS} value={mix} onValueChange={setMix} target={PLAN} />
    </div>
  )
}
