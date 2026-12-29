"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { PeelSticker } from "@/registry/freeui/ui/peel-sticker"

const note = "flex size-full flex-col justify-between p-5 text-left text-[15px] leading-snug font-medium"

/** What FreeUI costs, readable at a glance, and a sticker that answers the next question. */
export function PriceTag({ className }: { className?: string }) {
  const [peeled, setPeeled] = React.useState(false)

  return (
    <div className={cn("relative flex flex-col justify-between rounded-[20px] bg-black/45 p-7 text-white inset-ring inset-ring-white/25 backdrop-blur-xl sm:p-8", className)}>
      <PeelSticker
        peeled={peeled}
        onPeeledChange={setPeeled}
        peelLabel="Peel off the question about a Pro plan"
        className="h-28 w-60 shrink-0 rotate-3 self-end rounded-2xl"
        sticker={
          <div className={cn(note, "bg-linear-to-b from-white to-neutral-300 text-neutral-950")}>
            <span className="text-lg">Where is the Pro plan?</span>
            <span className="font-normal">Peel to find out.</span>
          </div>
        }
      >
        <div className={cn(note, "rounded-[inherit] bg-black/40 inset-ring inset-ring-white/20")}>
          <span className="text-lg">There isn’t one.</span>
          <button
            type="button"
            tabIndex={peeled ? 0 : -1}
            onClick={() => setPeeled(false)}
            className="h-6 w-fit cursor-pointer rounded font-normal underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Stick it back
          </button>
        </div>
      </PeelSticker>
      <p>
        <span className="block text-[15px] font-medium">FreeUI costs</span>
        <span className="mt-3 block text-[clamp(112px,12vw,168px)] leading-[0.85] font-medium tracking-[-0.06em]">$0</span>
        <span className="mt-5 block text-[15px]">For everything on this site.</span>
      </p>
    </div>
  )
}
