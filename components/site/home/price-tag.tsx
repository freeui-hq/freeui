"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { PeelSticker } from "@/registry/freeui/ui/peel-sticker"

const face = "flex size-full flex-col justify-between p-8 text-left"
const figure = "block text-[clamp(84px,9vw,132px)] leading-[0.9] font-medium tracking-[-0.06em]"

/** What a UI kit costs, on a sticker that comes off. What is under it is what this one costs. */
export function PriceTag({ className }: { className?: string }) {
  const [peeled, setPeeled] = React.useState(false)

  return (
    <PeelSticker
      peeled={peeled}
      onPeeledChange={setPeeled}
      peelLabel="Peel off the old price"
      className={cn("rounded-[20px]", className)}
      sticker={
        <div className={cn(face, "bg-linear-to-b from-white to-neutral-300 text-neutral-950")}>
          <span className="text-[15px] font-medium">What a UI kit costs</span>
          <span>
            <span className={figure}>$249</span>
            <span className="mt-4 block text-[15px]">Peel it off from the corner.</span>
          </span>
        </div>
      }
    >
      <div className={cn(face, "rounded-[inherit] bg-black/45 text-white inset-ring inset-ring-white/25 backdrop-blur-xl")}>
        <span className="text-[15px] font-medium">What FreeUI costs</span>
        <span>
          <span className={figure}>$0</span>
          <button
            type="button"
            tabIndex={peeled ? 0 : -1}
            onClick={() => setPeeled(false)}
            className="mt-3 h-6 cursor-pointer rounded text-[15px] underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Stick it back
          </button>
        </span>
      </div>
    </PeelSticker>
  )
}
