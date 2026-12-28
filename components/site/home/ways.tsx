"use client"

import * as React from "react"

export type Way = { id: string; label: string; text: string; code: React.ReactNode }

/** The ways to install, beside the thing you would type. */
export function Ways({ ways }: { ways: Way[] }) {
  const [active, setActive] = React.useState(ways[0]!.id)

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[340px_1fr]">
      <div role="group" aria-label="Ways to install" className="flex flex-col gap-1">
        {ways.map(({ id, label, text }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === active}
            onClick={() => setActive(id)}
            className="cursor-pointer rounded-2xl p-4 text-left transition-colors outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:bg-card aria-pressed:shadow-lift"
          >
            <span className="block text-[15px] font-medium">{label}</span>
            <span className="mt-1 block text-sm leading-5 text-muted-foreground">{text}</span>
          </button>
        ))}
      </div>
      <div className="h-[400px] min-w-0 rounded-[26px] bg-tray p-[9px] shadow-lift">{ways.find(({ id }) => id === active)!.code}</div>
    </div>
  )
}
