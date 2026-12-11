import * as React from "react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** What a page says while there is nothing on it: what will be there, and the one thing to do next. */
export function Empty({
  drawing,
  title,
  action,
  className,
  children,
}: {
  drawing: React.ReactNode
  title: string
  action: React.ReactNode
  className?: string
  /** What will be there. */
  children: React.ReactNode
}) {
  const id = React.useId()
  return (
    <section
      aria-labelledby={id}
      className={cn("flex flex-col items-center gap-6 rounded-2xl border bg-card px-5 py-12 text-center shadow-xs", className)}
    >
      {drawing}
      <div className="max-w-sm">
        <h2 id={id} className="text-lg font-semibold tracking-tight">
          {title}
        </h2>
        <p className="mt-1.5 text-sm text-pretty text-muted-foreground">{children}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">{action}</div>
    </section>
  )
}

/** A swell from one side to the other, and how far down it is, how high it rises and how clearly it shows. */
const SWELLS = [
  { y: 8, rise: 8, opacity: 0.8 },
  { y: 20, rise: 6, opacity: 0.4 },
  { y: 32, rise: 4, opacity: 0.2 },
].map(({ y, rise, opacity }) => ({ opacity, d: `M0,${y}q30,${-rise} 60,0t60,0t60,0t60,0` }))

/** Three things that will be on a page, afloat on calm water. */
export function Afloat({ icons }: { icons: [LucideIcon, LucideIcon, LucideIcon] }) {
  return (
    <div aria-hidden className="relative w-60 mask-x-from-75%">
      <div className="flex items-end justify-center gap-4">
        {icons.map((Icon, i) => (
          <span
            key={i}
            className="grid size-11 place-items-center rounded-full bg-accent text-accent-foreground nth-2:mb-2 nth-2:size-14 [&_svg]:size-5 nth-2:[&_svg]:size-6"
          >
            <Icon strokeWidth={1.75} />
          </span>
        ))}
      </div>
      {/* They stand in it a little, so the water is in front. */}
      <svg viewBox="0 0 240 48" className="relative -mt-4 w-full" fill="none">
        <path d={`${SWELLS[0]!.d}V48H0Z`} className="fill-card" />
        {SWELLS.map(({ d, opacity }) => (
          <path key={d} d={d} stroke="var(--chart-1)" strokeWidth={2} strokeOpacity={opacity} />
        ))}
      </svg>
    </div>
  )
}
