"use client"

import * as React from "react"

import { Panel } from "@/components/app/panel"
import { AreaChart } from "@/components/ui/area-chart"
import { NumberTicker } from "@/components/ui/number-ticker"
import { CURRENCY, LOCALE } from "@/lib/config"
import { historyOf, lastMonths } from "@/lib/finance/accounts"
import { cents, changeBetween } from "@/lib/finance/money"
import type { Account } from "@/lib/finance/types"
import { formatChange, formatSigned, tickerMoney } from "@/lib/format"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

import { RangeControl, rangeInWords } from "./range"

const TITLES: Record<Account["kind"], string> = { checking: "Balance", savings: "Balance", credit: "Owed", brokerage: "Value" }

/** What an account holds, and how that came about. */
export function Balance({ account }: { account: Account }) {
  const state = useAppState()
  const history = historyOf(state, account)
  const [months, setMonths] = React.useState(3)
  const points = lastMonths(history, months)
  const first = points[0]?.value ?? 0
  const now = points.at(-1)?.value ?? 0

  const owes = account.kind === "credit"
  const title = owes && now < 0 ? "In credit" : TITLES[account.kind]

  return (
    <Panel title={title} actions={<RangeControl months={months} onChange={setMonths} />}>
      <div>
        <p className={cn("text-4xl font-semibold tracking-tight", !owes && now < 0 && "text-destructive")}>
          <NumberTicker value={owes ? Math.abs(now) : now} {...tickerMoney} />
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          <span className="font-medium text-foreground tabular-nums">
            {formatSigned(cents(now - first))}
            {/* From one side of zero to the other is no percentage. */}
            {first * now > 0 ? ` (${formatChange(changeBetween(first, now))})` : ""}
          </span>{" "}
          in the past {rangeInWords(months)}
        </p>
      </div>
      <AreaChart
        series={[{ id: account.id, label: TITLES[account.kind], points }]}
        // Down to zero shows how much there is. A portfolio hardly moves at that scale, so its line fits the chart instead.
        variant={account.kind === "brokerage" ? "line" : "area"}
        label={`${account.name} over the past ${rangeInWords(months)}`}
        height={260}
        currency={CURRENCY}
        locale={LOCALE}
      />
    </Panel>
  )
}
