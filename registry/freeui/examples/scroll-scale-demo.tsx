"use client"

import * as React from "react"

import { ScrollScale } from "@/registry/freeui/ui/scroll-scale"

export default function ScrollScaleDemo() {
  const frame = React.useRef<HTMLDivElement>(null)

  return (
    <div
      ref={frame}
      tabIndex={0}
      role="region"
      aria-label="Kite product page"
      className="bg-background focus-visible:ring-ring/50 relative h-[26rem] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-2xl border outline-none focus-visible:ring-[3px]"
    >
      <section className="flex min-h-[70%] flex-col items-center justify-center px-6 py-10 text-center">
        <p className="text-muted-foreground text-sm font-medium">Kite 3.0</p>
        <h3 className="mt-2 max-w-sm text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          See the whole launch at a glance.
        </h3>
        <p className="text-muted-foreground mt-3 max-w-xs text-sm text-pretty">
          Scroll inside the frame to open up the view.
        </p>
      </section>

      <ScrollScale container={frame} from={0.82} radius={28}>
        <div className="bg-muted relative aspect-[4/3] sm:aspect-video">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: 'url("/images/covers/kite-sky.webp")' }}
          />
          <div className="bg-background/90 text-foreground absolute bottom-4 left-4 rounded-lg px-3 py-2 shadow-sm">
            <p className="text-sm font-medium">Launch view</p>
            <p className="text-muted-foreground text-xs">
              Every task, owner and date on one screen.
            </p>
          </div>
        </div>
      </ScrollScale>

      <section className="px-6 py-10 sm:px-10">
        <h4 className="text-lg font-semibold tracking-tight">One plan, every team</h4>
        <p className="text-muted-foreground mt-2 max-w-md text-sm text-pretty">
          Marketing, support and engineering work from the same timeline. Move the launch date and
          every task after it moves with it.
        </p>
      </section>
    </div>
  )
}
