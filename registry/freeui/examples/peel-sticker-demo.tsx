"use client"

import * as React from "react"

import { PeelSticker } from "@/registry/freeui/ui/peel-sticker"

export default function PeelStickerDemo() {
  const [peeled, setPeeled] = React.useState(false)

  return (
    <div className="flex flex-col items-center gap-6">
      <PeelSticker
        peeled={peeled}
        onPeeledChange={setPeeled}
        peelLabel="Peel off the old price"
        sticker={
          <div className="bg-primary text-primary-foreground flex size-full flex-col justify-between p-6">
            <span className="text-sm font-medium">Pro plan</span>
            <span>
              <span className="block text-5xl font-semibold tracking-tight">$49</span>
              <span className="mt-1 block text-sm">per seat, per month</span>
            </span>
          </div>
        }
        className="h-52 w-72"
      >
        <div className="bg-card text-card-foreground flex size-full flex-col justify-between rounded-[inherit] border p-6">
          <span className="text-muted-foreground text-sm font-medium">The real price</span>
          <span>
            <span className="block text-5xl font-semibold tracking-tight">$0</span>
            <span className="text-muted-foreground mt-1 block text-sm">for everyone, for good</span>
          </span>
        </div>
      </PeelSticker>
      <button
        type="button"
        disabled={!peeled}
        onClick={() => setPeeled(false)}
        className="bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-ring/50 inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-[opacity,background-color] outline-none focus-visible:ring-[3px] disabled:opacity-0 pointer-coarse:h-11"
      >
        Stick it back
      </button>
    </div>
  )
}
