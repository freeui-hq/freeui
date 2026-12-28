"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export type AgentNodeStatus = "pending" | "running" | "done" | "failed" | "waiting"

export type AgentNode = {
  id: string
  /** What the agent is called, such as "Research agent". */
  name: string
  /** What it was asked to do. Cut to one line until the node is open. */
  task?: string
  status: AgentNodeStatus
  /** The agents it spawned, in order. */
  children?: AgentNode[]
  /** Tokens it used on its own, shown compact as 12.4K. */
  tokens?: number
  /** What it spent on its own, in whole currency units such as dollars. */
  cost?: number
  /** How long it took, as people read it, such as "1m 12s". */
  duration?: string
}

export interface AgentTreeProps extends Omit<
  React.ComponentProps<"section">,
  "title" | "children" | "onSelect"
> {
  /** The lead agents, each with the ones it spawned under it. */
  nodes: AgentNode[]
  /** Heading over the tree. */
  title?: string
  /** The ids of the open branches. Controlled: pass onExpandedChange with it. */
  expanded?: string[]
  /** The branches to open to begin with. Every branch, if left out. */
  defaultExpanded?: string[]
  onExpandedChange?: (expanded: string[]) => void
  /** The id of the chosen agent. Controlled: pass onSelect with it. */
  selected?: string | null
  defaultSelected?: string
  /** Called with the id of the agent that was chosen. */
  onSelect?: (id: string) => void
  /** ISO 4217 code for what the costs are in. */
  currency?: string
  /** Who the money is formatted for. */
  locale?: string
}

const EASE = [0.22, 1, 0.36, 1] as const

const STATUS: Record<AgentNodeStatus, string> = {
  pending: "Not started",
  running: "Running",
  done: "Done",
  failed: "Failed",
  waiting: "Waiting on a person",
}

// shadcn's tokens have no caution and no good, so they are the theme's red, turned, as Status Badge does.
const TONE: Record<AgentNodeStatus, string> = {
  pending: "var(--muted-foreground)",
  running: "var(--primary)",
  done: "var(--primary)",
  failed: "var(--destructive)",
  waiting: "var(--warning, oklch(from var(--destructive) calc(l + 0.1) calc(c * 0.8) 75))",
}

/** The small shapes of Status Badge, so a row never rests on colour alone. */
const MARKS: Record<AgentNodeStatus, React.ReactNode> = {
  pending: <circle cx="6" cy="6" r="3.25" strokeWidth={1.5} />,
  running: <circle cx="6" cy="6" r="4" fill="currentColor" stroke="none" />,
  done: <path d="m2.5 6.5 2.5 2.5 4.5-5.5" strokeWidth={1.75} />,
  failed: <path d="m3 3 6 6M9 3 3 9" strokeWidth={1.75} />,
  waiting: <path d="M6 2 10.75 10H1.25Z" fill="currentColor" strokeWidth={1.25} />,
}

/** Tokens as people read them: 840, 12.4K, 240k. */
function compact(tokens: number) {
  if (tokens < 1000) return String(Math.round(tokens))
  const thousands = tokens / 1000
  return `${thousands < 10 ? thousands.toFixed(1) : Math.round(thousands)}K`
}

type Totals = { tokens: number; cost: number; agents: number; running: number }

const EMPTY: Totals = { tokens: 0, cost: 0, agents: 0, running: 0 }

/** A node with where it sits in the tree, in the order it is read and walked. */
type Row = { node: AgentNode; depth: number; parent?: string; at: number; of: number }

function rowsOf(nodes: AgentNode[], isOpen: (id: string) => boolean): Row[] {
  const rows: Row[] = []
  const walk = (list: AgentNode[], depth: number, parent?: string) => {
    list.forEach((node, index) => {
      rows.push({ node, depth, parent, at: index + 1, of: list.length })
      if (node.children?.length && isOpen(node.id)) walk(node.children, depth + 1, node.id)
    })
  }
  walk(nodes, 0)
  return rows
}

/**
 * A lead agent and the agents it spawned, as a tree: each one's status, task and what it used,
 * with the totals of a branch rolled up while it is closed. It is a real tree to a screen reader,
 * so the arrow keys open, close and move through it.
 */
export function AgentTree({
  nodes,
  title = "Agents",
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
  selected: selectedProp,
  defaultSelected,
  onSelect,
  currency = "USD",
  locale = "en-US",
  className,
  ...props
}: AgentTreeProps) {
  const uid = React.useId()
  const reduce = useReducedMotion() ?? false
  const money = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 2 }),
    [locale, currency]
  )

  // Every branch is open until someone closes one.
  const [openInternal, setOpenInternal] = React.useState(() => {
    if (defaultExpanded) return new Set(defaultExpanded)
    const all = new Set<string>()
    const walk = (list: AgentNode[]) => {
      for (const node of list) {
        if (node.children?.length) all.add(node.id)
        if (node.children) walk(node.children)
      }
    }
    walk(nodes)
    return all
  })
  const openProp = React.useMemo(() => expandedProp && new Set(expandedProp), [expandedProp])
  const open = openProp ?? openInternal

  const [selectedInternal, setSelectedInternal] = React.useState<string | null>(
    defaultSelected ?? null
  )
  const selected = selectedProp === undefined ? selectedInternal : selectedProp

  const rows = React.useMemo(() => rowsOf(nodes, (id) => open.has(id)), [nodes, open])

  // What each branch has used in all, for the rows that are closed.
  const totals = React.useMemo(() => {
    const map = new Map<string, Totals>()
    const walk = (node: AgentNode): Totals => {
      const sum: Totals = {
        tokens: node.tokens ?? 0,
        cost: node.cost ?? 0,
        agents: 1,
        running: node.status === "running" ? 1 : 0,
      }
      for (const child of node.children ?? []) {
        const inner = walk(child)
        sum.tokens += inner.tokens
        sum.cost += inner.cost
        sum.agents += inner.agents
        sum.running += inner.running
      }
      map.set(node.id, sum)
      return sum
    }
    for (const node of nodes) walk(node)
    return map
  }, [nodes])

  const all = nodes.reduce<Totals>((sum, node) => {
    const inner = totals.get(node.id) ?? EMPTY
    return {
      tokens: sum.tokens + inner.tokens,
      cost: sum.cost + inner.cost,
      agents: sum.agents + inner.agents,
      running: sum.running + inner.running,
    }
  }, EMPTY)

  // Which row Tab reaches, and where the arrow keys go from.
  const [focused, setFocused] = React.useState<string | null>(null)
  const here = rows.some(({ node }) => node.id === focused)
    ? focused
    : ((selected && rows.some(({ node }) => node.id === selected) ? selected : rows[0]?.node.id) ??
      null)
  const items = React.useRef(new Map<string, HTMLLIElement>())
  const moved = React.useRef(false)

  React.useEffect(() => {
    if (!moved.current) return
    moved.current = false
    if (here) items.current.get(here)?.focus()
  })

  // What finished or failed while the tree was on screen. What was already there is not news.
  const [news, setNews] = React.useState<{ key: number; text: string } | null>(null)
  const seen = React.useRef<Map<string, AgentNodeStatus> | null>(null)
  React.useEffect(() => {
    const before = seen.current
    const flat = new Map<string, AgentNode>()
    const walk = (list: AgentNode[]) => {
      for (const node of list) {
        flat.set(node.id, node)
        if (node.children) walk(node.children)
      }
    }
    walk(nodes)
    seen.current = new Map([...flat].map(([id, node]) => [id, node.status]))
    if (!before) return
    const changed = [...flat.values()].filter(
      (node) =>
        (node.status === "done" || node.status === "failed") &&
        before.has(node.id) &&
        before.get(node.id) !== node.status
    )
    if (changed.length) {
      setNews((last) => ({
        key: (last?.key ?? 0) + 1,
        text: changed.map((node) => `${STATUS[node.status]}: ${node.name}.`).join(" "),
      }))
    }
  }, [nodes])

  function setOpen(id: string, next: boolean) {
    const list = new Set(open)
    if (next) list.add(id)
    else list.delete(id)
    if (openProp === undefined) setOpenInternal(list)
    onExpandedChange?.([...list])
  }

  function choose(id: string) {
    if (selectedProp === undefined) setSelectedInternal(id)
    onSelect?.(id)
  }

  function go(id: string | undefined) {
    if (!id) return
    moved.current = true
    setFocused(id)
  }

  function handleKeyDown(event: React.KeyboardEvent, row: Row) {
    const { node, parent } = row
    const isBranch = Boolean(node.children?.length)
    const isOpen = isBranch && open.has(node.id)
    const index = rows.findIndex(({ node: each }) => each.id === node.id)

    switch (event.key) {
      case "ArrowDown":
        go(rows[index + 1]?.node.id)
        break
      case "ArrowUp":
        go(rows[index - 1]?.node.id)
        break
      case "ArrowRight":
        if (!isBranch) return
        if (isOpen) go(node.children?.[0]?.id)
        else setOpen(node.id, true)
        break
      case "ArrowLeft":
        if (isOpen) setOpen(node.id, false)
        else go(parent)
        break
      case "Home":
        go(rows[0]?.node.id)
        break
      case "End":
        go(rows.at(-1)?.node.id)
        break
      case "Enter":
      case " ":
        choose(node.id)
        break
      default:
        return
    }
    event.preventDefault()
    event.stopPropagation()
  }

  // A plain function, not a component, so that opening a branch does not remount the rows inside it.
  function branch(list: AgentNode[], depth: number, parent?: string): React.ReactNode[] {
    return list.map((node, index) => {
      const row: Row = { node, depth, parent, at: index + 1, of: list.length }
      const isBranch = Boolean(node.children?.length)
      const isOpen = isBranch && open.has(node.id)
      const isSelected = node.id === selected
      // A closed branch counts for everything under it, so nothing is hidden with it.
      const sum = totals.get(node.id) ?? EMPTY
      const rolled = isBranch && !isOpen
      const tokens = rolled ? sum.tokens : node.tokens
      const cost = rolled ? sum.cost : node.cost
      const rowId = `${uid}row${node.id}`

      return (
        <li
          key={node.id}
          ref={(element) => {
            if (element) items.current.set(node.id, element)
            else items.current.delete(node.id)
          }}
          role="treeitem"
          aria-labelledby={rowId}
          aria-level={depth + 1}
          aria-posinset={index + 1}
          aria-setsize={list.length}
          aria-expanded={isBranch ? isOpen : undefined}
          aria-selected={isSelected || undefined}
          tabIndex={node.id === here ? 0 : -1}
          onKeyDown={(event) => handleKeyDown(event, row)}
          onClick={(event) => {
            event.stopPropagation()
            go(node.id)
            choose(node.id)
          }}
          style={{ "--tone": TONE[node.status] } as React.CSSProperties}
          className={cn(
            "cursor-default rounded-lg outline-none",
            "focus-visible:ring-ring/50 focus-visible:ring-[3px]"
          )}
        >
          <div
            id={rowId}
            className={cn(
              "flex items-start gap-1.5 rounded-lg py-1.5 pe-2 transition-colors",
              isSelected ? "bg-accent text-accent-foreground" : "hover:bg-muted/60"
            )}
            style={{ paddingInlineStart: 6 + depth * 14 }}
          >
            {isBranch ? (
              <button
                type="button"
                tabIndex={-1}
                aria-hidden
                onClick={(event) => {
                  event.stopPropagation()
                  setOpen(node.id, !isOpen)
                  go(node.id)
                }}
                className="text-muted-foreground hover:text-foreground -m-0.5 grid size-5 shrink-0 place-items-center rounded transition-colors"
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  className={cn(
                    "size-3.5 transition-[rotate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    isOpen && "rotate-90"
                  )}
                >
                  <path
                    d="m6 4 4 4-4 4"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            ) : (
              <span aria-hidden className="size-4 shrink-0" />
            )}

            <svg
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className={cn(
                "mt-1 size-3 shrink-0 text-(--tone)",
                node.status === "running" && "animate-pulse motion-reduce:animate-none"
              )}
            >
              {MARKS[node.status]}
            </svg>

            <span className="min-w-0 flex-1">
              <span className="block text-sm leading-5 font-medium text-pretty [overflow-wrap:anywhere]">
                {node.name}
              </span>
              {node.task ? (
                <span
                  className={cn(
                    "text-muted-foreground block text-xs leading-5",
                    isSelected || isOpen ? "text-pretty [overflow-wrap:anywhere]" : "truncate"
                  )}
                >
                  {node.task}
                </span>
              ) : null}
              <span suppressHydrationWarning className="sr-only">
                {STATUS[node.status]}.{rolled ? " Totals include the agents under it." : ""}
                {tokens === undefined ? "" : ` ${compact(tokens)} tokens.`}
                {cost === undefined ? "" : ` ${money.format(cost)}.`}
                {node.duration ? ` ${node.duration}.` : ""}
              </span>
            </span>

            <span
              aria-hidden
              className="text-muted-foreground flex shrink-0 items-baseline gap-2.5 pt-0.5 text-xs leading-5 tabular-nums"
            >
              {tokens === undefined ? null : (
                <span className="@max-sm:hidden">{compact(tokens)}</span>
              )}
              {cost === undefined ? null : (
                <span
                  suppressHydrationWarning
                  className={cn(rolled && "text-foreground font-medium")}
                >
                  {money.format(cost)}
                </span>
              )}
              {node.duration ? <span>{node.duration}</span> : null}
            </span>
          </div>

          {isBranch ? (
            <motion.ul
              role="group"
              inert={!isOpen}
              initial={false}
              animate={isOpen ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : {
                      height: { duration: 0.4, ease: EASE },
                      opacity: { duration: 0.25, ease: EASE, delay: isOpen ? 0.05 : 0 },
                    }
              }
              className="overflow-hidden"
            >
              {branch(node.children ?? [], depth + 1, node.id)}
            </motion.ul>
          ) : null}
        </li>
      )
    })
  }

  return (
    <section
      data-slot="agent-tree"
      aria-labelledby={`${uid}title`}
      className={cn(
        "bg-card text-card-foreground @container w-full rounded-2xl border shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30",
        className
      )}
      {...props}
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 pt-5 pb-4">
        <h2 id={`${uid}title`} className="font-semibold tracking-tight text-pretty">
          {title}
        </h2>
        <p suppressHydrationWarning className="text-muted-foreground text-sm tabular-nums">
          {all.agents} {all.agents === 1 ? "agent" : "agents"} · {compact(all.tokens)} tokens ·{" "}
          {money.format(all.cost)}
          {all.running ? <span className="text-foreground"> · {all.running} running</span> : null}
        </p>
      </header>

      <ul role="tree" aria-labelledby={`${uid}title`} className="border-t px-3 py-3">
        {branch(nodes, 0)}
      </ul>

      <p role="status" className="sr-only">
        {news ? <span key={news.key}>{news.text}</span> : null}
      </p>
    </section>
  )
}
