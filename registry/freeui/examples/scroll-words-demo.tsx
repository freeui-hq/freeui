"use client"

import * as React from "react"

import { ScrollWords } from "@/registry/freeui/ui/scroll-words"

export default function ScrollWordsDemo() {
  const frame = React.useRef<HTMLDivElement>(null)

  return (
    <div
      ref={frame}
      tabIndex={0}
      role="region"
      aria-label="Why we built Kite"
      className="bg-background focus-visible:ring-ring/50 relative h-[24rem] w-full max-w-xl overflow-y-auto overscroll-contain rounded-2xl border outline-none focus-visible:ring-[3px]"
    >
      <div className="flex h-[55%] flex-col justify-end px-6 pb-6 sm:px-10">
        <p className="text-muted-foreground text-sm font-medium">Why we built Kite</p>
        <p className="text-muted-foreground mt-1 text-xs">Scroll inside the frame.</p>
      </div>
      <ScrollWords
        container={frame}
        className="px-6 text-xl leading-snug font-semibold tracking-tight text-pretty sm:px-10 sm:text-2xl"
      >
        Most launches slip for the same reason. Nobody can see the whole plan, so every team keeps
        its own copy and the copies drift apart. Kite puts every task, owner and date on one
        timeline that the whole company shares.
      </ScrollWords>
      <p className="text-muted-foreground px-6 pt-8 pb-48 text-sm sm:px-10">
        Hana Kim, head of launches
      </p>
    </div>
  )
}
