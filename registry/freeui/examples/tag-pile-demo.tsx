"use client"

import * as React from "react"

import { TagPile } from "@/registry/freeui/ui/tag-pile"

const SKILLS = [
  "Identity", "Web design", "Packaging", "Type", "Signage", "Motion", "Print", "Naming", "Photography", "Books", "Icons", "Exhibitions",
]
const LOOKS = [
  "bg-primary text-primary-foreground border-transparent",
  "bg-card text-card-foreground",
  "bg-foreground text-background border-transparent",
  "bg-muted text-foreground border-transparent",
]

export default function TagPileDemo() {
  const [round, setRound] = React.useState(0)

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4">
      <TagPile
        key={round}
        aria-label="What we do"
        items={SKILLS.map((name, i) => ({ id: name, content: name, className: LOOKS[(i * 3 + (i >> 2)) % LOOKS.length] }))}
        className="rounded-2xl border p-4"
      />
      <button
        type="button"
        onClick={() => setRound(round + 1)}
        className="bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-ring/50 inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] motion-reduce:hidden pointer-coarse:h-11"
      >
        Tidy up and drop again
      </button>
    </div>
  )
}
