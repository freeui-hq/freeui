"use client"

import * as React from "react"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { openDialog } from "@/lib/dialogs"
import { KEPT } from "@/lib/finance/reports"
import { layStreams, type Flow } from "@/lib/finance/streams"

import { BASIN, GOOD, Ribbon, Water, WATER } from "./streams"

const flows = (...amounts: number[]): Flow[] => amounts.map((amount, i) => ({ id: String(i), label: "", amount }))

/** Nobody's money, to show how it will run. */
const { sources, uses } = layStreams(flows(30, 12), [{ ...flows(14)[0]!, id: KEPT }, ...flows(0, 10, 8, 5, 3, 2).slice(1)], BASIN)

/** The reports before there is anything to report: the streams, with nothing in them yet. */
export function NoReports() {
  const id = React.useId()
  return (
    <section aria-labelledby={`${id}-title`} className="sea min-w-0 overflow-hidden rounded-3xl">
      <div className="p-6 sm:p-9">
        <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight text-balance sm:text-4xl">
          Nothing has come in or gone out yet
        </h2>
        <p className="mt-2.5 max-w-md text-pretty text-muted-foreground">
          Add what you are paid and what you spend, and see here where it comes from, and what becomes of it.
        </p>
        <Button size="lg" className="mt-6" onClick={() => openDialog({ kind: "transaction" })}>
          <Plus data-icon="inline-start" /> Add a transaction
        </Button>
      </div>
      <svg
        aria-hidden
        viewBox={`0 0 ${BASIN.width} ${BASIN.height}`}
        preserveAspectRatio="none"
        className="block h-60 w-full opacity-55 sm:h-96"
      >
        <defs>
          <Water id={`${id}-water`} colour={WATER} opacity={0.5} />
          <Water id={`${id}-kept`} colour={GOOD} opacity={0.8} />
        </defs>
        {[...sources, ...uses].map((stream) => (
          <Ribbon key={stream.shape} stream={stream} water={`${id}-${stream.id === KEPT ? "kept" : "water"}`} />
        ))}
      </svg>
    </section>
  )
}
