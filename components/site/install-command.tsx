"use client"

import * as React from "react"

import { CopyButton } from "@/registry/freeui/ui/copy-button"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

const runners = {
  pnpm: "pnpm dlx shadcn@latest add",
  npm: "npx shadcn@latest add",
  yarn: "yarn dlx shadcn@latest add",
  bun: "bunx --bun shadcn@latest add",
} as const

type Runner = keyof typeof runners
const STORAGE_KEY = "freeui:package-manager"

export function InstallCommand({ url }: { url: string }) {
  const [runner, setRunner] = React.useState<Runner>("pnpm")

  React.useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved && saved in runners) setRunner(saved as Runner)
  }, [])

  function choose(next: string) {
    setRunner(next as Runner)
    window.localStorage.setItem(STORAGE_KEY, next)
  }

  const command = `${runners[runner]} ${url}`

  return (
    <div className="overflow-hidden rounded-2xl border bg-muted/50">
      <div className="flex items-center border-b px-2 py-1.5">
        <SegmentedControl
          aria-label="Package manager"
          size="sm"
          value={runner}
          onValueChange={choose}
          className="bg-transparent"
          options={Object.keys(runners).map((key) => ({ value: key, label: key }))}
        />
      </div>
      <div className="flex items-center gap-3 py-3 pr-2 pl-4 font-mono text-sm">
        <span className="text-muted-foreground select-none">$</span>
        <span className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap">{command}</span>
        <CopyButton value={command} />
      </div>
    </div>
  )
}
