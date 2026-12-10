"use client"

import * as React from "react"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { SegmentedControl } from "@/components/ui/segmented-control"
import type { Goal } from "@/lib/finance/types"

import { GoalForm } from "./goal-form"
import { MoveForm } from "./move-form"

const TASKS = [
  { value: "add", label: "Add money" },
  { value: "take", label: "Take back" },
  { value: "change", label: "Change" },
]

/** What the dialog is open on: a goal, and what to do with it. Without a goal it makes one. */
export type Opened = {
  goal?: Goal
  task?: "add" | "take" | "change"
  /** Adding begins with as much as there is. */
  all?: boolean
}

function GoalTasks({ goal, task: first = "add", all, onDone }: Opened & { goal: Goal; onDone: () => void }) {
  const [task, setTask] = React.useState<string>(first)
  return (
    <>
      <DialogHeader className="pe-8">
        <DialogTitle>{goal.name}</DialogTitle>
        {goal.note ? <DialogDescription>{goal.note}</DialogDescription> : null}
      </DialogHeader>
      <SegmentedControl
        aria-label="What to do"
        size="sm"
        className="justify-self-start"
        options={TASKS}
        value={task}
        onValueChange={setTask}
      />
      {task === "change" ? (
        <GoalForm goal={goal} onDone={onDone} />
      ) : (
        <MoveForm key={task} goal={goal} adding={task === "add"} all={all} onDone={onDone} />
      )}
    </>
  )
}

/** Where a goal is filled, emptied, changed and deleted, and where a new one is made. */
export function GoalDialog({ opened, onClose }: { opened: Opened | null; onClose: () => void }) {
  // What was open last stays drawn while it closes.
  const [shown, setShown] = React.useState(opened)
  if (opened && opened !== shown) setShown(opened)

  /** What opened it may have gone, with a goal that was deleted, and then the focus goes to the page. */
  function keepFocus() {
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) document.getElementById("main-content")?.focus()
    })
  }

  return (
    <Dialog
      open={opened !== null}
      onOpenChange={(next) => !next && onClose()}
      onOpenChangeComplete={(open) => !open && keepFocus()}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto p-5 sm:max-w-md">
        {shown?.goal ? (
          <GoalTasks key={shown.goal.id} {...shown} goal={shown.goal} onDone={onClose} />
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>New goal</DialogTitle>
              <DialogDescription>Part of your savings, set aside for something.</DialogDescription>
            </DialogHeader>
            <GoalForm onDone={onClose} />
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
