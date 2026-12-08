"use client"

import * as React from "react"

import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

export default function SegmentedControlDemo() {
  const [billing, setBilling] = React.useState("yearly")

  return (
    <div className="flex flex-col items-center gap-4">
      <SegmentedControl
        aria-label="Billing period"
        value={billing}
        onValueChange={setBilling}
        options={[
          { value: "monthly", label: "Monthly" },
          { value: "yearly", label: "Yearly", hint: "−20%" },
        ]}
      />
      <SegmentedControl
        aria-label="Layout"
        size="sm"
        options={[
          { value: "list", label: "List" },
          { value: "grid", label: "Grid" },
          { value: "board", label: "Board" },
        ]}
      />
    </div>
  )
}
