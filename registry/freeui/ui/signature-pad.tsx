"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/** Where the pen was, on a pad 600 wide, and when, in ms since the signature was begun. */
export interface SignaturePoint {
  x: number
  y: number
  t: number
}

/** A signature drawn stroke by stroke, or a name typed instead. */
export type Signature = { strokes: SignaturePoint[][] } | { typed: string }

export interface SignaturePadProps extends Omit<React.ComponentProps<"div">, "children" | "defaultValue"> {
  /** What is being signed, for screen readers. */
  "aria-label"?: string
  /** Called after every stroke, undo, clear and typed letter. null when the pad is empty. */
  onValueChange?: (signature: Signature | null) => void
  /** Set it to send the signature with a form: an SVG when it is drawn, the name when it is typed. */
  name?: string
  /** What stands on the line until it is signed. */
  placeholder?: string
  /** Width over height of the pad. */
  ratio?: number
}

/** The pad's own units, so a signature keeps its shape at any size. */
const WIDTH = 600
/** The pen's width when it is slow, and when it is fast. */
const SLOW = 7.5
const FAST = 2
/** The speed, in units per ms, at which the line is thinnest. */
const TOP_SPEED = 3
const SCRIPT = '"Snell Roundhand", "Segoe Script", "Apple Chancery", "Brush Script MT", cursive'

const round = (value: number) => Math.round(value * 10) / 10

/** A curve that bends at every point given and passes between them, so a quick hand draws no corners. */
function curve(points: [number, number][]) {
  let path = ""
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]!
    const [nextX, nextY] = points[i + 1]!
    const end = i === points.length - 2 ? [nextX, nextY] : [(x + nextX) / 2, (y + nextY) / 2]
    path += `Q${round(x)} ${round(y)} ${round(end[0]!)} ${round(end[1]!)}`
  }
  return path || `L${points.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}`
}

/** One stroke as the outline of its ink: up one side of the line and back down the other. */
function outline(points: SignaturePoint[]) {
  const first = points[0]
  if (!first) return ""
  const last = points[points.length - 1]!
  if (Math.hypot(last.x - first.x, last.y - first.y) < 2 && points.length < 4) {
    const r = SLOW / 2
    return `M${round(first.x - r)} ${round(first.y)}a${r} ${r} 0 1 0 ${SLOW} 0a${r} ${r} 0 1 0 ${-SLOW} 0Z`
  }
  const left: [number, number][] = []
  const right: [number, number][] = []
  let half = SLOW / 2.6
  let normal = { x: 0, y: 0 }
  points.forEach((point, i) => {
    const before = points[Math.max(0, i - 1)]!
    const after = points[Math.min(points.length - 1, i + 1)]!
    const dx = after.x - before.x
    const dy = after.y - before.y
    const length = Math.hypot(dx, dy)
    const speed = Math.min(1, length / Math.max(1, after.t - before.t) / TOP_SPEED)
    // Ink follows the hand with a lag, or the line would change width in steps.
    half += ((SLOW - (SLOW - FAST) * speed) / 2 - half) * 0.3
    if (length > 0) normal = { x: -dy / length, y: dx / length }
    left.push([point.x + normal.x * half, point.y + normal.y * half])
    right.unshift([point.x - normal.x * half, point.y - normal.y * half])
  })
  const start = (side: [number, number][]) => `${round(side[0]![0])} ${round(side[0]![1])}`
  return `M${start(left)}${curve(left)}L${start(right)}${curve(right)}Z`
}

const ink = { strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const

/** A drawn signature as an SVG file, to store or to put on a document. */
export function signatureToSvg(strokes: SignaturePoint[][], ratio = 2.4) {
  const paths = strokes.map((stroke) => `<path d="${outline(stroke)}"/>`).join("")
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${Math.round(WIDTH / ratio)}" fill="black" stroke="black" stroke-width="${ink.strokeWidth}" stroke-linejoin="round" stroke-linecap="round">${paths}</svg>`
}

/**
 * A line to sign on. The ink thins as the hand speeds up, and the signature can be played back the
 * way it was written. People who cannot draw one can type their name instead.
 */
export function SignaturePad({
  onValueChange,
  name,
  placeholder = "Sign here",
  ratio = 2.4,
  className,
  "aria-label": ariaLabel = "Signature",
  ...props
}: SignaturePadProps) {
  const height = Math.round(WIDTH / ratio)
  const [strokes, setStrokes] = React.useState<SignaturePoint[][]>([])
  const [typing, setTyping] = React.useState(false)
  const [typed, setTyped] = React.useState("")
  const [playing, setPlaying] = React.useState(false)
  const svgRef = React.useRef<SVGSVGElement>(null)
  const liveRef = React.useRef<SVGPathElement>(null)
  /** The stroke being drawn, and in `loose` where the pointer went since it last said that it was pressed. */
  const pen = React.useRef<{ id: number; type: string; points: SignaturePoint[]; loose: SignaturePoint[] } | null>(null)
  /** When the signature was begun, moved on by what is cut from the pauses. */
  const begun = React.useRef(0)
  const frame = React.useRef(0)

  React.useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function change(next: SignaturePoint[][]) {
    setStrokes(next)
    onValueChange?.(next.length ? { strokes: next } : null)
  }

  function at(event: { clientX: number; clientY: number; timeStamp: number }): SignaturePoint {
    const box = svgRef.current!.getBoundingClientRect()
    return {
      x: round(((event.clientX - box.left) / box.width) * WIDTH),
      y: round(((event.clientY - box.top) / box.height) * height),
      t: Math.round(event.timeStamp - begun.current),
    }
  }

  function stop() {
    cancelAnimationFrame(frame.current)
    setPlaying(false)
    svgRef.current?.querySelectorAll<SVGPathElement>("[data-stroke]").forEach((path, i) => {
      path.setAttribute("d", outline(strokes[i] ?? []))
    })
  }

  function replay() {
    const paths = svgRef.current!.querySelectorAll<SVGPathElement>("[data-stroke]")
    const length = strokes[strokes.length - 1]!.at(-1)!.t
    // At the pace of the hand, but never a long wait.
    const pace = Math.max(1, length / 4000)
    let from: number | null = null
    setPlaying(true)
    const step = (now: number) => {
      from ??= now
      const t = (now - from) * pace
      strokes.forEach((stroke, i) => {
        const done = stroke.filter((point) => point.t <= t)
        paths[i]?.setAttribute("d", outline(done))
      })
      if (t < length) frame.current = requestAnimationFrame(step)
      else setPlaying(false)
    }
    frame.current = requestAnimationFrame(step)
  }

  /**
   * Takes the stroke off the pen, if one is there, and returns it with those before it. It may have been
   * there a while: Safari on iOS sometimes never says that a stroke has ended.
   */
  function lift() {
    const stroke = pen.current
    if (!stroke) return strokes
    pen.current = null
    liveRef.current?.setAttribute("d", "")
    return [...strokes, stroke.points]
  }

  function handlePointerDown(event: React.PointerEvent<SVGSVGElement>) {
    if (!event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    if (playing) stop()
    const { pointerId: id, pointerType: type, timeStamp } = event
    // A touch that is still there when a pen comes down is the hand at rest on the pad, not a stroke.
    const before = type === "pen" && pen.current?.type === "touch" ? strokes : lift()
    // A long pause since the last point is cut short.
    const last = before.at(-1)?.at(-1)
    begun.current = last ? Math.max(begun.current, timeStamp - last.t - 350) : timeStamp
    pen.current = { id, type, points: [at(event)], loose: [] }
    liveRef.current?.setAttribute("d", outline(pen.current.points))
    if (before !== strokes) change(before)
  }

  function handlePointerMove(event: React.PointerEvent<SVGSVGElement>) {
    const stroke = pen.current
    if (stroke?.id !== event.pointerId) return
    const native = event.nativeEvent
    // Everything the hand did since the last frame, so quick curves stay round.
    const all = native.getCoalescedEvents?.() ?? []
    for (const each of all.length ? all : [native]) {
      // A mouse or a pen that moves with nothing pressed was let go where the page could not see it, as in a menu.
      // Or it is just being let go: browsers on a Mac say what is pressed by the time they get to a move, and
      // they can be late. So such moves wait for the release, and are not drawn if it never comes.
      const down = stroke.type === "touch" || each.buttons > 0
      if (down) stroke.loose = []
      const point = at(each)
      const last = stroke.loose.at(-1) ?? stroke.points.at(-1)!
      if (Math.hypot(point.x - last.x, point.y - last.y) < 1.5) continue
      // Halfway to where the pointer is takes the shake out of a mouse.
      const next = { x: round((last.x + point.x * 2) / 3), y: round((last.y + point.y * 2) / 3), t: point.t }
      if (down) stroke.points.push(next)
      else stroke.loose.push(next)
    }
    liveRef.current?.setAttribute("d", outline(stroke.points))
  }

  function handlePointerEnd(event: React.PointerEvent<SVGSVGElement>) {
    const stroke = pen.current
    if (stroke?.id !== event.pointerId) return
    if (event.type === "pointerup") {
      stroke.points = [...stroke.points, ...stroke.loose]
      // The line trails the hand a little, so it is brought up to where the hand stopped.
      const end = at(event)
      const last = stroke.points.at(-1)!
      if (Math.hypot(end.x - last.x, end.y - last.y) > 1.5) stroke.points.push(end)
    }
    change(lift())
  }

  const empty = typing ? !typed : !strokes.length
  const button =
    "hover:bg-muted focus-visible:ring-ring/50 inline-flex h-8 items-center rounded-md px-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-40 pointer-coarse:h-11 pointer-coarse:px-2"

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-slot="signature-pad"
      data-state={empty ? "empty" : "signed"}
      className={cn("w-full max-w-md", className)}
      {...props}
    >
      <div
        className="bg-card text-card-foreground focus-within:border-ring relative overflow-hidden rounded-xl border shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 transition-colors"
        style={{ aspectRatio: ratio }}
      >
        <span aria-hidden className="border-muted-foreground/40 absolute inset-x-[6%] bottom-[24%] border-b border-dashed" />
        {typing ? (
          <input
            autoFocus
            aria-label="Type your name"
            value={typed}
            autoComplete="name"
            spellCheck={false}
            maxLength={60}
            onChange={(event) => {
              setTyped(event.target.value)
              onValueChange?.(event.target.value.trim() ? { typed: event.target.value.trim() } : null)
            }}
            className="absolute inset-x-[6%] bottom-[23%] h-16 bg-transparent text-4xl outline-none"
            style={{ fontFamily: SCRIPT }}
          />
        ) : (
          <>
            {empty ? (
              <span
                aria-hidden
                className="text-muted-foreground pointer-events-none absolute bottom-[8%] left-[6%] text-sm"
              >
                {placeholder}
              </span>
            ) : null}
            <svg
              ref={svgRef}
              role="img"
              aria-label={empty ? "Not signed yet" : `Signed, ${strokes.length} ${strokes.length === 1 ? "stroke" : "strokes"}`}
              viewBox={`0 0 ${WIDTH} ${height}`}
              fill="currentColor"
              stroke="currentColor"
              {...ink}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              className="absolute inset-0 size-full cursor-crosshair touch-none"
            >
              {strokes.map((stroke, i) => (
                <path key={i} data-stroke="" d={outline(stroke)} />
              ))}
              <path ref={liveRef} />
            </svg>
          </>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1">
        {typing ? null : (
          <>
            <button type="button" className={button} disabled={empty} onClick={() => { stop(); change(lift().slice(0, -1)) }}>
              Undo
            </button>
            <button type="button" className={button} disabled={empty} onClick={() => { stop(); lift(); change([]) }}>
              Clear
            </button>
            <button
              type="button"
              className={cn(button, "motion-reduce:hidden")}
              disabled={empty}
              onClick={playing ? stop : replay}
            >
              {playing ? "Stop" : "Replay"}
            </button>
          </>
        )}
        <button
          type="button"
          className={cn(button, "text-muted-foreground ml-auto")}
          onClick={() => {
            stop()
            lift()
            setTyping(!typing)
            setTyped("")
            change([])
          }}
        >
          {typing ? "Draw instead" : "Type instead"}
        </button>
      </div>
      {name ? (
        <input type="hidden" name={name} value={typing ? typed.trim() : empty ? "" : signatureToSvg(strokes, ratio)} />
      ) : null}
    </div>
  )
}
