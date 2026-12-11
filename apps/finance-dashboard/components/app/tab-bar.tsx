"use client"

import Link from "next/link"
import { Gauge, Landmark, LayoutGrid, Plus, ReceiptText } from "lucide-react"

import { openDialog } from "@/lib/dialogs"
import { cn } from "@/lib/utils"

const TABS = [
  { label: "Overview", href: "/", icon: LayoutGrid },
  { label: "Transactions", href: "/transactions", icon: ReceiptText },
  { label: "Accounts", href: "/accounts", icon: Landmark },
  { label: "Budgets", href: "/budgets", icon: Gauge },
]

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

/**
 * The pages people open most, and adding a transaction, within a thumb's reach on a phone. The
 * menu at the top has the rest.
 */
export function TabBar({ current }: { current: string }) {
  const tab = ({ label, href, icon: Icon }: (typeof TABS)[number]) => {
    const here = href === current
    return (
      <Link
        key={href}
        href={href}
        aria-current={here ? "page" : undefined}
        className={cn(
          "flex h-14 flex-col items-center justify-center gap-1 rounded-xl text-[0.6875rem] font-medium transition-colors",
          focusRing,
          here ? "text-accent-foreground" : "text-muted-foreground"
        )}
      >
        <Icon aria-hidden className="size-5" strokeWidth={here ? 2.25 : 1.75} />
        {label}
      </Link>
    )
  }

  return (
    <nav
      aria-label="Shortcuts"
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden print:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-center px-1">
        {TABS.slice(0, 2).map(tab)}
        <button
          type="button"
          onClick={() => openDialog({ kind: "transaction" })}
          className={cn(
            "mx-auto grid size-11 place-items-center rounded-full bg-primary text-primary-foreground shadow-md transition-transform active:scale-95",
            focusRing
          )}
        >
          <Plus aria-hidden className="size-5" strokeWidth={2.25} />
          <span className="sr-only">Add a transaction</span>
        </button>
        {TABS.slice(2).map(tab)}
      </div>
    </nav>
  )
}
