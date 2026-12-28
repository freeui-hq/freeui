"use client"

import * as React from "react"
import Link from "next/link"

import { isBare, Piece } from "@/components/site/home/pieces"
import { Tabs } from "@/components/site/home/tabs"
import { cn } from "@/lib/utils"

export type PieceGroup = { id: string; label: string; columns: { name: string; title: string; href: string }[][] }

/** A handful of pieces to try at a time, each with the way to its code. */
export function PickOne({ groups }: { groups: PieceGroup[] }) {
  const [active, setActive] = React.useState(groups[0]!.id)
  const group = groups.find(({ id }) => id === active)!

  return (
    <div className="flex flex-col items-center gap-12">
      <Tabs label="Kinds of piece" items={groups} value={active} onChange={setActive} />
      {/* Fixed columns: the pieces change height as they work, and in a flowing layout they would swap places. */}
      <div className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {group.columns.map((column, index) => (
          <div key={active + index} className="flex min-w-0 flex-col gap-4 sm:max-lg:last:col-span-2 sm:max-lg:last:flex-row sm:max-lg:last:items-start sm:max-lg:last:*:flex-1">
            {column.map(({ name, title, href }) => (
              <div key={name} data-home-piece className="min-w-0 rounded-[22px] bg-card p-2 shadow-lift">
                <div className={cn("flex min-h-44 items-center justify-center overflow-hidden rounded-[15px] bg-well", isBare(name) ? "px-5 py-9" : "p-4")}>
                  <Piece name={name} />
                </div>
                <div className="flex items-center justify-between gap-3 px-3 pt-3 pb-1.5 text-sm">
                  <span className="font-medium">{title}</span>
                  <Link href={href} className="rounded text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50">
                    Get the code<span className="sr-only"> for {title}</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
