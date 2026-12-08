"use client"

import * as React from "react"

import { HoldButton } from "@/registry/freeui/ui/hold-button"

export default function HoldButtonDemo() {
  const [log, setLog] = React.useState("Nothing deleted yet.")

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <HoldButton variant="destructive" confirmedLabel="Deleted" onConfirm={() => setLog("Launch deleted.")}>
          Hold to delete launch
        </HoldButton>
        <HoldButton confirmedLabel="Published" duration={900} onConfirm={() => setLog("Launch page published.")}>
          Hold to publish
        </HoldButton>
      </div>
      <p className="text-sm text-muted-foreground">{log}</p>
    </div>
  )
}
