"use client"

import * as React from "react"

import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

export type AiPanelTab = { value: string; label: string; caption: string; content: React.ReactNode }

export function AiPanel({ tabs }: { tabs: AiPanelTab[] }) {
  const [active, setActive] = React.useState(tabs[0]!.value)
  const tab = tabs.find((t) => t.value === active) ?? tabs[0]!

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <SegmentedControl
        aria-label="Ways to install"
        className="self-start"
        value={active}
        onValueChange={setActive}
        options={tabs.map((t) => ({ value: t.value, label: t.label }))}
      />
      <p className="max-w-xl text-sm text-muted-foreground">{tab.caption}</p>
      <div className="min-w-0">{tab.content}</div>
    </div>
  )
}
