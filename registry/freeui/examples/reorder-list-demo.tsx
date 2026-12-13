"use client"

import * as React from "react"

import { ReorderList } from "@/registry/freeui/ui/reorder-list"

const steps = [
  { id: "check-in", title: "Team check-in", owner: "Hana", time: "9:00" },
  { id: "status", title: "Turn on the status page", owner: "Jonas", time: "9:30" },
  { id: "post", title: "Publish the launch post", owner: "Amara", time: "10:00" },
  { id: "email", title: "Send the email to the waitlist", owner: "Priya", time: "10:15" },
  { id: "support", title: "Watch support replies", owner: "Mateo", time: "10:30" },
]

type Step = (typeof steps)[number]

export default function ReorderListDemo() {
  const [order, setOrder] = React.useState<Step[]>(steps)

  return (
    <div className="w-full max-w-sm">
      <p id="run-of-show" className="mb-3 text-sm font-medium">
        Launch day, in order
      </p>
      <ReorderList
        aria-labelledby="run-of-show"
        values={order}
        onReorder={setOrder}
        getKey={(step) => step.id}
        getLabel={(step) => step.title}
        className="gap-1.5"
      >
        {(step, index) => (
          <div className="flex items-center gap-3 text-sm">
            <span className="text-muted-foreground w-4 shrink-0 text-right text-xs tabular-nums">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1 truncate font-medium">{step.title}</span>
            <span className="text-muted-foreground shrink-0 text-xs">{step.owner}</span>
          </div>
        )}
      </ReorderList>
    </div>
  )
}
