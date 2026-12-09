"use client"

import * as React from "react"
import { RotateCcw } from "lucide-react"
import { motion, useInView, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { CopyButton } from "@/registry/freeui/ui/copy-button"
import { Reveal, RevealGroup, revealPresets, type RevealPreset } from "@/registry/freeui/ui/reveal"

const EASE = [0.22, 1, 0.36, 1] as const
const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const

/** A value the playground prints into its code. The page highlights the code with a placeholder for each. */
export type Slot = "preset" | "duration" | "delay" | "stagger"
/** The shapes the code takes: one Reveal or a RevealGroup, each with or without a delay. */
export type SnippetKey = "single" | "single-delay" | "group" | "group-delay"
export type Snippet = { code: string; html: string }

type Settings = { preset: RevealPreset; duration: number; delay: number; group: boolean; stagger: number }

const DEFAULTS: Settings = { preset: "rise", duration: 0.7, delay: 0, group: false, stagger: 0.08 }
const PRESETS = Object.keys(revealPresets) as RevealPreset[]

const LAUNCHES = [
  { title: "Spring release", when: "Thursday at 10:00", owner: "Amara Mensah", photo: "amara-mensah", cover: "kite-sky" },
  { title: "Pricing page", when: "Review on Monday", owner: "Mateo Ruiz", photo: "mateo-ruiz", cover: "paper-mountains" },
  { title: "Mobile app 2.0", when: "Beta in two weeks", owner: "Hana Kim", photo: "hana-kim", cover: "sailcloth" },
]

/** Seconds as the code prints them: 0.7, 0.65, 0.08. */
const seconds = (value: number) => String(Math.round(value * 100) / 100)

const subscribeNever = () => () => {}

const range =
  "h-2 w-full cursor-pointer appearance-none rounded-full bg-muted outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-background [&::-moz-range-thumb]:bg-foreground [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background [&::-webkit-slider-thumb]:bg-foreground [&::-webkit-slider-thumb]:shadow"

const replayButton =
  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"

function ReplayButton({ onClick, label }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className={replayButton}>
      <RotateCcw className="size-3.5" aria-hidden />
      Replay
    </button>
  )
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  disabled,
  style,
  children,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  disabled?: boolean
  style?: React.CSSProperties
  children?: React.ReactNode
}) {
  const id = React.useId()
  return (
    <div className={cn("flex flex-col gap-2.5 transition-opacity", disabled && "opacity-50")}>
      <div className="flex items-baseline justify-between text-sm">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <span className="text-muted-foreground tabular-nums">{seconds(value)} s</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-valuetext={`${seconds(value)} seconds`}
        className={range}
        style={style}
      />
      {children}
    </div>
  )
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
}

/** A Kite launch. Photos sit on a layer above a drawn fallback, so a missing one never shows a broken image. */
function LaunchCard({ title, when, owner, photo, cover }: (typeof LAUNCHES)[number]) {
  return (
    <div className="flex h-full gap-3 rounded-xl border bg-card p-2 text-card-foreground shadow-xs sm:flex-col sm:gap-0 sm:overflow-hidden sm:p-0">
      <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-linear-to-br from-primary/40 via-accent to-muted sm:h-24 sm:w-full sm:rounded-none">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("/images/covers/${cover}.webp")` }} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 sm:p-3.5">
        <p className="truncate text-sm font-medium">{title}</p>
        <p className="truncate text-xs text-muted-foreground">{when}</p>
        <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
          <span
            aria-hidden
            className="relative grid size-5 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-[0.5rem] font-semibold text-foreground"
          >
            {initials(owner)}
            <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("/images/people/${photo}.webp")` }} />
          </span>
          <span className="truncate">{owner}</span>
        </div>
      </div>
    </div>
  )
}

/**
 * Pick a Reveal preset and its timing, watch the cards replay, copy the code. The page highlights the
 * code once per shape with a placeholder for each value, and this fills the values in.
 */
export function MotionPlayground({ snippets, slots }: { snippets: Record<SnippetKey, Snippet>; slots: Record<Slot, string> }) {
  const [settings, setSettings] = React.useState<Settings>(DEFAULTS)
  const [run, setRun] = React.useState(0)
  const reduce = useReducedMotion()
  const mounted = React.useSyncExternalStore(subscribeNever, () => true, () => false)
  const id = React.useId()
  const set = (patch: Partial<Settings>) => setSettings((current) => ({ ...current, ...patch }))

  const { preset, duration, delay, group, stagger } = settings
  const snippet = snippets[`${group ? "group" : "single"}${delay > 0 ? "-delay" : ""}`]
  const values: Record<Slot, string> = { preset, duration: seconds(duration), delay: seconds(delay), stagger: seconds(stagger) }
  const fill = (text: string) =>
    (Object.keys(slots) as Slot[]).reduce((out, slot) => out.replaceAll(slots[slot], values[slot]), text)
  const code = fill(snippet.code)

  return (
    <section
      data-slot="motion-playground"
      aria-label="Reveal playground"
      className="grid grid-cols-1 items-start gap-8 md:grid-cols-2 md:gap-x-10 xl:grid-cols-[17rem_minmax(0,1fr)] xl:gap-10"
    >
      {/* Below xl both columns dissolve into one grid, ordered so the presets sit right above the preview. */}
      <div className="contents xl:sticky xl:top-24 xl:flex xl:flex-col xl:gap-7">
        <fieldset className="order-1 flex min-w-0 flex-col gap-3">
          <legend className="mb-3 text-sm font-medium">Preset</legend>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((name) => (
              <label key={name} className="relative cursor-pointer">
                <input
                  type="radio"
                  name={`${id}-preset`}
                  value={name}
                  checked={preset === name}
                  onChange={() => set({ preset: name })}
                  className="peer sr-only"
                />
                <span className="inline-flex h-8 items-center rounded-full border bg-background px-3 font-mono text-xs text-muted-foreground transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50 hover:text-foreground peer-checked:hover:text-primary-foreground">
                  {name}
                </span>
              </label>
            ))}
          </div>
          <p aria-live="polite" className="min-h-12 text-sm leading-6 text-muted-foreground">
            {revealPresets[preset].description}
          </p>
        </fieldset>

        <div className="order-3 flex flex-col gap-6 md:order-2">
          <Slider
            label="Duration"
            value={duration}
            min={0.2}
            max={1.2}
            step={0.05}
            onChange={(value) => set({ duration: value })}
            // The shaded band is the entrance range, 0.4 to 0.7 s, on a 0.2 to 1.2 s track.
            style={{
              background:
                "linear-gradient(to right, var(--muted) 20%, color-mix(in oklch, var(--primary) 35%, var(--muted)) 20% 50%, var(--muted) 50%)",
            }}
          >
            <p className="text-xs text-muted-foreground">{"The shaded band is the entrance range, 0.4 to 0.7 s."}</p>
          </Slider>
          <Slider label="Delay" value={delay} min={0} max={1} step={0.05} onChange={(value) => set({ delay: value })} />
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span id={`${id}-stagger`} className="font-medium">
                Stagger with RevealGroup
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={group}
                aria-labelledby={`${id}-stagger`}
                onClick={() => set({ group: !group })}
                className="group inline-flex h-6 w-10 shrink-0 items-center rounded-full bg-input p-0.5 transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-checked:bg-primary"
              >
                <span className="size-5 rounded-full bg-background shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-aria-checked:translate-x-4 group-aria-checked:bg-primary-foreground motion-reduce:transition-none dark:bg-foreground dark:group-aria-checked:bg-primary-foreground" />
              </button>
            </div>
            <Slider
              label="Stagger"
              value={stagger}
              min={0.02}
              max={0.3}
              step={0.01}
              onChange={(value) => set({ stagger: value })}
              disabled={!group}
            />
          </div>
        </div>
      </div>

      <div className="contents xl:flex xl:min-w-0 xl:flex-col xl:gap-3">
        <div className="order-2 flex min-w-0 flex-col gap-3 md:order-3 md:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium">Preview</p>
            <ReplayButton onClick={() => setRun((n) => n + 1)} label="Replay the preview" />
          </div>
          <div className="relative isolate flex min-h-72 items-center justify-center overflow-hidden rounded-2xl border bg-background px-4 py-10 sm:px-8">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 opacity-60 [background-image:radial-gradient(color-mix(in_oklch,var(--foreground)_10%,transparent)_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
            />
            {/* A new key on every change or replay mounts the cards again, so they play from the start. */}
            <div key={`${run}:${code}`} className="w-full max-w-2xl">
              {group ? (
                <RevealGroup preset={preset} delay={delay} stagger={stagger} className="grid gap-3 sm:grid-cols-3">
                  {LAUNCHES.map((launch) => (
                    <Reveal key={launch.title} duration={duration}>
                      <LaunchCard {...launch} />
                    </Reveal>
                  ))}
                </RevealGroup>
              ) : (
                <Reveal preset={preset} duration={duration} delay={delay}>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {LAUNCHES.map((launch) => (
                      <LaunchCard key={launch.title} {...launch} />
                    ))}
                  </div>
                </Reveal>
              )}
            </div>
          </div>
          {mounted && reduce ? (
            <p className="text-sm text-muted-foreground">
              Reduced motion is on for this device, so the cards appear without moving.
            </p>
          ) : null}
        </div>
        <div className="relative order-4 min-w-0 overflow-hidden rounded-2xl border bg-muted/50 md:col-span-2">
          <CopyButton value={code} className="absolute top-2 right-2 z-10" />
          <div
            className="overflow-auto p-4 pr-12 font-mono text-sm leading-6 [&_pre]:font-mono [&_pre]:outline-none"
            dangerouslySetInnerHTML={{ __html: fill(snippet.html) }}
          />
        </div>
      </div>
    </section>
  )
}

// The ease plot in viewBox units: time runs left to right, progress bottom to top.
const PLOT = { left: 24, right: 304, top: 34, bottom: 178 }
const plotX = (time: number) => PLOT.left + time * (PLOT.right - PLOT.left)
const plotY = (progress: number) => PLOT.bottom - progress * (PLOT.bottom - PLOT.top)

/** The entrance ease drawn as a timing curve. A dot runs along it in view and on Replay; a fainter one runs straight. */
export function EaseCurve() {
  const ref = React.useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const reduce = useReducedMotion()
  const [run, setRun] = React.useState(0)
  // Plays once on its own when it scrolls into view, and on every Replay wherever it is.
  const play = inView || run > 0
  const timing = (ease: typeof EASE | "linear") => (reduce ? { duration: 0 } : { duration: 0.7, delay: 0.15, ease })
  const [start, p1, p2, end] = [
    { x: plotX(0), y: plotY(0) },
    { x: plotX(0.22), y: plotY(1) },
    { x: plotX(0.36), y: plotY(1) },
    { x: plotX(1), y: plotY(1) },
  ]
  // The dots move by transform because WebKit does not animate cx and cy. x follows time linearly
  // and y follows the ease, so the eased dot stays on the curve.
  const travel = { x: end.x - start.x, y: end.y - start.y }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-0.5 w-4 rounded-full bg-primary" />
            FreeUI ease
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="w-4 border-t border-dashed border-muted-foreground" />
            Linear
          </span>
        </div>
        <ReplayButton onClick={() => setRun((n) => n + 1)} label="Replay the ease" />
      </div>
      <svg
        ref={ref}
        viewBox="0 0 320 200"
        role="img"
        aria-label="The entrance ease as a curve of progress over time: it climbs steeply at first, then levels off gently into the end."
        className="w-full overflow-visible"
      >
        <line x1={PLOT.left} y1={PLOT.bottom} x2={PLOT.right} y2={PLOT.bottom} className="stroke-border" strokeWidth={1} />
        <line x1={PLOT.left} y1={PLOT.top} x2={PLOT.left} y2={PLOT.bottom} className="stroke-border" strokeWidth={1} />
        <line x1={PLOT.left} y1={PLOT.top} x2={PLOT.right} y2={PLOT.top} className="stroke-border" strokeWidth={1} strokeDasharray="2 4" />
        <line
          x1={start.x}
          y1={start.y}
          x2={end.x}
          y2={end.y}
          className="stroke-muted-foreground"
          strokeWidth={1}
          strokeDasharray="4 4"
        />
        <line x1={start.x} y1={start.y} x2={p1.x} y2={p1.y} className="stroke-muted-foreground" strokeWidth={1} />
        <line x1={end.x} y1={end.y} x2={p2.x} y2={p2.y} className="stroke-muted-foreground" strokeWidth={1} />
        <path
          d={`M ${start.x} ${start.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${end.x} ${end.y}`}
          className="fill-none stroke-primary"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <circle cx={p1.x} cy={p1.y} r={3.5} className="fill-card stroke-muted-foreground" strokeWidth={1.5} />
        <circle cx={p2.x} cy={p2.y} r={3.5} className="fill-card stroke-muted-foreground" strokeWidth={1.5} />
        <text x={p1.x - 6} y={p1.y - 10} textAnchor="end" className="fill-muted-foreground font-mono text-[10px]">
          0.22, 1
        </text>
        <text x={p2.x + 6} y={p2.y - 10} className="fill-muted-foreground font-mono text-[10px]">
          0.36, 1
        </text>
        <text x={PLOT.right} y={PLOT.bottom + 16} textAnchor="end" className="fill-muted-foreground text-[10px]">
          time
        </text>
        <text
          x={PLOT.left - 10}
          y={PLOT.bottom}
          textAnchor="start"
          transform={`rotate(-90 ${PLOT.left - 10} ${PLOT.bottom})`}
          className="fill-muted-foreground text-[10px]"
        >
          progress
        </text>
        <motion.circle
          key={`linear-${run}`}
          cx={start.x}
          cy={start.y}
          r={3.5}
          className="fill-muted-foreground"
          initial={{ x: 0, y: 0 }}
          animate={play ? travel : undefined}
          transition={timing("linear")}
        />
        <motion.circle
          key={`ease-${run}`}
          cx={start.x}
          cy={start.y}
          r={6}
          className="fill-primary stroke-card"
          strokeWidth={2}
          initial={{ x: 0, y: 0 }}
          animate={play ? travel : undefined}
          transition={{ x: timing("linear"), y: timing(EASE) }}
        />
      </svg>
    </div>
  )
}

const DURATIONS = [0.4, 0.55, 0.7]
const TICKS = [0, 0.2, 0.4, 0.6, 0.8, 1]

/**
 * Three entrances with the same ease on a 0 to 1 s axis, over the shaded entrance range. On Replay a
 * line sweeps the axis in real time, and each dot reaches the end of its bar as the line passes it.
 */
export function DurationScale() {
  const ref = React.useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const reduce = useReducedMotion()
  const [run, setRun] = React.useState(0)
  const play = inView || run > 0
  const timing = (duration: number, ease: typeof EASE | "linear") =>
    reduce ? { duration: 0 } : { duration, delay: 0.15, ease }

  return (
    <div ref={ref} className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-muted-foreground">Same ease, three durations</span>
        <ReplayButton onClick={() => setRun((n) => n + 1)} label="Replay the durations" />
      </div>
      <div
        role="img"
        aria-label="Three bars on a time axis from 0 to 1 second, ending at 0.4, 0.55 and 0.7 seconds. The range from 0.4 to 0.7 seconds is shaded as the range for entrances."
        className="my-auto flex gap-3 pt-1"
      >
        <div className="flex w-12 shrink-0 flex-col gap-6 pt-8 font-mono text-xs text-muted-foreground tabular-nums">
          {DURATIONS.map((duration) => (
            <span key={duration} className="flex h-3 items-center">
              {duration} s
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-[40%] w-[30%] rounded-md bg-accent">
            <span className="absolute inset-x-0 top-1.5 text-center text-[0.6875rem] font-medium text-accent-foreground">
              Entrances
            </span>
          </div>
          <div className="relative flex flex-col gap-6 pt-8 pb-3">
            {DURATIONS.map((duration) => (
              <div key={duration} className="relative h-3" style={{ width: `${duration * 100}%` }}>
                <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-muted-foreground/25" />
                <motion.div
                  key={run}
                  className="absolute top-0 size-3 -translate-x-1/2 rounded-full bg-primary shadow-sm"
                  initial={{ left: "0%" }}
                  animate={play ? { left: "100%" } : undefined}
                  transition={timing(duration, EASE)}
                />
              </div>
            ))}
          </div>
          <motion.div
            key={run}
            className="absolute inset-y-0 w-px -translate-x-1/2 bg-foreground"
            initial={{ left: "0%", opacity: 0 }}
            animate={play ? { left: "100%", opacity: [0, 1, 1, 0] } : undefined}
            transition={{ left: timing(1, "linear"), opacity: { ...timing(1, "linear"), times: [0, 0.05, 0.85, 1] } }}
          />
          <div className="relative h-4 border-t">
            {TICKS.map((tick) => (
              <span
                key={tick}
                className="absolute top-1 -translate-x-1/2 font-mono text-[0.625rem] whitespace-nowrap text-muted-foreground tabular-nums"
                style={{ left: `${tick * 100}%` }}
              >
                {tick === 1 ? "1 s" : tick}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"]

/** A launch-day picker whose selection moves on the interaction spring. */
export function SpringDemo() {
  const id = React.useId()
  const reduce = useReducedMotion()
  const [day, setDay] = React.useState("Tue")

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-xs text-muted-foreground">Pick a launch day, then try two quick clicks.</legend>
      <div className="grid grid-cols-5 gap-1 rounded-full bg-muted p-1">
        {DAYS.map((name) => (
          <label key={name} className="relative cursor-pointer">
            <input
              type="radio"
              name={`${id}-day`}
              value={name}
              checked={day === name}
              onChange={() => setDay(name)}
              className="peer sr-only"
            />
            {day === name ? (
              <motion.span
                layoutId={`${id}-pill`}
                aria-hidden
                className="absolute inset-0 rounded-full bg-background shadow-sm ring-1 ring-black/5 dark:ring-white/10"
                transition={reduce ? { duration: 0 } : SPRING}
              />
            ) : null}
            <span className="relative flex h-10 items-center justify-center rounded-full text-sm font-medium text-muted-foreground transition-colors peer-checked:text-foreground peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50 hover:text-foreground">
              {name}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
