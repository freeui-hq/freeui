"use client"

import * as React from "react"

import { AnimatedCheckbox } from "@/registry/freeui/ui/animated-checkbox"

const TASKS = [
  "Publish the changelog",
  "Email the beta testers",
  "Post the announcement",
  "Watch support until 17:00",
]

export default function AnimatedCheckboxDemo() {
  const [done, setDone] = React.useState([true, true, false, false])
  const count = done.filter(Boolean).length

  return (
    <div className="w-full max-w-xs rounded-2xl border bg-card p-5 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 pointer-coarse:py-2">
      <AnimatedCheckbox
        label={
          <span className="flex justify-between gap-4">
            <span className="font-medium">Launch day</span>
            <span className="text-muted-foreground tabular-nums">
              {count} of {TASKS.length}
            </span>
          </span>
        }
        checked={count === TASKS.length}
        indeterminate={count > 0 && count < TASKS.length}
        onCheckedChange={(checked) => setDone(TASKS.map(() => checked))}
      />
      <ul className="mt-4 flex flex-col gap-3 border-t pt-4 pointer-coarse:mt-0 pointer-coarse:gap-0 pointer-coarse:pt-0">
        {TASKS.map((task, index) => (
          <li key={task}>
            <AnimatedCheckbox
              label={task}
              strike
              checked={done[index]}
              onCheckedChange={(checked) => setDone(done.map((was, at) => (at === index ? checked : was)))}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
