"use client"

import * as React from "react"
import Link from "next/link"
import { notFound } from "next/navigation"

import { PageHeader } from "@/components/app/page-header"
import { Panel } from "@/components/app/panel"
import { AreaChart } from "@/components/ui/area-chart"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { CURRENCY, LOCALE } from "@/lib/config"
import { dayChange, positions, priceOf, securityAt, type Position } from "@/lib/finance/investments"
import { closeBefore, dayMove, madeSince, pricesOver, type Range } from "@/lib/finance/prices"
import type { Security } from "@/lib/finance/types"
import { formatDate, formatMoney, formatNumber, formatPercent, formatSigned } from "@/lib/format"
import { useAppState } from "@/lib/store"

import { Moved } from "./moved"

const CLASSES = { stocks: "Stocks", bonds: "Bonds", "real-estate": "Real estate" }

const RANGES: { value: Range; past: string; ago: string }[] = [
  { value: "1W", past: "Past week", ago: "a week ago" },
  { value: "1M", past: "Past month", ago: "a month ago" },
  { value: "3M", past: "Past 3 months", ago: "3 months ago" },
  { value: "6M", past: "Past 6 months", ago: "6 months ago" },
  { value: "1Y", past: "Past year", ago: "a year ago" },
]

const back = { label: "Investments", href: "/investments" }

/** One security: its price over time and, when it is owned, what it has come to. */
export function SecurityPage({ path }: { path: string }) {
  const state = useAppState()
  const security = securityAt(state, path)
  if (!security) notFound()
  return <Prices security={security} />
}

function Prices({ security }: { security: Security }) {
  const state = useAppState()
  const { symbol, name, about, assetClass, watched } = security
  const [range, setRange] = React.useState<Range>("6M")
  const { past, ago } = RANGES.find((each) => each.value === range)!
  const prices = pricesOver(state, symbol, range)
  const position = positions(state).find((each) => each.symbol === symbol)
  /** "Sep 2" or, in another year, "Dec 9, 2025". */
  const dayName = (date: string) => formatDate(date, date.slice(0, 4) === state.today.slice(0, 4) ? "short" : "full")

  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader title={name} description={`${symbol} · ${CLASSES[assetClass]} · ${about}`} back={back} />

      <div className={position ? "grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_20rem] @5xl:grid-cols-[minmax(0,1fr)_22rem]" : undefined}>
        <Panel
          title="Price"
          actions={prices && (
            <SegmentedControl
              size="sm"
              aria-label="Range"
              value={range}
              onValueChange={(next) => setRange(next as Range)}
              options={RANGES.map((each) => ({
                value: each.value,
                label: (
                  <>
                    <span aria-hidden>{each.value}</span>
                    <span className="sr-only">{each.past}</span>
                  </>
                ),
              }))}
            />
          )}
        >
          {prices ? (
            <>
              <div>
                <p className="text-4xl font-semibold tracking-tight tabular-nums">{formatMoney(priceOf(state, symbol))}</p>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  <Moved {...dayMove(state, symbol)} /> today
                </p>
              </div>
              <AreaChart
                variant="line"
                label={`Price of ${name}, ${past.toLowerCase()}`}
                series={[{ id: symbol, label: "Price", points: prices.points, color: "var(--chart-1)" }]}
                height={260}
                currency={CURRENCY}
                locale={LOCALE}
              />
              <dl className="grid grid-cols-2 gap-4 border-t pt-5 text-sm @md:grid-cols-3">
                <div className="@max-md:col-span-2">
                  <dt className="text-muted-foreground">{past}</dt>
                  <dd className="mt-1">
                    <Moved amount={prices.amount} percent={prices.percent} />
                  </dd>
                </div>
                {[
                  { term: "Highest close", point: prices.high },
                  { term: "Lowest close", point: prices.low },
                ].map(({ term, point }) => (
                  <div key={term}>
                    <dt className="text-muted-foreground">{term}</dt>
                    <dd className="mt-1">
                      <span className="font-medium tabular-nums">{formatMoney(point.value)}</span>
                      <span className="text-muted-foreground"> on {dayName(point.date)}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">There are no prices for it yet.</p>
          )}
          {position ? null : (
            <p className="border-t pt-5 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">You do not own any {name}.</span>
              {watched ? " It is on your watchlist." : null}
            </p>
          )}
        </Panel>

        {position && prices ? <Owned position={position} then={prices.points[0]!.value} ago={ago} /> : null}
      </div>

      <Others than={symbol} />
    </div>
  )
}

/** What is owned of it, what it cost, and what it would have made, bought when the range starts. */
function Owned({ position, then, ago }: { position: Position; then: number; ago: string }) {
  const state = useAppState()
  const { symbol, shares, cost, value, gain, gainPercent, weight, price } = position
  return (
    <Panel title="What you own">
      <div>
        <p className="text-3xl font-semibold tracking-tight tabular-nums">{formatMoney(value)}</p>
        <p className="mt-1.5 text-sm text-muted-foreground">
          <Moved amount={gain} percent={gainPercent} /> all time
        </p>
      </div>
      <dl className="grid gap-x-10 gap-y-3.5 text-sm @md:grid-cols-2">
        <Row term="Today">{formatSigned(madeSince(shares, closeBefore(state, symbol), price).amount)}</Row>
        <Row term="Shares">{formatNumber(shares)}</Row>
        <Row term="What they cost">{formatMoney(cost)}</Row>
        <Row term="Each, on average">{formatMoney(cost / shares)}</Row>
        <Row term="Of your portfolio" bar={weight}>
          {formatPercent(weight)}
        </Row>
      </dl>
      <div className="mt-auto border-t pt-4 text-sm">
        <p className="text-pretty text-muted-foreground">
          Had you bought them {ago}, at <span className="tabular-nums">{formatMoney(then)}</span> each
        </p>
        <Moved {...madeSince(shares, then, price)} className="mt-1 text-lg" />
      </div>
    </Panel>
  )
}

/** A figure and its name, over a bar of it when it is a fraction of something. */
function Row({ term, bar, children }: { term: string; bar?: number; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4 gap-y-2">
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="font-medium tabular-nums">{children}</dd>
      {bar === undefined ? null : (
        <dd aria-hidden className="h-1.5 basis-full overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-chart-1" style={{ width: `${bar * 100}%` }} />
        </dd>
      )}
    </div>
  )
}

/** The other securities, each the way to its page. */
function Others({ than }: { than: string }) {
  const state = useAppState()
  return (
    <section aria-label="Others">
      <h2 className="text-sm font-medium">Others</h2>
      <ul className="mt-3 grid grid-cols-2 gap-3 @xl:grid-cols-4 @5xl:grid-cols-7">
        {state.securities
          .filter(({ symbol }) => symbol !== than)
          .map(({ symbol, name }) => (
            <li key={symbol}>
              <Link
                href={`/investments/${symbol.toLowerCase()}`}
                className="flex h-full flex-col justify-between gap-2 rounded-xl border bg-card p-3.5 shadow-xs transition-colors outline-none hover:border-ring/60 focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <span className="text-sm font-medium text-pretty">{name}</span>
                <span className="flex flex-wrap justify-between gap-x-2 text-xs">
                  <span className="tabular-nums">{formatMoney(priceOf(state, symbol))}</span>
                  <Moved percent={dayChange(state, symbol)} />
                </span>
              </Link>
            </li>
          ))}
      </ul>
    </section>
  )
}

/** Holds the page's place for the moment before its security is known. */
export function SecurityPlaceholder() {
  const line = (className: string) => <span className={`block rounded-md bg-muted ${className}`} />
  return (
    <div aria-busy className="flex flex-col gap-6">
      <PageHeader title={line("h-8 w-44")} description={line("h-5 w-72")} back={back} />
      <div className="h-136 rounded-2xl border bg-card shadow-xs" />
    </div>
  )
}
