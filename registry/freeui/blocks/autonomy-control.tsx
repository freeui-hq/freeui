"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"
import { StatusBadge, type StatusTone } from "@/registry/freeui/ui/status-badge"

/** low reads or does what can be undone, medium writes, high sends, pays, deletes or deploys. */
export type AutonomyRisk = "low" | "medium" | "high"

/** Run it alone, ask a person first, or never run it. */
export type AutonomyLevel = "allow" | "ask" | "never"

export type AutonomyTool = {
  id: string
  /** What people call it: "Send email". */
  name: string
  /** One line about what it does. */
  description?: string
  risk: AutonomyRisk
  /** The heading it sits under, such as "Files". Tools with no group come first. */
  group?: string
}

/** A row of the preset bar: what it sets every tool to, by how risky the tool is. */
export type AutonomyPreset = {
  id: string
  label: string
  levels: Record<AutonomyRisk, AutonomyLevel>
}

/** What each tool is set to, by tool id. A tool that is not in it asks. */
export type AutonomyValue = Record<string, AutonomyLevel>

export interface AutonomyControlProps extends Omit<
  React.ComponentProps<"section">,
  "title" | "children" | "defaultValue" | "onChange"
> {
  /** Every tool the agent can reach, in the order they should be read. */
  tools: AutonomyTool[]
  /** Controlled: what each tool is set to. */
  value?: AutonomyValue
  /** What each tool starts at when the app does not keep that itself. */
  defaultValue?: AutonomyValue
  onValueChange?: (value: AutonomyValue) => void
  /** Heading at the top. */
  title?: string
  /** The preset bar. Three sensible ones, if left out. */
  presets?: AutonomyPreset[]
  /** Lets high-risk tools be set to Allow at all. Without it they stop at Ask. */
  allowHighRisk?: boolean
  /** Under the rows: a note of your own, such as where these settings apply. */
  footer?: React.ReactNode
}

const EASE = [0.22, 1, 0.36, 1] as const

const LEVELS: AutonomyLevel[] = ["allow", "ask", "never"]

const LEVEL_WORD: Record<AutonomyLevel, string> = {
  allow: "Allow",
  ask: "Ask",
  never: "Never",
}

const RISK_TONE: Record<AutonomyRisk, StatusTone> = {
  low: "neutral",
  medium: "warning",
  high: "danger",
}

const RISK_WORD: Record<AutonomyRisk, string> = {
  low: "Reads only",
  medium: "Writes",
  high: "High risk",
}

/** Read-only, ask before anything is written, or let it all run. */
export const autonomyPresets: AutonomyPreset[] = [
  { id: "read-only", label: "Read-only", levels: { low: "allow", medium: "never", high: "never" } },
  {
    id: "ask-to-write",
    label: "Ask to write",
    levels: { low: "allow", medium: "ask", high: "ask" },
  },
  { id: "full", label: "Full autonomy", levels: { low: "allow", medium: "allow", high: "allow" } },
]

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

interface LevelsProps {
  tool: AutonomyTool
  level: AutonomyLevel
  /** Allow is off for this tool, and this says where it says why. */
  allowBlockedBy?: string
  onPick: (level: AutonomyLevel) => void
  name: string
  labelledBy: string
}

/** Allow, Ask and Never for one tool: three real radios, so the arrow keys work as people expect. */
function Levels({ tool, level, allowBlockedBy, onPick, name, labelledBy }: LevelsProps) {
  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      className="bg-muted ms-auto flex shrink-0 rounded-full p-0.5"
    >
      {LEVELS.map((each) => {
        const off = each === "allow" && allowBlockedBy !== undefined
        return (
          <label
            key={each}
            className={cn("relative", off ? "cursor-not-allowed" : "cursor-pointer")}
          >
            <input
              type="radio"
              name={name}
              value={each}
              checked={level === each}
              disabled={off}
              aria-describedby={off ? allowBlockedBy : undefined}
              onChange={() => onPick(each)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "peer-focus-visible:ring-ring/50 inline-flex h-7 items-center rounded-full px-2.5 text-xs font-medium transition-colors peer-focus-visible:ring-[3px] pointer-coarse:h-9 pointer-coarse:px-3",
                off
                  ? "text-muted-foreground/50"
                  : level === each
                    ? "bg-background text-foreground shadow-sm ring-1 ring-black/5 dark:bg-input/60 dark:ring-white/10"
                    : "text-muted-foreground hover:text-foreground"
              )}
            >
              {LEVEL_WORD[each]}
              <span className="sr-only"> {tool.name}</span>
            </span>
          </label>
        )
      })}
    </div>
  )
}

/**
 * Which tools an AI agent may use on its own: every tool with Allow, Ask or Never beside it,
 * grouped, with presets that set them all at once and a count of where things stand. Tools that
 * send, pay, delete or deploy are marked, and cannot be set to Allow by accident.
 */
export function AutonomyControl({
  tools,
  value,
  defaultValue,
  onValueChange,
  title = "What the agent may do alone",
  presets = autonomyPresets,
  allowHighRisk = false,
  footer,
  className,
  ...props
}: AutonomyControlProps) {
  const id = React.useId()
  const reduce = useReducedMotion() ?? false
  const [internal, setInternal] = React.useState<AutonomyValue>(defaultValue ?? {})
  const current = value ?? internal
  /** The tool whose Allow is waiting to be confirmed. */
  const [confirming, setConfirming] = React.useState<string | null>(null)
  const [said, setSaid] = React.useState("")

  /** Allow never stands for a high-risk tool unless that is turned on, whatever the value says. */
  const capped = (level: AutonomyLevel, risk: AutonomyRisk) =>
    level === "allow" && risk === "high" && !allowHighRisk ? "ask" : level

  /** What a tool is set to, as it will be acted on. A tool that is not in the value asks. */
  const levelOf = (tool: AutonomyTool) => capped(current[tool.id] ?? "ask", tool.risk)

  function commit(next: AutonomyValue) {
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
  }

  function setMany(which: AutonomyTool[], level: AutonomyLevel, news: string) {
    const next = { ...current }
    for (const tool of which) next[tool.id] = capped(level, tool.risk)
    setConfirming(null)
    commit(next)
    setSaid(news)
  }

  function applyPreset(preset: AutonomyPreset) {
    const next = { ...current }
    for (const tool of tools) next[tool.id] = capped(preset.levels[tool.risk], tool.risk)
    setConfirming(null)
    commit(next)
    setSaid(`${preset.label}: every tool is set.`)
  }

  function pick(tool: AutonomyTool, level: AutonomyLevel) {
    // Allowing something that sends, pays or deletes is asked about once more, in the row itself.
    if (level === "allow" && tool.risk === "high") {
      setConfirming(tool.id)
      setSaid(`${tool.name} is high risk. Confirm that it may run on its own.`)
      return
    }
    setConfirming(null)
    commit({ ...current, [tool.id]: level })
  }

  const counts = LEVELS.map((level) => ({
    level,
    n: tools.filter((tool) => levelOf(tool) === level).length,
  })).filter(({ n }) => n > 0)

  // The preset that matches every tool, or none, in which case the bar says Custom.
  const match = presets.find((preset) =>
    tools.every((tool) => levelOf(tool) === capped(preset.levels[tool.risk], tool.risk))
  )
  const options = [
    ...presets.map(({ id: value, label }) => ({ value, label })),
    ...(match ? [] : [{ value: "custom", label: "Custom" }]),
  ]

  // The groups, in the order the tools come in. Those with no group come first, under no heading.
  const groups: { name: string | null; tools: AutonomyTool[] }[] = []
  for (const tool of tools) {
    const name = tool.group ?? null
    const last = groups.find((group) => group.name === name)
    if (last) last.tools.push(tool)
    else groups.push({ name, tools: [tool] })
  }

  const blockedId = `${id}-high`
  const anyBlocked = !allowHighRisk && tools.some((tool) => tool.risk === "high")

  return (
    <section
      data-slot="autonomy-control"
      aria-labelledby={`${id}-title`}
      className={cn(
        "bg-card text-card-foreground @container w-full rounded-2xl border shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30",
        className
      )}
      {...props}
    >
      <header className="flex flex-col gap-3 px-5 pt-5 pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id={`${id}-title`} className="font-semibold tracking-tight text-pretty">
            {title}
          </h2>
          <p className="text-muted-foreground text-sm tabular-nums">
            {counts.map(({ level, n }) => `${n} ${LEVEL_WORD[level].toLowerCase()}`).join(" · ")}
          </p>
        </div>
        <SegmentedControl
          size="sm"
          aria-label="Preset"
          className="max-w-full flex-wrap self-start rounded-2xl @md:rounded-full"
          value={match?.id ?? "custom"}
          options={options}
          onValueChange={(next) => {
            const preset = presets.find((each) => each.id === next)
            // Custom is only there to show where things stand; picking it changes nothing.
            if (preset) applyPreset(preset)
          }}
        />
      </header>

      <div className="border-t">
        {groups.map((group, index) => (
          <div
            key={group.name ?? "ungrouped"}
            role={group.name ? "group" : undefined}
            aria-labelledby={group.name ? `${id}-g${index}` : undefined}
          >
            {group.name ? (
              <div className="bg-muted/40 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-2">
                <h3 id={`${id}-g${index}`} className="text-muted-foreground text-xs font-medium">
                  {group.name}
                </h3>
                <div className="ms-auto flex items-center gap-1">
                  <span aria-hidden className="text-muted-foreground me-1 text-xs">
                    Set all:
                  </span>
                  {LEVELS.map((level) => (
                    <button
                      key={level}
                      type="button"
                      aria-label={`Set all in ${group.name} to ${LEVEL_WORD[level]}`}
                      onClick={() =>
                        setMany(
                          group.tools,
                          level,
                          `All ${group.tools.length} in ${group.name}: ${LEVEL_WORD[level]}.`
                        )
                      }
                      className={cn(
                        "text-muted-foreground hover:bg-background hover:text-foreground inline-flex h-6 items-center rounded-full px-2 text-xs font-medium transition-colors",
                        focusRing
                      )}
                    >
                      {LEVEL_WORD[level]}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            <ul>
              {group.tools.map((tool) => {
                const level = levelOf(tool)
                const asking = confirming === tool.id
                return (
                  <li key={tool.id} className="border-t px-5 py-3 first:border-t-0">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      <div className="min-w-0 flex-1 basis-48">
                        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">
                          <span id={`${id}-${tool.id}`} className="[overflow-wrap:anywhere]">
                            {tool.name}
                          </span>
                          {tool.risk === "low" ? null : (
                            <StatusBadge tone={RISK_TONE[tool.risk]} size="sm">
                              {RISK_WORD[tool.risk]}
                            </StatusBadge>
                          )}
                        </p>
                        {tool.description ? (
                          <p className="text-muted-foreground text-xs text-pretty">
                            {tool.description}
                          </p>
                        ) : null}
                      </div>
                      <Levels
                        tool={tool}
                        level={level}
                        name={`${id}-${tool.id}-level`}
                        labelledBy={`${id}-${tool.id}`}
                        allowBlockedBy={
                          tool.risk === "high" && !allowHighRisk ? blockedId : undefined
                        }
                        onPick={(next) => pick(tool, next)}
                      />
                    </div>

                    <AnimatePresence initial={false}>
                      {asking ? (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-3">
                            <p className="text-muted-foreground min-w-0 flex-1 basis-48 text-sm text-pretty">
                              {tool.name} is high risk. Let the agent run it without asking?
                            </p>
                            <div className="ms-auto flex gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirming(null)}
                                className={cn(
                                  "text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-8 items-center rounded-full px-3 text-xs font-medium transition-colors pointer-coarse:h-10",
                                  focusRing
                                )}
                              >
                                Keep asking
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setMany([tool], "allow", `${tool.name}: Allow, without asking.`)
                                }
                                className={cn(
                                  "border-destructive/30 bg-background text-destructive hover:bg-destructive/10 inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium transition-colors pointer-coarse:h-10",
                                  focusRing
                                )}
                              >
                                Yes, allow it
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>

      {anyBlocked || footer ? (
        <footer className="text-muted-foreground border-t px-5 py-3 text-xs text-pretty">
          {anyBlocked ? (
            <p id={blockedId}>
              Tools marked high risk send, pay, delete or deploy. They always ask first.
            </p>
          ) : null}
          {footer}
        </footer>
      ) : null}

      <p role="status" className="sr-only">
        {said}
      </p>
    </section>
  )
}
