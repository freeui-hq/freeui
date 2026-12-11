"use client"

import Link from "next/link"

import { CategoryMark } from "@/components/app/category-mark"
import { Panel } from "@/components/app/panel"
import { places, type Period } from "@/lib/finance/reports"
import { formatMoney } from "@/lib/format"
import { transactionsPath } from "@/lib/paths"
import { useStore } from "@/lib/store"

/** The shops, cafés and trips that took the most, each the way to what was bought there. */
export function TopPlaces({ period }: { period: Period }) {
  const top = places(useStore("transactions"), period).slice(0, 6)
  const most = top[0]?.amount ?? 1
  return (
    <Panel title="Where you go most" description="Bills and subscriptions aside.">
      {top.length ? (
        <ol className="-mx-2.5 -mb-2 flex flex-col">
          {top.map((place) => (
            <li key={place.name}>
              <Link
                href={transactionsPath({ name: place.name, ...period })}
                className="flex items-center gap-3.5 rounded-xl px-2.5 py-2 transition-colors outline-none hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <CategoryMark category={place.category} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-4 text-sm">
                    <span className="truncate font-medium">{place.name}</span>
                    <span className="shrink-0 tabular-nums">{formatMoney(place.amount)}</span>
                  </span>
                  <span className="mt-1.5 flex items-center gap-4">
                    <span aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <span className="block h-full rounded-full bg-chart-1" style={{ width: `${(place.amount / most) * 100}%` }} />
                    </span>
                    <span className="w-14 shrink-0 text-end text-xs text-muted-foreground tabular-nums">
                      {place.count === 1 ? "1 visit" : `${place.count} visits`}
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-muted-foreground">Nowhere yet.</p>
      )}
    </Panel>
  )
}
