"use client"

import { cn } from "@/lib/utils"
import { CopyButton } from "@/registry/freeui/ui/copy-button"

/** An install command on one line, ready to copy. */
export function Command({ code, className }: { code: string; className?: string }) {
  return (
    <div className={cn("flex min-w-0 items-center gap-3 rounded-xl bg-muted py-1.5 pr-1.5 pl-4 text-left font-mono text-[13px] dark:bg-tray", className)}>
      <span className="min-w-0 truncate">
        <span aria-hidden className="mr-2 text-muted-foreground">$</span>
        {code}
      </span>
      <CopyButton value={code} label="Copy" copiedLabel="Copied" className="ml-auto h-8 shrink-0 border-0 bg-transparent px-2.5 font-sans text-muted-foreground shadow-none hover:bg-accent dark:bg-transparent" />
    </div>
  )
}
