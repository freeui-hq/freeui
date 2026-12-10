"use client"

import * as React from "react"
import { Plus } from "lucide-react"

import { PageHeader } from "@/components/app/page-header"
import { Button } from "@/components/ui/button"
import { progressOf } from "@/lib/finance/planning"
import { useStore } from "@/lib/store"

import { GoalCard } from "./goal-card"
import { GoalDialog, type Opened } from "./goal-dialog"
import { Porthole } from "./porthole"
import { SharedOut } from "./shared-out"

/** What the savings are for: how they are shared out, and how far each goal has come. */
export function Goals() {
  const goals = useStore("goals")
  const [opened, setOpened] = React.useState<Opened | null>(null)
  const newGoal = () => setOpened({})

  // Next.js keeps a page that is left, so a dialog left open would still be open on the way back.
  React.useLayoutEffect(() => () => setOpened(null), [])

  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader
        title="Goals"
        description="What your savings are for."
        actions={
          <Button size="lg" onClick={newGoal}>
            <Plus data-icon="inline-start" /> New goal
          </Button>
        }
      />
      <SharedOut
        onGive={(goal) => setOpened({ goal, all: true })}
        onTake={(goal) => setOpened({ goal, task: "take" })}
        onNew={newGoal}
      />
      {goals.length ? (
        <ul aria-label="Goals" className="grid gap-4 @4xl:grid-cols-2">
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onOpen={() => setOpened({ goal, task: progressOf(goal) < 1 ? "add" : "take" })}
            />
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-5 rounded-2xl border bg-card px-5 py-12 text-center shadow-xs">
          <Porthole value={0} className="w-32" />
          <div>
            <p className="font-medium">No goals yet</p>
            <p className="mt-1 text-sm text-muted-foreground">A goal sets part of your savings aside for something.</p>
          </div>
          <Button size="lg" onClick={newGoal}>
            Make your first
          </Button>
        </div>
      )}
      <GoalDialog opened={opened} onClose={() => setOpened(null)} />
    </div>
  )
}
