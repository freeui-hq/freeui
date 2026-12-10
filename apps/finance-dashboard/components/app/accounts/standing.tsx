"use client"

import { Panel } from "@/components/app/panel"
import { NumberTicker } from "@/components/ui/number-ticker"
import { standing } from "@/lib/finance/accounts"
import { cents, changeBetween } from "@/lib/finance/money"
import { formatChange, formatMoney, formatPercent, formatSigned, tickerMoney } from "@/lib/format"
import { useAppState } from "@/lib/store"

import { COLORS } from "./groups"

/** Net worth, and one bar of everything behind it. */
export function Standing() {
  const state = useAppState()
  const { netWorth, before, cash, investments, owed, credit } = standing(state)
  const cards = owed.amount || !credit.amount ? { label: "Owed", ...owed } : { label: "In credit", ...credit }
  const parts = [
    { id: "cash", label: "Cash", ...cash },
    { id: "investments", label: "Investments", ...investments },
    { id: "credit", ...cards },
  ] as const

  return (
    <Panel title="Net worth">
      <div>
        <p className="text-4xl font-semibold tracking-tight sm:text-5xl">
          <NumberTicker value={netWorth} {...tickerMoney} />
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          <span className="font-medium text-foreground tabular-nums">
            {formatSigned(cents(netWorth - before))} ({formatChange(changeBetween(before, netWorth))})
          </span>{" "}
          in the past month
        </p>
      </div>

      <div className="mt-1">
        <div aria-hidden className="flex h-4 gap-1">
          {parts
            .filter(({ amount }) => amount > 0)
            .map(({ id, amount }) => (
              <span
                key={id}
                className="min-w-2.5 basis-0 rounded-[3px] first:rounded-s-lg last:rounded-e-lg"
                style={{ flexGrow: amount, background: COLORS[id] }}
              />
            ))}
        </div>
        {/* Wide enough, and each part's figures start where its stretch of the bar does. What is owed ends where the bar does. */}
        <ul
          style={{ "--parts": `minmax(11rem,${Math.max(0, cash.share)}fr) minmax(22rem,${investments.share + cards.share}fr)` } as React.CSSProperties}
          className="mt-4 grid gap-3 @2xl:grid-cols-(--parts) @2xl:gap-1 @2xl:*:row-start-1 @2xl:*:nth-2:col-start-2 @2xl:*:nth-3:col-start-2 @2xl:*:nth-3:justify-self-end"
        >
          {parts.map(({ id, label, amount, share }) => (
            <li key={id} className="flex items-baseline justify-between gap-4 text-sm @2xl:block">
              <p className="flex items-center gap-2 font-medium">
                <span aria-hidden className="size-2.5 rounded-[3px]" style={{ background: COLORS[id] }} />
                {label}
              </p>
              <p className="text-end @2xl:mt-1 @2xl:text-start">
                <span className="text-lg font-semibold tracking-tight tabular-nums">{formatMoney(amount)}</span>
                <span className="block text-muted-foreground">
                  {amount < 0 ? (
                    "Overdrawn"
                  ) : (
                    <>
                      <span className="tabular-nums">{formatPercent(share)}</span> of what you have
                    </>
                  )}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}
