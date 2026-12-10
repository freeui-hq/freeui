"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { NumberTicker } from "@/components/ui/number-ticker"
import { flowsIn, KEPT, shareKept, totalsIn, type Period } from "@/lib/finance/reports"
import { fold, layStreams, type Stream } from "@/lib/finance/streams"
import { formatMoney, formatPercent, moneyOptions } from "@/lib/format"
import { useStore } from "@/lib/store"
import { cn } from "@/lib/utils"

import { periodName } from "./period"
import { useTapOutside } from "./use-tap-outside"

/** The water the streams run through, in px. Its width stretches to the panel's. */
const BASIN = {
  width: 1000,
  height: 460,
  meet: 300,
  // Room for a label of two lines on the left and of one on the right.
  sources: { room: 40, gap: 12 },
  uses: { room: 22, gap: 8 },
}
const WATER = "var(--chart-1)"
/** The colour of what is kept, and of what comes out of what there was. */
const SUN = "var(--warm)"
const EASE = [0.22, 1, 0.36, 1] as const

/**
 * The period's money as water: what came in runs together and parts into what it became, each
 * stream as wide as its amount. Point at one, tap it or reach it with the keyboard, and the others
 * fade. In a narrow panel the streams are bars.
 */
export function Streams({ period }: { period: Period }) {
  const id = React.useId()
  const reduce = useReducedMotion()
  const transactions = useStore("transactions")
  const basin = React.useRef<HTMLDivElement>(null)
  const [pointed, setPointed] = React.useState<string | null>(null)
  const [picked, setPicked] = React.useState<string | null>(null)
  useTapOutside(basin, picked !== null, () => setPicked(null))

  const { income, spending, kept } = totalsIn(transactions, period)
  const rate = shareKept({ income, kept })
  const flows = flowsIn(transactions, period)
  const { sources, uses } = layStreams(fold(flows.sources, 5, "Other income"), fold(flows.uses, 10, "Everything else"), BASIN)
  const streams = [...sources, ...uses]
  const whole = sources.reduce((total, source) => total + source.amount, 0)
  const active = streams.find((stream) => stream.id === (pointed ?? picked))?.id

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") return setPicked(null)
    const buttons = [...event.currentTarget.querySelectorAll("button")]
    const at = buttons.indexOf(event.target as HTMLButtonElement)
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: buttons.length - 1 }[event.key]
    if (at === -1 || to === undefined) return
    event.preventDefault()
    buttons[Math.max(0, Math.min(buttons.length - 1, to))]!.focus()
  }

  /** What a stream does when it, or its label, is pointed at or tapped. */
  const handlers = (stream: Stream) => ({
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType !== "touch") setPointed(stream.id)
    },
    onPointerLeave: () => setPointed(null),
    onClick: () => {
      const again = picked === stream.id
      setPicked(again ? null : stream.id)
      if (again) setPointed(null)
    },
  })

  const water = (stream: Stream) => `${id}-${stream.id === KEPT ? "sun" : "water"}`
  const first = streams[0]?.id

  const labels = (side: "source" | "use") =>
    (side === "source" ? sources : uses).map((stream) => (
      <StreamLabel
        key={stream.id}
        stream={stream}
        side={side}
        share={stream.amount / whole}
        state={active === undefined ? "rest" : active === stream.id ? "active" : "faded"}
        aria-pressed={picked === stream.id}
        aria-describedby={stream.id === first ? `${id}-hint` : undefined}
        tabIndex={stream.id === (active ?? first) ? 0 : -1}
        onFocus={() => setPointed(stream.id)}
        onBlur={() => setPointed(null)}
        {...handlers(stream)}
      />
    ))

  return (
    <section aria-labelledby={`${id}-title`} className="sea @container min-w-0 overflow-hidden rounded-3xl print:border">
      <div className="flex flex-col justify-between gap-x-10 gap-y-4 p-6 sm:p-7 @2xl:flex-row-reverse @2xl:pb-4">
        <h2 id={`${id}-title`} className="shrink-0 text-sm font-medium text-muted-foreground">
          {periodName(period)}
        </h2>
        <div>
          <dl className="flex flex-wrap gap-x-6 gap-y-4 @4xl:gap-x-12">
            <Figure term="Came in" value={income} />
            <Figure term="Went out" value={spending} />
            <Figure
              term={
                <>
                  <Sun />
                  {kept < 0 ? "From what you had" : "Kept"}
                </>
              }
              value={Math.abs(kept)}
              note={kept > 0 && rate !== null ? `${formatPercent(rate)} of what came in` : undefined}
            />
          </dl>
          {kept < 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              More went out than came in, so the rest came from what you had.
            </p>
          ) : null}
        </div>
      </div>

      {streams.length ? (
        <div
          ref={basin}
          onKeyDown={onKeyDown}
          className="relative px-6 pb-6 sm:px-7 sm:pb-7 @2xl:mb-7 @2xl:h-(--height) @2xl:p-0"
          style={{ "--height": `${BASIN.height}px` } as React.CSSProperties}
        >
          <motion.svg
            key={`${period.from}${period.to}`}
            viewBox={`0 0 ${BASIN.width} ${BASIN.height}`}
            preserveAspectRatio="none"
            aria-hidden
            className="absolute inset-y-0 start-40 hidden h-full w-[calc(100%-10rem-17rem)] @2xl:block print:[clip-path:none]!"
            initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            transition={reduce ? { duration: 0 } : { duration: 1.1, ease: EASE }}
          >
            <defs>
              {[false, true].map((lit) => (
                <React.Fragment key={String(lit)}>
                  <Water id={`${id}-water${lit ? "-lit" : ""}`} colour={WATER} opacity={0.5} lit={lit} />
                  <Water id={`${id}-sun${lit ? "-lit" : ""}`} colour={SUN} opacity={0.8} lit={lit} />
                </React.Fragment>
              ))}
            </defs>
            <g className={cn("transition-opacity duration-300 motion-reduce:transition-none", active && "opacity-20")}>
              {streams.map((stream) => (
                <Ribbon key={stream.id} stream={stream} water={water(stream)} />
              ))}
            </g>
            {streams.map((stream) => (
              <g
                key={stream.id}
                className={cn(
                  "transition-opacity duration-300 motion-reduce:transition-none",
                  active !== stream.id && "opacity-0"
                )}
                {...handlers(stream)}
              >
                <Ribbon stream={stream} water={`${water(stream)}-lit`} />
                {active === stream.id && !reduce ? <Current stream={stream} /> : null}
                {/* Easier to point at than a stream a few px wide. */}
                <path d={stream.shape} fill="transparent" stroke="transparent" strokeWidth={12} vectorEffect="non-scaling-stroke" />
              </g>
            ))}
          </motion.svg>

          <h3 className="mb-2 text-xs text-muted-foreground @2xl:sr-only">Where it came from</h3>
          <ul className="-mx-2 grid gap-3">{labels("source")}</ul>
          <h3 className="mt-6 mb-2 text-xs text-muted-foreground @2xl:sr-only">Where it went</h3>
          <ul className="-mx-2 grid gap-3">{labels("use")}</ul>
          <p id={`${id}-hint`} hidden>
            Use the up and down arrow keys to move between streams.
          </p>
        </div>
      ) : (
        <p className="px-6 pb-7 text-sm text-muted-foreground sm:px-7">Nothing came in or went out.</p>
      )}
    </section>
  )
}

/** Halcyon's sun, beside what is kept. */
function Sun() {
  return <span aria-hidden className="me-2 inline-block size-2 rounded-full bg-warm" />
}

function Figure({ term, value, note }: { term: React.ReactNode; value: number; note?: string | undefined }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{term}</dt>
      <dd className="mt-1 flex flex-col gap-x-2.5 text-xl font-semibold tracking-tight @min-[21rem]:text-2xl @4xl:flex-row @4xl:items-baseline @4xl:text-3xl">
        <NumberTicker value={value} format={moneyOptions} />
        {note ? <span className="text-sm font-normal tracking-normal text-muted-foreground tabular-nums">{note}</span> : null}
      </dd>
    </div>
  )
}

/**
 * The fill and the line of a stream, out of the mist on the left and clearest on the right. A lit
 * one also parts from the rest of the water, where the streams meet.
 */
function Water({ id, colour, opacity, lit = false }: { id: string; colour: string; opacity: number; lit?: boolean }) {
  const meet = BASIN.meet / BASIN.width
  const stops: [offset: number, colour: string, opacity: number][] = [
    [0, colour, 0],
    [meet / 2, colour, opacity * (lit ? 0.7 : 0.4)],
    [meet, WATER, lit ? 0 : 0.22],
    [meet + 0.15, `color-mix(in oklab, ${colour} 30%, ${WATER})`, lit ? 0.3 : 0.26],
    [1, colour, opacity],
  ]
  return (["fill", "line"] as const).map((part) => (
    <linearGradient key={part} id={`${id}-${part}`} gradientUnits="userSpaceOnUse" x1={0} x2={BASIN.width}>
      {stops.map(([offset, stopColor, fill]) => (
        <stop key={offset} offset={offset} stopColor={stopColor} stopOpacity={part === "fill" ? fill : Math.min(1, fill * 2)} />
      ))}
    </linearGradient>
  ))
}

/** A stream: its water, the line of its surface, and the contours of its depth. */
function Ribbon({ stream, water }: { stream: Stream; water: string }) {
  const line = { fill: "none", stroke: `url(#${water}-line)`, vectorEffect: "non-scaling-stroke" }
  return (
    <>
      <path d={stream.shape} fill={`url(#${water}-fill)`} />
      {stream.contours.map((d) => (
        <path key={d} d={d} strokeOpacity={0.35} {...line} />
      ))}
      {stream.surfaces.map((d) => (
        <path key={d} d={d} strokeWidth={1.5} {...line} />
      ))}
    </>
  )
}

/** Light running down a stream. */
function Current({ stream }: { stream: Stream }) {
  return [...stream.surfaces, ...stream.contours].map((d, i) => (
    <motion.path
      key={d}
      d={d}
      fill="none"
      stroke="var(--foreground)"
      strokeOpacity={0.55}
      strokeLinecap="round"
      strokeDasharray="12 84"
      vectorEffect="non-scaling-stroke"
      animate={{ strokeDashoffset: [i * 37, i * 37 - 96] }}
      transition={{ duration: 2.4, ease: "linear", repeat: Infinity }}
    />
  ))
}

/** A stream's name and amount, at its outer end or, in a narrow panel, over a bar. */
function StreamLabel({
  stream,
  side,
  share,
  state,
  ...props
}: Omit<React.ComponentProps<"button">, "children"> & {
  stream: Stream
  side: "source" | "use"
  /** What part of all the money it is, as a fraction. */
  share: number
  state: "rest" | "active" | "faded"
}) {
  const saved = stream.id === KEPT
  return (
    <li
      className={cn(
        "@2xl:absolute @2xl:top-(--y) @2xl:-translate-y-1/2",
        side === "source" ? "@2xl:start-5 @2xl:w-36" : "@2xl:end-5 @2xl:w-63"
      )}
      style={{ "--y": `${stream.y}px` } as React.CSSProperties}
    >
      <button
        type="button"
        className={cn(
          "flex w-full flex-wrap items-baseline gap-x-3 rounded-md px-2 py-0.5 text-start text-sm transition-opacity duration-300 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 motion-reduce:transition-none",
          state === "faded" && "opacity-40"
        )}
        {...props}
      >
        <span className={cn("min-w-0 flex-1 truncate font-medium", side === "source" && "@2xl:basis-full")}>
          {saved ? <Sun /> : null}
          {stream.label}
        </span>
        <span
          className={cn(
            "text-muted-foreground tabular-nums transition-opacity duration-300 motion-reduce:transition-none",
            side === "source" && "@2xl:order-last",
            state !== "active" && "@2xl:opacity-0"
          )}
        >
          {formatPercent(share)}
        </span>
        <span className={cn("tabular-nums", state !== "active" && "@2xl:text-muted-foreground")}>{formatMoney(stream.amount)}</span>
        <span aria-hidden className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted @2xl:hidden">
          <span
            className={cn("block h-full rounded-full", saved ? "bg-warm" : "bg-chart-1")}
            style={{ width: `${Math.round(share * 1000) / 10}%` }}
          />
        </span>
      </button>
    </li>
  )
}
