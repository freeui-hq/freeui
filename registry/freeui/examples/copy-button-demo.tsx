import { CopyButton } from "@/registry/freeui/ui/copy-button"

const command = "npx shadcn@latest add https://freeui.dev/r/marquee.json"

export default function CopyButtonDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <div className="flex w-full items-center gap-2 rounded-full border bg-background py-1 pr-1 pl-4 font-mono text-sm shadow-xs">
        <span className="text-muted-foreground select-none">$</span>
        <span className="min-w-0 flex-1 truncate">{command}</span>
        <CopyButton value={command} />
      </div>
      <CopyButton value="WELCOME-2026" label="Copy coupon" copiedLabel="Coupon copied" className="border" />
    </div>
  )
}
