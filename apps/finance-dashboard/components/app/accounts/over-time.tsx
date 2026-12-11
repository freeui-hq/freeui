"use client"

import * as React from "react"

import { Panel } from "@/components/app/panel"
import { AreaChart } from "@/components/ui/area-chart"
import { CURRENCY, LOCALE } from "@/lib/config"
import { lastMonths } from "@/lib/finance/accounts"
import { balanceHistory, netWorthHistory } from "@/lib/finance/balances"
import { cents } from "@/lib/finance/money"
import { leastRange } from "@/lib/finance/waterline"
import { formatSigned, inThePast } from "@/lib/format"
import { useAppState } from "@/lib/store"

import { COLORS, idsIn } from "./groups"
import { RangeControl } from "./range"

/** As tall as the accounts beside it, 62px each, but not so tall that it is mostly air. */
const asTallAs = (accounts: number) => Math.min(480, 264 + 62 * Math.max(0, accounts - 4))

/** Net worth day by day and, where it is made of more than one of them, cash and investments. */
export function OverTime() {
  const state = useAppState()
  const [months, setMonths] = React.useState(12)
  const [cash, investments] = [idsIn(state, "cash"), idsIn(state, "investments")]
  const isAll = (ids: string[]) => ids.length === state.accounts.length
  const series = [
    { id: "net-worth", label: "Net worth", color: "var(--foreground)", history: netWorthHistory(state) },
    ...(investments.length && !isAll(investments)
      ? [{ id: "investments", label: "Investments", color: COLORS.investments, history: balanceHistory(state, investments) }]
      : []),
    ...(cash.length && !isAll(cash)
      ? [{ id: "cash", label: "Cash", color: COLORS.cash, history: balanceHistory(state, cash) }]
      : []),
  ].map(({ history, ...line }) => ({ ...line, points: lastMonths(history, months) }))

  return (
    <Panel
      title="Over time"
      description={`Change ${inThePast(state, months)}`}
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
        minRange={leastRange(series.flatMap(({ points }) => points.map(({ value }) => value)))}
        legend={false}
        label={`${series.map(({ label }) => label).join(", ")} ${inThePast(state, months)}`}
        height={asTallAs(state.accounts.length)}
        currency={CURRENCY}
        locale={LOCALE}
      />
    </Panel>
  )
}
