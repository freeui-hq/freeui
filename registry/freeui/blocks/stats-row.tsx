import type { ComponentProps, CSSProperties } from "react"

import { cn } from "@/lib/utils"

export type StatsRowStat = {
  /** The figure as it should read, such as "41,000", "1 in 12" or "3 days". */
  value: string
  label: string
  /** Where the figure comes from, so a reader can check it. */
  source?: string
}

export interface StatsRowProps extends Omit<ComponentProps<"section">, "title"> {
  title?: string
  description?: string
  stats?: StatsRowStat[]
}

// Sample figures about a made-up product, each with where it would come from: pass your own, with
// their real sources, or leave the section out.
const STATS: StatsRowStat[] = [
  { value: "41,000", label: "launches planned in Kite", source: "Counted in the product, since March 2024." },
  { value: "3 days", label: "from the first task to the launch page", source: "Median across launches in 2026." },
  { value: "1 in 12", label: "launches moved their date", source: "Down from one in four in a team's first quarter." },
]

/**
 * Figures set still in a ruled row, each with what it counts and where it comes from. Nothing rolls
 * or counts up: the numbers are there when the page is.
 */
export function StatsRow({
  title = "Launches in numbers",
  description = "Counted in Kite itself, and each figure says where it comes from.",
  stats = STATS,
  className,
  ...props
}: StatsRowProps) {
  return (
    <section data-slot="stats-row" className={cn("py-24", className)} {...props}>
      <div className="mx-auto max-w-6xl px-6">
        {title ? (
          <div className="mb-12 max-w-2xl">
            <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">{title}</h2>
            {description ? <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p> : null}
          </div>
        ) : null}
        <dl
          className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-[repeat(var(--stats),minmax(0,1fr))]"
          style={{ "--stats": Math.min(Math.max(stats.length, 1), 4) } as CSSProperties}
        >
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col border-t py-6">
              <dt className="mt-3 font-medium text-pretty">{stat.label}</dt>
              <dd className="order-first text-5xl font-medium tracking-[-0.035em] tabular-nums">{stat.value}</dd>
              {stat.source ? <dd className="mt-1 text-sm text-pretty text-muted-foreground">{stat.source}</dd> : null}
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
