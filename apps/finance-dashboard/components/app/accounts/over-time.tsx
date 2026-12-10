"use client"

import * as React from "react"

import { Panel } from "@/components/app/panel"
import { AreaChart } from "@/components/ui/area-chart"
import { CURRENCY, LOCALE } from "@/lib/config"
import { lastMonths } from "@/lib/finance/accounts"
import { balanceHistory, netWorthHistory } from "@/lib/finance/balances"
import { cents } from "@/lib/finance/money"
import { formatSigned } from "@/lib/format"
import { useStore } from "@/lib/store"

import { COLORS, idsIn } from "./groups"
import { RangeControl, rangeInWords } from "./range"

/** Cash, investments and net worth, day by day. */
export function OverTime() {
  const transactions = useStore("transactions")
  const [months, setMonths] = React.useState(12)
  const series = [
    { id: "net-worth", label: "Net worth", color: "var(--foreground)", history: netWorthHistory(transactions) },
    { id: "investments", label: "Investments", color: COLORS.investments, history: balanceHistory(transactions, idsIn("investments")) },
    { id: "cash", label: "Cash", color: COLORS.cash, history: balanceHistory(transactions, idsIn("cash")) },
  ].map(({ history, ...line }) => ({ ...line, points: lastMonths(history, months) }))

  return (
    <Panel
      title="Over time"
      description={`The past ${rangeInWords(months)}`}
      actions={<RangeControl months={months} onChange={setMonths} from={3} />}
    >
      {/* Lines far apart look flat next to each other, so the legend says how far each one moved. */}
      <ul className="grid grid-cols-3 gap-4">
        {series.map(({ id, label, color, points }) => (
          <li key={id} className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span aria-hidden className="h-0.5 w-3 shrink-0 rounded-full" style={{ background: color }} />
              {label}
            </p>
            <p className="mt-0.5 text-sm font-medium tabular-nums">
              {formatSigned(cents((points.at(-1)?.value ?? 0) - (points[0]?.value ?? 0)))}
            </p>
          </li>
        ))}
      </ul>
      <AreaChart
        series={series}
        variant="line"
        legend={false}
        label={`Net worth, investments and cash over the past ${rangeInWords(months)}`}
        height={264}
        currency={CURRENCY}
        locale={LOCALE}
      />
    </Panel>
  )
}
