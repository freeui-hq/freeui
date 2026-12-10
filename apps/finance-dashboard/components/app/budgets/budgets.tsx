"use client"

import * as React from "react"

import { MonthSwitcher } from "@/components/app/month-switcher"
import { PageHeader } from "@/components/app/page-header"
import { Button } from "@/components/ui/button"
import { monthAsked, useAddress } from "@/lib/address"
import type { Spending } from "@/lib/categories"
import { firstMonth } from "@/lib/finance/planning"
import { thisMonth } from "@/lib/finance/spending"
import { useAppState } from "@/lib/store"

import { CategoryList } from "./category-list"
import { CategorySheet } from "./category-sheet"
import { LimitsDialog } from "./limits-dialog"
import { MonthTotal } from "./month-total"

/** What a month may spend, all together and by category, against what it has. */
export function Budgets() {
  const state = useAppState()
  const [asked, ask] = useAddress()
  const now = thisMonth(state)
  const month = monthAsked(asked, firstMonth(state), now) ?? now
  const [opened, setOpened] = React.useState<{ category: Spending } | "limits" | null>(null)
  const close = () => setOpened(null)

  // Next.js keeps a page that is left, so what was open would still be open on the way back.
  React.useLayoutEffect(() => () => setOpened(null), [])

  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader
        title="Budgets"
        description="What is left to spend, and on what."
        actions={
          <>
            <MonthSwitcher
              month={month}
              first={firstMonth(state)}
              last={now}
              onChange={(next) => ask({ month: next === now ? null : next })}
            />
            <Button size="lg" variant="outline" onClick={() => setOpened("limits")}>
              Change limits
            </Button>
          </>
        }
      />
      <MonthTotal month={month} />
      <CategoryList month={month} onOpen={(category) => setOpened({ category })} />
      <CategorySheet category={opened && opened !== "limits" ? opened.category : null} month={month} onClose={close} />
      <LimitsDialog open={opened === "limits"} onClose={close} />
    </div>
  )
}
