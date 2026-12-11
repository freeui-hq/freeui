"use client"

import { Panel } from "@/components/app/panel"
import { NumberTicker } from "@/components/ui/number-ticker"
import { standing } from "@/lib/finance/accounts"
import { formatMoney, formatPercent, formatRise, inThePast, tickerMoney } from "@/lib/format"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

import { COLORS, idsIn } from "./groups"

/** Net worth, and one bar of everything behind it. */
export function Standing() {
  const state = useAppState()
  const { netWorth, before, cash, investments, owed, credit } = standing(state)
  // One card can be in credit while another owes.
  const parts = [
    idsIn(state, "cash").length > 0 && { label: "Cash", color: COLORS.cash, ...cash },
    idsIn(state, "investments").length > 0 && { label: "Investments", color: COLORS.investments, ...investments },
    credit.amount > 0 && { label: "In credit", color: `color-mix(in oklab, ${COLORS.credit} 50%, var(--card))`, ...credit },
    idsIn(state, "credit").length > 0 && (owed.amount > 0 || !credit.amount) && { label: "Owed", color: COLORS.credit, ...owed },
  ].filter((part) => part !== false)
  const whole = parts.reduce((all, { share }) => all + Math.max(0, share), 0)

  return (
    <Panel title="Net worth">
      <div>
        <p className="text-4xl font-semibold tracking-tight sm:text-5xl">
          <NumberTicker value={netWorth} {...tickerMoney} />
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          <span className="font-medium text-foreground tabular-nums">
            {formatRise(before, netWorth)}
          </span>{" "}
          {inThePast(state, 1)}
        </p>
      </div>

      <div className="mt-1">
        <div aria-hidden className="flex h-4 gap-1">
          {parts
            .filter(({ amount }) => amount > 0)
            .map(({ label, color, amount }) => (
              <span
                key={label}
                className="min-w-2.5 basis-0 rounded-[3px] first:rounded-s-lg last:rounded-e-lg"
                style={{ flexGrow: amount, background: color }}
              />
            ))}
        </div>
        {/* Wide enough, and the first two start where their stretches of the bar do. What the cards come to ends where the bar does. */}
        <ul
          style={{ "--first": `${(Math.max(0, parts[0]?.share ?? 0) / (whole || 1)) * 100}%` } as React.CSSProperties}
          className="mt-4 grid gap-3 @2xl:flex @2xl:gap-1"
        >
          {parts.map(({ label, color, amount, share }) => (
            <li
              key={label}
              className={cn(
                "flex min-w-44 items-baseline justify-between gap-4 text-sm @2xl:block @2xl:first:basis-(--first)",
                label === "Investments" && "@2xl:flex-1 @2xl:first:flex-none",
                (label === "Owed" || label === "In credit") && "@2xl:not-first:ms-auto @2xl:not-first:min-w-max @2xl:not-first:shrink-0 @2xl:not-first:ps-8"
              )}
            >
              <p className="flex items-center gap-2 font-medium">
                <span aria-hidden className="size-2.5 rounded-[3px]" style={{ background: color }} />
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
