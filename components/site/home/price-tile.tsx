"use client"

import * as React from "react"

import { NumberTicker } from "@/registry/freeui/ui/number-ticker"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

export function PriceTile() {
  const [period, setPeriod] = React.useState("yearly")

  return (
    <div className="flex flex-col items-center gap-3">
      <SegmentedControl
        aria-label="Billing period"
        size="sm"
        value={period}
        onValueChange={setPeriod}
        options={[
          { value: "monthly", label: "Monthly" },
          { value: "yearly", label: "Yearly", hint: "−20%" },
        ]}
      />
      <p className="flex items-baseline gap-1.5">
        <NumberTicker
          value={period === "yearly" ? 19 : 24}
          format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          className="text-4xl font-semibold tracking-tight"
        />
        <span className="text-sm text-muted-foreground">/ month</span>
      </p>
    </div>
  )
}
