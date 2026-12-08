"use client"

import { CopyButton } from "@/registry/freeui/ui/copy-button"
import { cn } from "@/lib/utils"

export function CopyPromptButton({
  prompt,
  label = "Copy prompt for AI",
  className,
}: {
  prompt: string
  label?: string
  className?: string
}) {
  return (
    <CopyButton
      value={prompt}
      label={label}
      copiedLabel="Prompt copied"
      className={cn("h-9 border bg-background px-4 text-foreground hover:bg-muted", className)}
    />
  )
}
