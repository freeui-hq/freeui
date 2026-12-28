"use client"

import * as React from "react"
import { animate, AnimatePresence, motion, useIsPresent, useMotionValue, useReducedMotion, useTransform } from "motion/react"

import { cn } from "@/lib/utils"
import { AnimatedPopover } from "@/registry/freeui/ui/animated-popover"

export type FilterOption = {
  value: string
  label: string
  /** How many there are of it, at the end of its row. */
  count?: number
}

export type Filter = {
  id: string
  /** What it narrows by, such as "Status". A chip's sentence starts with it. */
  label: string
  options: FilterOption[]
  /** Whether several options can be on at once. They can, unless this is false. */
  multiple?: boolean
  /** Shown before the label in the list of filters. */
  icon?: React.ReactNode
}

/** The options that are on, by the id of their filter. */
export type FilterValue = Record<string, string[]>

export interface FilterBarProps extends React.ComponentProps<"div"> {
  filters: Filter[]
  /** The options that are on, by the id of their filter. A filter that is missing or empty is off. */
  value: FilterValue
  onValueChange: (value: FilterValue) => void
  /** How many are left. Said at the end of the bar, and read out when it changes. */
  results?: number
  /** Locale of that number. */
  locale?: string
  /** Goes before the filters, such as a search field. */
  children?: React.ReactNode
}

/** A row of a menu. One that is neither on nor off leads on to more. */
type Row = {
  id: string
  label: string
  on?: boolean
  /** Only one of the rows can be on. */
  single?: boolean
  icon?: React.ReactNode
  note?: React.ReactNode
  onPress: () => void
}

const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const
/** Letters typed less than this many ms apart make one search. */
const TYPEAHEAD_MS = 500

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
const control = cn(
  "relative inline-flex h-9 shrink-0 items-center rounded-lg text-sm font-medium transition-colors",
  // On a touch screen there are 44px to press, past the edges of what is seen.
  "pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.25",
  focusRing
)

const ICONS = {
  filter: "M2.5 4.5h11M4.5 8h7M6.5 11.5h3",
  check: "m4 8.25 2.75 2.75L12 5.5",
  cross: "m5 5 6 6m0-6-6 6",
  on: "m6 4 4 4-4 4",
  back: "M10 4 6 8l4 4",
}

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={cn("size-4 shrink-0", className)}>
      <path d={d} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** As tall as what is in it, and springs there when that changes. */
function Growing({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLDivElement>(null)
  const height = useMotionValue(0)
  const shown = useTransform(height, (value) => value || "auto")

  React.useLayoutEffect(() => {
    const content = ref.current
    if (!content) return
    let target = 0
    const observer = new ResizeObserver(() => {
      const next = content.offsetHeight
      if (next === target) return
      if (target && !reduce) animate(height, next, SPRING)
      else height.jump(next)
      target = next
    })
    observer.observe(content)
    return () => {
      observer.disconnect()
      height.stop()
    }
  }, [height, reduce])

  return (
    // Clipped rather than hidden, which focus could still scroll.
    <motion.div className="overflow-clip" style={{ height: shown }}>
      <div ref={ref} className="relative">
        {children}
      </div>
    </motion.div>
  )
}

interface MenuProps {
  label: string
  rows: Row[]
  /** The row to put focus on. Without one, focus is the popover's to place. */
  startOn?: string
  /** Goes back to the menu that this one came from. */
  onBack?: () => void
}

/** Rows to move through with the arrow keys, Home, End and letters. */
function Menu({ label, rows, startOn, onBack }: MenuProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const typed = React.useRef({ text: "", at: -Infinity })
  const [stop, setStop] = React.useState(startOn ?? rows[0]?.id)

  // The menu it came from takes its focus along as it leaves.
  React.useLayoutEffect(() => {
    if (startOn === undefined) return
    const items = Array.from(ref.current?.querySelectorAll<HTMLElement>("[data-row]") ?? [])
    // With no rows, such as while they are on their way, the button that goes back.
    const start = items.find((item) => item.dataset.row === startOn) ?? items[0] ?? ref.current?.querySelector("button")
    start?.focus({ preventScroll: true })
    start?.scrollIntoView({ block: "nearest" })
  }, [startOn])

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("[data-row]"))
    const at = items.indexOf(event.target as HTMLElement)
    const last = items.length - 1
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const moves: Record<string, number> = {
      ArrowDown: at === last ? 0 : at + 1,
      ArrowUp: at <= 0 ? last : at - 1,
      Home: 0,
      End: last,
    }
    let next: number | undefined = moves[event.key]

    const again = event.timeStamp - typed.current.at < TYPEAHEAD_MS
    if (next === undefined && event.key.length === 1 && (again || event.key !== " ")) {
      const text = (again ? typed.current.text : "") + event.key.toLowerCase()
      typed.current = { text, at: event.timeStamp }
      // One letter, or the same one again and again, steps through the rows that begin with it.
      const start = Array.from(text).every((letter) => letter === text[0]) ? text[0]! : text
      const first = start.length === 1 ? at + 1 : Math.max(at, 0)
      const order = rows.map((_, i) => (first + i) % rows.length)
      next = order.find((i) => rows[i]!.label.toLowerCase().startsWith(start))
    } else if (next === undefined) {
      const row = rows[at]
      if (event.key === (rtl ? "ArrowRight" : "ArrowLeft") && onBack) onBack()
      else if (event.key === (rtl ? "ArrowLeft" : "ArrowRight") && row && row.on === undefined) row.onPress()
      else return
    }
    // The menu owns these keys: no scrolling, and nothing further up hears them.
    event.preventDefault()
    event.stopPropagation()
    if (next === undefined) return
    // The keys move the highlight away from the pointer, until that moves again.
    event.currentTarget.dataset.keys = ""
    items[next]?.focus()
  }

  return (
    <div ref={ref} className="group/menu" onKeyDown={handleKeyDown}>
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className={cn(
            "flex h-9 w-full items-center gap-1.5 border-b px-2.5 text-start text-xs font-medium text-muted-foreground transition-colors hover:text-foreground pointer-coarse:h-11",
            "outline-none focus-visible:bg-accent focus-visible:text-accent-foreground"
          )}
        >
          <Icon d={ICONS.back} className="size-3.5 rtl:-scale-x-100" />
          {label}
          <span className="sr-only">, back to all filters</span>
        </button>
      ) : null}
      {rows.length ? null : <p className="px-3.5 py-2.5 text-muted-foreground">Nothing to choose from</p>}
      <div role="menu" aria-label={label} className="max-h-80 overflow-y-auto overscroll-contain p-1 empty:hidden">
        {rows.map((row) => (
          <button
            key={row.id}
            type="button"
            role={row.on === undefined ? "menuitem" : row.single ? "menuitemradio" : "menuitemcheckbox"}
            aria-checked={row.on}
            aria-haspopup={row.on === undefined ? "menu" : undefined}
            data-row={row.id}
            tabIndex={row.id === stop ? 0 : -1}
            onFocus={() => setStop(row.id)}
            // The keys go on from where the pointer is.
            onPointerMove={(event) => {
              delete ref.current?.dataset.keys
              if (event.pointerType === "mouse" && document.activeElement !== event.currentTarget) {
                event.currentTarget.focus({ preventScroll: true })
              }
            }}
            onClick={row.onPress}
            className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-start outline-none select-none group-not-data-keys/menu:hover:bg-accent group-not-data-keys/menu:hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground active:bg-accent pointer-coarse:min-h-11"
          >
            {row.on === undefined ? (
              row.icon ? (
                <span aria-hidden className="grid size-4 shrink-0 place-items-center text-muted-foreground [&_svg]:size-4">
                  {row.icon}
                </span>
              ) : null
            ) : (
              <span
                aria-hidden
                className={cn(
                  "grid size-4 shrink-0 place-items-center border transition-colors duration-150 motion-reduce:transition-none",
                  row.single ? "rounded-full" : "rounded-[5px]",
                  row.on ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40 bg-background"
                )}
              >
                {row.single ? (
                  <span className={cn("size-1.5 rounded-full bg-current transition-[scale] duration-150 motion-reduce:transition-none", !row.on && "scale-0")} />
                ) : (
                  <Icon
                    d={ICONS.check}
                    className={cn("size-3.5 transition-[scale] duration-150 motion-reduce:transition-none", !row.on && "scale-0")}
                  />
                )}
              </span>
            )}
            <span className="min-w-0 flex-1 break-words">{row.label}</span>
            {row.note === undefined ? null : (
              <span suppressHydrationWarning className="text-xs text-muted-foreground tabular-nums">
                {row.note}
              </span>
            )}
            {row.on === undefined ? <Icon d={ICONS.on} className="size-3.5 text-muted-foreground rtl:-scale-x-100" /> : null}
          </button>
        ))}
      </div>
    </div>
  )
}

/** The options of a filter as the rows of a menu. */
function optionRows(filter: Filter, chosen: string[], onPick: (chosen: string[]) => void, close: () => void): Row[] {
  return filter.options.map((option) => {
    const on = chosen.includes(option.value)
    const single = filter.multiple === false
    return {
      id: option.value,
      label: option.label,
      on,
      single,
      note: option.count,
      onPress() {
        const isOn = (value: string) => (value === option.value ? !on : !single && chosen.includes(value))
        onPick(filter.options.map(({ value }) => value).filter(isOn))
        if (single) close()
      },
    }
  })
}

interface FilterMenuProps {
  filters: Filter[]
  value: FilterValue
  onPick: (id: string, chosen: string[]) => void
  close: () => void
}

/** What the Filter button opens: the filters, then the options of the one that is pressed. */
function FilterMenu({ filters, value, onPick, close }: FilterMenuProps) {
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLDivElement>(null)
  // The filter whose options show, the row to start on, and the side that they come in from.
  const [level, setLevel] = React.useState<{ id?: string; startOn?: string; from: number }>({ from: 1 })
  const only = filters.length === 1 ? filters[0] : undefined
  const filter = only ?? filters.find(({ id }) => id === level.id)

  function go(to: { id?: string; startOn?: string }, side: number) {
    const rtl = ref.current && getComputedStyle(ref.current).direction === "rtl"
    setLevel({ ...to, from: rtl ? -side : side })
  }

  const back = filter && !only ? () => go({ startOn: filter.id }, -1) : undefined
  const latest = React.useRef(back)
  React.useLayoutEffect(() => {
    latest.current = back
  })
  // Escape goes back before it closes. This runs ahead of the popover around it, whose own effects
  // come after those of what is in it, so it hears the key first.
  React.useLayoutEffect(() => {
    function onEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.isComposing || !latest.current) return
      event.preventDefault()
      event.stopImmediatePropagation()
      latest.current()
    }
    window.addEventListener("keydown", onEscape, true)
    return () => window.removeEventListener("keydown", onEscape, true)
  }, [])

  const rows = filter
    ? optionRows(filter, value[filter.id] ?? [], (chosen) => onPick(filter.id, chosen), close)
    : filters.map((each): Row => {
        const count = value[each.id]?.length
        return {
          id: each.id,
          label: each.label,
          icon: each.icon,
          note: count ? (
            <>
              {count}
              <span className="sr-only"> on</span>
            </>
          ) : undefined,
          onPress: () => go({ id: each.id, startOn: value[each.id]?.[0] ?? each.options[0]?.value ?? "" }, 1),
        }
      })

  const away = (side: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: `${side * 100}%` })
  return (
    <div ref={ref}>
      <Growing>
        <AnimatePresence mode="popLayout" initial={false} custom={level.from}>
          <Slide key={filter?.id ?? ""} away={away} from={level.from}>
            <Menu
              label={filter?.label ?? "Filter by"}
              rows={rows}
              startOn={level.startOn}
              onBack={back}
            />
          </Slide>
        </AnimatePresence>
      </Growing>
    </div>
  )
}

interface SlideProps {
  ref?: React.Ref<HTMLDivElement>
  from: number
  away: (side: number) => { opacity: number; x?: string }
  children: React.ReactNode
}

/** Comes in from one side as what was there leaves by the other. */
function Slide({ ref, from, away, children }: SlideProps) {
  const isPresent = useIsPresent()
  return (
    <motion.div
      ref={ref}
      inert={!isPresent}
      custom={from}
      variants={{ in: away, here: { opacity: 1, x: 0 }, out: (side: number) => away(-side) }}
      initial="in"
      animate="here"
      exit="out"
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="w-full"
    >
      {children}
    </motion.div>
  )
}

/** Sends focus on from a chip that is leaving: to the next one, or to the Filter button. */
function passFocusOn(chip: HTMLElement) {
  const part = document.activeElement?.matches("[data-cross]") ? "[data-cross]" : "[data-words]"
  let next = chip.nextElementSibling
  while (next && !next.matches("[data-chip]:not([data-leaving])")) next = next.nextElementSibling
  const bar = chip.closest("[data-slot='filter-bar']")
  const target = next?.querySelector<HTMLElement>(part) ?? bar?.querySelector<HTMLElement>("[data-filter-button]")
  target?.focus()
}

interface FilterChipProps {
  ref?: React.Ref<HTMLDivElement>
  filter: Filter
  chosen: string[]
  /** Changes when the chips do, which is when they slide. */
  arrangement: string
  onOpenChange: (open: boolean) => void
  onPick: (chosen: string[]) => void
}

/** A filter that is on, as a sentence that opens its options, and a cross. */
function FilterChip({ ref, filter, chosen, arrangement, onOpenChange, onPick }: FilterChipProps) {
  const id = React.useId()
  const reduce = useReducedMotion()
  const isPresent = useIsPresent()
  const names = filter.options.filter(({ value }) => chosen.includes(value)).map(({ label }) => label)
  const said = chosen.length > 2 ? `any of ${chosen.length}` : (names.length ? names : chosen).join(" or ") || "any"

  React.useLayoutEffect(() => {
    const chip = document.getElementById(id)
    if (!isPresent && chip?.contains(document.activeElement)) passFocusOn(chip)
  }, [isPresent, id])

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key !== "Delete" && event.key !== "Backspace") return
    event.preventDefault()
    onPick([])
  }

  const slide = {
    layoutDependency: arrangement,
    transition: reduce ? { duration: 0.15, layout: { duration: 0 } } : SPRING,
  }
  return (
    <motion.div
      ref={ref}
      id={id}
      layout
      {...slide}
      data-chip
      data-leaving={!isPresent || undefined}
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: reduce ? 1 : 0.9, transition: { duration: 0.12 } }}
      // Once what is in its place has moved along.
      transition={reduce ? slide.transition : { ...SPRING, opacity: { duration: 0.2, delay: 0.1 } }}
      className="flex max-w-full shrink-0 rounded-lg border bg-background shadow-xs"
    >
      <AnimatedPopover
        label={filter.label}
        onOpenChange={onOpenChange}
        className="w-60 p-0"
        trigger={
          <motion.button
            layout
            {...slide}
            type="button"
            data-words
            onKeyDown={handleKeyDown}
            className={cn(control, "h-8.5 min-w-0 shrink rounded-e-none ps-3 pe-2 font-normal hover:bg-muted aria-expanded:bg-muted")}
          >
            {/* Cut off at its own edge, so that longer words come out as the chip grows. */}
            <motion.span layout {...slide} className="min-w-0 overflow-hidden">
              <motion.span layout="position" {...slide} className="block truncate">
                <span className="text-muted-foreground">{filter.label} is</span> <span className="font-medium">{said}</span>
              </motion.span>
            </motion.span>
          </motion.button>
        }
      >
        {(close) => (
          <div className="pt-1">
            <p aria-hidden className="px-3.5 pt-1.5 pb-0.5 text-xs font-medium text-muted-foreground">
              {filter.label}
            </p>
            <Menu label={filter.label} rows={optionRows(filter, chosen, onPick, close)} />
          </div>
        )}
      </AnimatedPopover>
      <motion.button
        layout="position"
        {...slide}
        type="button"
        data-cross
        aria-label={`Remove the ${filter.label} filter`}
        onKeyDown={handleKeyDown}
        onClick={(event) => {
          // Safari leaves focus out of buttons that are clicked, and then it could not be passed on.
          event.currentTarget.focus({ preventScroll: true })
          onPick([])
        }}
        className={cn(
          control,
          "h-8.5 w-8 justify-center rounded-s-none border-s text-muted-foreground hover:bg-muted hover:text-foreground pointer-coarse:after:-inset-x-1.75"
        )}
      >
        <Icon d={ICONS.cross} className="size-3.5" />
      </motion.button>
    </motion.div>
  )
}

/**
 * Narrows a list. A button opens the filters to choose from, and each one that is on is a chip that
 * reads as a sentence, "Status is Draft or Returned", to change it or to take it off. The chips
 * slide as they come and go, and on a phone they scroll sideways in one row.
 */
export function FilterBar({
  filters,
  value,
  onValueChange,
  results,
  locale = "en-US",
  children,
  className,
  ...props
}: FilterBarProps) {
  const reduce = useReducedMotion()
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  // The chip whose options are open. It stays until they close, also with nothing chosen.
  const [open, setOpen] = React.useState<string | null>(null)

  // Next.js keeps a page that is left, and the popover would not say that it has closed.
  React.useLayoutEffect(() => () => setOpen(null), [])

  // A press that closes them has to end first. A chip with nothing chosen goes, and what comes after
  // it would slide in under the pointer.
  const pressing = React.useRef(false)
  React.useEffect(() => {
    const listening = new AbortController()
    const options = { signal: listening.signal, capture: true }
    window.addEventListener("pointerdown", () => (pressing.current = true), options)
    for (const type of ["pointerup", "pointercancel"]) {
      window.addEventListener(type, () => (pressing.current = false), options)
    }
    return () => listening.abort()
  }, [])

  function closed(id: string) {
    const close = () => setOpen((now) => (now === id ? null : now))
    if (!pressing.current) return close()
    const waiting = new AbortController()
    for (const type of ["pointerup", "pointercancel"]) {
      window.addEventListener(
        type,
        () => {
          waiting.abort()
          // After the click, which comes behind it.
          window.setTimeout(close)
        },
        { signal: waiting.signal }
      )
    }
  }

  // Chips stay in the order in which they came.
  const on = filters.map(({ id }) => id).filter((id) => id === open || value[id]?.length)
  const [order, setOrder] = React.useState(on)
  const shown = [...order.filter((id) => on.includes(id)), ...on.filter((id) => !order.includes(id))]
  if (shown.join("\n") !== order.join("\n")) setOrder(shown)
  const chips = shown.flatMap((id) => filters.find((filter) => filter.id === id) ?? [])
  const arrangement = JSON.stringify(shown.map((id) => [id, value[id]]))

  function pick(id: string, chosen: string[]) {
    const next = Object.entries({ ...value, [id]: chosen })
    onValueChange(Object.fromEntries(next.filter(([, options]) => options?.length)))
  }

  const slide = {
    layout: "position",
    layoutDependency: arrangement,
    transition: reduce ? { duration: 0.15, layout: { duration: 0 } } : SPRING,
  } as const
  return (
    <div
      data-slot="filter-bar"
      className={cn("relative flex flex-wrap items-center gap-2 [--bleed:0px]", className)}
      {...props}
    >
      {children}
      <AnimatedPopover
        label="Filter"
        className="w-60 p-0"
        trigger={
          <button
            ref={buttonRef}
            type="button"
            data-filter-button
            className={cn(control, "gap-2 border bg-background px-3 shadow-xs hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 dark:aria-expanded:bg-input/50 aria-expanded:bg-muted")}
          >
            <Icon d={ICONS.filter} className="text-muted-foreground" />
            Filter
          </button>
        }
      >
        {(close) => <FilterMenu filters={filters} value={value} onPick={pick} close={close} />}
      </AnimatedPopover>

      {/* On a phone, a row of its own that runs under the padding around it, out to the edges. */}
      <motion.div
        layoutScroll
        // Browsers leave what has focus cut off at the side, as long as some of it can be seen.
        onFocus={(event) => {
          const { target } = event
          if (target.matches(":focus-visible") && !target.closest("[popover]")) {
            target.scrollIntoView({ block: "nearest", inline: "nearest" })
          }
        }}
        className={cn(
          "contents max-sm:relative max-sm:-mx-(--bleed) max-sm:-my-1 max-sm:flex max-sm:w-[calc(100%+2*var(--bleed))] max-sm:gap-2 max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:px-(--bleed) max-sm:py-1 max-sm:empty:hidden",
          "max-sm:order-1 max-sm:scroll-px-(--bleed) max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden"
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {chips.map((filter) => (
            <FilterChip
              key={`chip-${filter.id}`}
              filter={filter}
              chosen={value[filter.id] ?? []}
              arrangement={arrangement}
              onOpenChange={(isOpen) => {
                if (isOpen) setOpen(filter.id)
                else closed(filter.id)
              }}
              onPick={(chosen) => pick(filter.id, chosen)}
            />
          ))}
          {chips.length > 1 ? (
            <motion.button
              key="clear"
              {...slide}
              // On to another line it would fly across the chips.
              layout="x"
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              onClick={() => {
                onValueChange({})
                buttonRef.current?.focus({ preventScroll: true })
              }}
              className={cn(control, "px-2 text-muted-foreground hover:text-foreground")}
            >
              Clear all
            </motion.button>
          ) : null}
        </AnimatePresence>
      </motion.div>

      {results === undefined ? null : (
        <motion.p {...slide} role="status" suppressHydrationWarning className="ms-auto text-sm text-muted-foreground tabular-nums">
          {results === 1 ? "1 result" : results ? `${results.toLocaleString(locale)} results` : "No results"}
        </motion.p>
      )}
    </div>
  )
}
