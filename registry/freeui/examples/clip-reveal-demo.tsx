"use client"

import * as React from "react"

import { ClipReveal } from "@/registry/freeui/ui/clip-reveal"

export default function ClipRevealDemo() {
  // A new key mounts a fresh reveal, so the wipe can be watched again.
  const [round, setRound] = React.useState(0)

  return (
    <figure className="flex w-full max-w-md flex-col gap-3">
      <ClipReveal key={round} direction="up" className="bg-muted aspect-[4/3] rounded-2xl">
        <div
          className="size-full bg-cover bg-center"
          style={{ backgroundImage: 'url("/images/covers/snowy-ridge.webp")' }}
        />
      </ClipReveal>
      <figcaption className="flex items-center justify-between gap-4 text-sm">
        <span className="text-muted-foreground">The Kite offsite, Monday at 8:00</span>
        <button
          type="button"
          onClick={() => setRound((value) => value + 1)}
          className="hover:bg-accent focus-visible:ring-ring/50 rounded-md border px-2.5 py-1 text-xs font-medium outline-none focus-visible:ring-[3px]"
        >
          Replay
        </button>
      </figcaption>
    </figure>
  )
}
