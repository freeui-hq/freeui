"use client"

import { cn } from "@/lib/utils"
import { isBare, Piece } from "@/components/site/home/pieces"

/**
 * The columns that come up from the edge of the first screen. The outer ones run off the page, and
 * the ones marked `under` lie in the fade, so those are there to be seen, not to be used.
 */
const COLUMNS: { top: number; pieces: string[]; show?: string; off?: boolean; under?: boolean }[] = [
  { top: 90, pieces: ["donut-chart", "file-folder"], show: "max-lg:hidden", off: true },
  { top: 26, pieces: ["prompt-composer", "mix-slider"], show: "max-lg:hidden" },
  { top: 64, pieces: ["usage-meter", "wheel-picker"], show: "max-sm:hidden", under: true },
  { top: 0, pieces: ["agent-steps", "otp-field"] },
  { top: 44, pieces: ["bar-chart", "hold-button"], show: "max-sm:hidden", under: true },
  { top: 14, pieces: ["wallet-stack", "swipe-stack"], show: "max-lg:hidden", off: true },
]

export function Shelf() {
  return (
    <div className="relative h-[480px] overflow-clip sm:h-[620px] sm:[mask-image:linear-gradient(90deg,transparent,#000_9%,#000_91%,transparent)]">
      <div className="absolute left-1/2 flex w-[calc(100vw-40px)] -translate-x-1/2 items-start gap-4 pt-2 sm:w-[940px] lg:w-[1880px]">
        {COLUMNS.map(({ top, pieces, show, off, under }, i) => (
          <div
            key={i}
            inert={off}
            className={cn("flex min-w-0 flex-1 flex-col gap-4 motion-safe:animate-rise", show)}
            style={{ marginTop: top, animationDelay: `${Math.abs(i - 2.5) * 90}ms` }}
          >
            {pieces.map((name, row) => (
              <div key={name} inert={under && row > 0} className={cn("min-w-0", isBare(name) && "overflow-hidden rounded-[20px] bg-card p-6 shadow-lift")}>
                <Piece name={name} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-linear-to-t from-background via-background/70 to-transparent backdrop-blur-[5px] [mask-image:linear-gradient(transparent,#000_70%)]" />
    </div>
  )
}
