"use client"

import { CategoryMark } from "@/components/app/category-mark"
import { openDialog } from "@/lib/dialogs"
import type { Transaction } from "@/lib/finance/types"
import { ago, formatMoney, formatSigned } from "@/lib/format"
import { useStore } from "@/lib/store"
import { cn } from "@/lib/utils"

/** A transaction in a list, as a button that opens it. `dated` adds its day, where no heading says it. */
export function TransactionRow({ transaction: t, dated = false }: { transaction: Transaction; dated?: boolean }) {
  const today = useStore("today")
  const note = t.status === "pending" ? "Pending" : dated ? ago(t.date, today) : null
  return (
    <button
      type="button"
      onClick={() => openDialog({ kind: "transaction", transaction: t })}
      className="flex w-full items-center gap-3.5 rounded-xl px-2.5 py-2.5 text-start transition-colors outline-none hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <CategoryMark category={t.category} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{t.description}</span>
        <span className="block truncate text-xs text-muted-foreground">{t.category}</span>
      </span>
      <span className="shrink-0 text-end">
        <span className={cn("block text-sm tabular-nums", t.amount > 0 && "font-medium text-positive")}>
          {t.amount > 0 ? formatSigned(t.amount) : formatMoney(t.amount)}
        </span>
        {note ? <span className="block text-xs text-muted-foreground">{note}</span> : null}
      </span>
    </button>
  )
}
