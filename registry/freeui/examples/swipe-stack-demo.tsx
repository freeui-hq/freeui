"use client"

import * as React from "react"

import { SwipeStack, type SwipeDirection } from "@/registry/freeui/ui/swipe-stack"

const ideas = [
  {
    id: "waitlist",
    title: "Open the waitlist a week early",
    owner: "Hana",
    detail: "Gives support time to answer the first questions.",
  },
  {
    id: "video",
    title: "Record a two-minute walkthrough",
    owner: "Jonas",
    detail: "One take, from a new board to a shared timeline.",
  },
  {
    id: "pricing",
    title: "Launch with annual pricing only",
    owner: "Freya",
    detail: "Simpler page, but monthly buyers would wait.",
  },
  {
    id: "partners",
    title: "Ask three partners to post on the day",
    owner: "Kofi",
    detail: "Each has a list that matches our first users.",
  },
  {
    id: "docs",
    title: "Rewrite the getting started guide",
    owner: "Amara",
    detail: "The current one still shows last year's menus.",
  },
]

export default function SwipeStackDemo() {
  const [round, setRound] = React.useState(0)
  const [kept, setKept] = React.useState<string[]>([])

  function handleSwipe(id: string, direction: SwipeDirection) {
    if (direction === "right") setKept((current) => [...current, id])
  }

  return (
    <div className="w-full max-w-72">
      <SwipeStack
        key={round}
        cards={ideas.map((idea) => ({
          id: idea.id,
          label: idea.title,
          content: (
            <div className="flex h-40 flex-col justify-between p-5">
              <p className="text-muted-foreground text-xs">Launch idea · {idea.owner}</p>
              <div className="flex flex-col gap-1">
                <p className="font-medium text-balance">{idea.title}</p>
                <p className="text-muted-foreground text-sm text-pretty">{idea.detail}</p>
              </div>
            </div>
          ),
        }))}
        onSwipe={handleSwipe}
        empty={
          <div className="flex flex-col items-center gap-3">
            <p>
              You kept {kept.length} of {ideas.length} ideas.
            </p>
            <button
              type="button"
              onClick={() => {
                setKept([])
                setRound((current) => current + 1)
              }}
              className="bg-background text-foreground hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-ring/50 h-8 rounded-full border px-3 text-xs font-medium outline-none focus-visible:ring-[3px]"
            >
              Start over
            </button>
          </div>
        }
      />
    </div>
  )
}
