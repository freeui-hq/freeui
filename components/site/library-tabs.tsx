import Link from "next/link"

import { cn } from "@/lib/utils"
import { getEntries } from "@/registry/catalog"

const tabs = [
  { href: "/components", label: "Components", kind: "component" as const },
  { href: "/blocks", label: "Blocks", kind: "block" as const },
]

/** Components and Blocks share one place in the nav; this switches between them. */
export function LibraryTabs({ current }: { current: "/components" | "/blocks" }) {
  return (
    <nav aria-label="Components and blocks" className="flex w-fit gap-1 rounded-full border bg-muted/40 p-1 text-sm">
      {tabs.map((tab) => {
        const active = tab.href === current
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50",
              active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
            <span className="text-xs tabular-nums text-muted-foreground">{getEntries(tab.kind).length}</span>
          </Link>
        )
      })}
    </nav>
  )
}
