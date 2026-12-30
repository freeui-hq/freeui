"use client"

import * as React from "react"
import { animate, motion, useInView, useMotionValue, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export interface ReceiptLine {
  id: string
  label: React.ReactNode
  /** The figure at the end of the line, already formatted. */
  value: React.ReactNode
  /** A smaller second line, such as a quantity. */
  detail?: React.ReactNode
}

export interface ReceiptPrinterProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The top of the receipt: who it is from, and the date or order number. */
  heading?: React.ReactNode
  lines: ReceiptLine[]
  /** The last line, in bold under a rule. */
  total?: { label: React.ReactNode; value: React.ReactNode }
  /** The foot of the receipt, such as a thank-you or a barcode. */
  footer?: React.ReactNode
  /** Holds the paper back until it is true, such as while a payment goes through. */
  ready?: boolean
  /** The word on the button that tears the receipt off. null leaves the button out. */
  tearLabel?: string | null
  /** Called once the receipt is torn off. */
  onTear?: () => void
}

const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const
/** Seconds each line takes to print. */
const LINE = 0.17
/** How far the paper is pulled, in px, before it tears. */
const TEAR = 90
/** Where a torn receipt comes to rest. */
const RESTING = { x: 0, y: 18, rotate: -2 }

const tooth = (from: string, at: string) =>
  `conic-gradient(from ${from} at ${at}, transparent, black 1deg 89deg, transparent 90deg)`
const FOOT = tooth("-45deg", "bottom")
const HEAD = tooth("135deg", "top")
/** The paper's outline: a saw edge at the foot, and one at the head too once it is torn. */
const mask = (torn: boolean): React.CSSProperties =>
  torn
    ? {
        maskImage: `${HEAD}, ${FOOT}`,
        maskPosition: "top, bottom",
        maskSize: "12px 51%",
        maskRepeat: "repeat-x",
      }
    : { maskImage: FOOT, maskPosition: "bottom", maskSize: "12px 100%", maskRepeat: "repeat-x" }

/**
 * A receipt that prints out of a slot line by line the first time it is seen, and can be torn off by
 * pulling it or with the button under it. Its text is on the page from the start for screen readers.
 */
export function ReceiptPrinter({
  heading,
  lines,
  total,
  footer,
  ready = true,
  tearLabel = "Tear off",
  onTear,
  className,
  ref,
  ...props
}: ReceiptPrinterProps) {
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!, [])
  const paperRef = React.useRef<HTMLDivElement>(null)
  const inView = useInView(rootRef, { once: true, amount: 0.3 })
  const [state, setState] = React.useState<"waiting" | "printed" | "torn">("waiting")
  const printing = state === "waiting" && ready && inView

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotate = useMotionValue(0)
  const originX = useMotionValue(0)
  const press = React.useRef<{ id: number; x: number; y: number; torn: boolean; room: number; height: number } | null>(null)

  // The paper comes out in jerks: a quick move for each line, then a beat while the next one is set.
  // It ends as the last line lands. With a beat after that too, Motion ends the animation with an
  // endDelay, and Safari never says that one of those has finished.
  const steps = lines.length + 3
  const length = steps - 0.45
  const out = ["-100%"]
  const times = [0]
  for (let i = 0; i < steps; i++) {
    const at = `${-100 + ((i + 1) / steps) * 100}%`
    out.push(at)
    times.push((i + 0.55) / length)
    if (i < steps - 1) {
      out.push(at)
      times.push((i + 1) / length)
    }
  }

  function rest(to: { x: number; y: number; rotate: number }) {
    for (const [value, target] of [
      [x, to.x],
      [y, to.y],
      [rotate, to.rotate],
    ] as const) {
      if (reduce) value.jump(target)
      else animate(value, target, SPRING)
    }
  }

  function tear() {
    setState("torn")
    onTear?.()
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (state !== "printed" || !event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    // How far the paper may go right before it would make the page wider.
    const box = event.currentTarget.getBoundingClientRect()
    const room = Math.max(0, document.documentElement.clientWidth - box.right - 8)
    press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, torn: false, room, height: box.height }
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const start = press.current
    if (start?.id !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = Math.max(0, event.clientY - start.y)
    if (!start.torn && Math.hypot(dx, dy) > TEAR) {
      start.torn = true
      tear()
    }
    if (reduce) return
    // Until it tears, the paper gives a little and swings from the far end of the slot.
    const give = start.torn ? 1 : 0.16
    if (!start.torn) originX.set(dx > 0 ? 0 : 1)
    // Pulled right, the foot swings out further than the head, so that counts against the room too.
    const turn = Math.max(-8, Math.min(8, dx * -0.05))
    const most = (Math.asin(Math.min(1, start.room / start.height)) * 180) / Math.PI
    const angle = Math.max(-most, turn)
    const swing = angle < 0 ? start.height * Math.sin((-angle * Math.PI) / 180) : 0
    x.set(Math.min(dx * give, start.room - swing))
    y.set(Math.min(dy * give, 160))
    rotate.set(angle)
  }

  function handlePointerEnd(event: React.PointerEvent<HTMLDivElement>) {
    const start = press.current
    if (start?.id !== event.pointerId) return
    press.current = null
    rest(start.torn ? RESTING : { x: 0, y: 0, rotate: 0 })
  }

  const torn = state === "torn"

  return (
    <div
      ref={rootRef}
      data-slot="receipt-printer"
      data-state={printing ? "printing" : state}
      className={cn("flex w-full max-w-80 flex-col items-center", className)}
      {...props}
    >
      <div aria-hidden className="bg-muted relative h-9 w-full rounded-xl border">
        <span
          className={cn(
            "absolute top-2 right-3 size-1.5 rounded-full transition-colors",
            printing ? "bg-primary" : "bg-muted-foreground/40"
          )}
        />
        <span className="bg-foreground/80 dark:bg-black/60 absolute inset-x-3 bottom-2 h-1.5 rounded-full" />
      </div>
      {/* Clipped at the slot only: the paper may swing and fall past the other three sides. */}
      <div className={cn("-mt-[11px] w-full px-5 pb-10", !torn && "[clip-path:inset(0_-100vw_-100vh_-100vw)]")}>
        <motion.div
          initial={{ y: "-100%" }}
          animate={state !== "waiting" ? { y: "0%" } : printing ? { y: out } : { y: "-100%" }}
          transition={
            printing && !reduce ? { duration: length * LINE, times, ease: "easeOut" } : { duration: 0 }
          }
          onAnimationComplete={() => {
            if (printing) setState("printed")
          }}
        >
          <motion.div
            ref={paperRef}
            data-slot="receipt-printer-paper"
            tabIndex={-1}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            style={{ x, y, rotate, originX, originY: 0 }}
            className={cn(
              "outline-none [filter:drop-shadow(0_0_0.5px_color-mix(in_oklch,var(--foreground)_55%,transparent))_drop-shadow(0_6px_10px_rgb(0_0_0/0.12))]",
              state === "printed" && "cursor-grab touch-pan-y select-none active:cursor-grabbing"
            )}
          >
            <div
              className="bg-card text-card-foreground dark:bg-[color-mix(in_oklab,var(--card)_88%,var(--foreground))] px-5 pt-6 pb-8 font-mono text-xs leading-5"
              style={mask(torn)}
            >
              {heading ? <div className="mb-4 text-center">{heading}</div> : null}
              <dl className="space-y-2">
                {lines.map((line) => (
                  <div key={line.id} className="flex justify-between gap-4">
                    <dt className="min-w-0">
                      {line.label}
                      {line.detail ? (
                        <span className="text-muted-foreground block">{line.detail}</span>
                      ) : null}
                    </dt>
                    <dd className="shrink-0 tabular-nums">{line.value}</dd>
                  </div>
                ))}
                {total ? (
                  <div className="mt-3 flex items-baseline justify-between gap-4 border-t border-dashed pt-3 text-sm font-semibold">
                    <dt>{total.label}</dt>
                    <dd className="text-base tabular-nums">{total.value}</dd>
                  </div>
                ) : null}
              </dl>
              {footer ? <div className="mt-5 text-center">{footer}</div> : null}
            </div>
          </motion.div>
        </motion.div>
      </div>
      {tearLabel === null ? null : (
        <button
          type="button"
          // Keeps its place while there is nothing to tear, so the page below does not move.
          disabled={state !== "printed"}
          onClick={() => {
            tear()
            rest(RESTING)
            paperRef.current?.focus({ preventScroll: true })
          }}
          className={cn(
            "bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-ring/50 inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-[opacity,background-color] outline-none focus-visible:ring-[3px] pointer-coarse:h-11",
            state !== "printed" && "opacity-0"
          )}
        >
          {tearLabel}
        </button>
      )}
    </div>
  )
}
