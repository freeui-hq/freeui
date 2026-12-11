"use client"

import * as React from "react"

import { Panel } from "@/components/app/panel"
import { amountOf } from "@/components/app/bills/standing"
import { ViewAll } from "@/components/app/view-all"
import { cardPayment, creditUsed, interestThisYear, investmentGains, moved } from "@/lib/finance/accounts"
import { accountName } from "@/lib/finance/balances"
import { firstMonth } from "@/lib/finance/planning"
import { lastMonth, thisMonth } from "@/lib/finance/spending"
import type { Account } from "@/lib/finance/types"
import { formatChange, formatDate, formatMoney, formatPercent, formatRate, formatSigned, formatWhole } from "@/lib/format"
import { transactionsPath } from "@/lib/paths"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

import { Bar } from "./bar"
import { COLORS } from "./groups"

/** What this month has done to an account so far. */
export function ThisMonth({ account }: { account: Account }) {
  const state = useAppState()
  const month = thisMonth(state)
  return (
    <Panel
      title={`${formatDate(month, "month")} so far`}
      actions={
        account.kind === "brokerage" ? null : (
          <ViewAll href={transactionsPath({ account: account.id, month })} what={`of ${formatDate(month, "month")}'s transactions`} />
        )
      }
    >
      {account.kind === "brokerage" ? <Gains account={account} /> : <InAndOut account={account} />}
      {account.rate && interestThisYear(state, account) > 0 ? <Interest account={account} rate={account.rate} /> : null}
      {account.kind === "credit" ? <Credit account={account} /> : null}
    </Panel>
  )
}

const Figures = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <dl className={cn("flex flex-col gap-4 text-sm", className)}>{children}</dl>
)

/** A figure with its name before it, and under it what puts it in proportion. */
function Figure({ label, note, children }: { label: string; note?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1">
      <dt>{label}</dt>
      <dd className="font-medium tabular-nums">{children}</dd>
      {note ? <dd className="col-span-2 text-xs text-muted-foreground">{note}</dd> : null}
    </div>
  )
}

const IN = { way: "in", color: "var(--positive)" } as const
const OUT = { way: "out", color: "var(--chart-1)" } as const

/** Money in and money out, on one scale. */
function InAndOut({ account }: { account: Account }) {
  const state = useAppState()
  const now = moved(state, account)
  const before = moved(state, account, lastMonth(state))
  const began = firstMonth(state)
  const most = Math.max(now.in, now.out)
  const ways =
    account.kind === "credit"
      ? [{ ...OUT, label: "Spent" }, { ...IN, label: "Paid off" }]
      : [{ ...IN, label: "In" }, { ...OUT, label: "Out" }]
  return (
    <Figures>
      {ways.map(({ way, label, color }) => (
        <Figure
          key={way}
          label={label}
          note={
            <>
              <Bar value={most ? now[way] / most : 0} color={color} className="my-2" />
              {began < thisMonth(state) ? (
                <>
                  <span className="tabular-nums">{formatMoney(before[way])}</span> in all of{" "}
                  {formatDate(lastMonth(state), "month")}
                </>
              ) : null}
            </>
          }
        >
          {formatMoney(now[way])}
        </Figure>
      ))}
    </Figures>
  )
}

function Interest({ account, rate }: { account: Account; rate: number }) {
  const state = useAppState()
  return (
    <Figures className="border-t pt-5">
      <Figure
        label={`Interest in ${state.today.slice(0, 4)}`}
        note={
          <>
            At <span className="tabular-nums">{formatRate(rate)}</span> a year, paid on the last day of the month
          </>
        }
      >
        {formatMoney(interestThisYear(state, account))}
      </Figure>
    </Figures>
  )
}

function Credit({ account }: { account: Account }) {
  const state = useAppState()
  const { owed, credit, limit, left, used } = creditUsed(state, account)
  const payment = cardPayment(state, account)
  if (!limit && !credit && !payment) return null
  return (
    <Figures className="border-t pt-5">
      {limit > 0 ? (
        <Figure
          label="Used"
          note={
            <>
              <Bar value={used} color={COLORS.credit} className="my-2" />
              <span className="tabular-nums">{formatPercent(used)}</span> of its{" "}
              <span className="tabular-nums">{formatWhole(limit)}</span> limit, so{" "}
              <span className="tabular-nums">{formatMoney(left)}</span> is left
            </>
          }
        >
          {formatMoney(owed)}
        </Figure>
      ) : null}
      {credit > 0 ? (
        <Figure label="In credit" note="It was paid more than it owed.">
          {formatMoney(credit)}
        </Figure>
      ) : null}
      {payment ? (
        <Figure
          label={payment.paidBy ? `Paid on ${formatDate(payment.paidBy.date)}` : `Due on ${formatDate(payment.due)}`}
          note={
            payment.paidBy
              ? payment.next && `The next payment is on ${formatDate(payment.next)}.`
              : `${payment.recurring.autopay ? "It pays itself" : "You pay it"} from ${accountName(state, payment.recurring.account)}.`
          }
        >
          {amountOf(payment)}
        </Figure>
      ) : null}
    </Figures>
  )
}

/** What the market has done. */
function Gains({ account }: { account: Account }) {
  const state = useAppState()
  const { month, total, cost } = investmentGains(state, account)
  return (
    <Figures>
      <Figure
        label="This month"
        note={
          <>
            <span className="tabular-nums">{formatChange(month.change)}</span> since {formatDate(lastMonth(state), "month")}
          </>
        }
      >
        {formatSigned(month.amount)}
      </Figure>
      <Figure
        label="Since you bought"
        note={
          <>
            <span className="tabular-nums">{formatChange(total.change)}</span> on the{" "}
            <span className="tabular-nums">{formatMoney(cost)}</span> it cost
          </>
        }
      >
        {formatSigned(total.amount)}
      </Figure>
    </Figures>
  )
}
