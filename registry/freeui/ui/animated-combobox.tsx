"use client"

import * as React from "react"
import { animate, AnimatePresence, motion, useIsPresent, useMotionValue, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export type ComboboxOption = {
  /** Unique in the list. */
  value: string
  label: string
  /** A quieter second line. It is searched too. */
  description?: string
  /** Options with the same group sit together under its name. It is searched too. */
  group?: string
  disabled?: boolean
}

interface SharedProps
  extends Omit<React.ComponentProps<"div">, "children" | "defaultValue" | "onChange" | "ref"> {
  options: ComboboxOption[]
  /** The visible label, over the field. */
  label: React.ReactNode
  /** A hint under the field. */
  description?: React.ReactNode
  /** Marks the field invalid and takes the description's place. Screen readers hear it when it appears. */
  error?: React.ReactNode
  placeholder?: string
  /** What the list says when nothing matches. */
  emptyText?: string
  /** For options that come from a server: called with the search as it changes, and the list shows the options as they are. */
  onSearch?: (query: string) => void
  /** The options are on their way. */
  loading?: boolean
  /** Adds what is chosen to a form, as hidden inputs of this name. */
  name?: string
  disabled?: boolean
  /** The input, such as to focus it. */
  ref?: React.Ref<HTMLInputElement>
}

interface OneProps extends SharedProps {
  multiple?: false
  /** Controlled: the value of the chosen option, or null for none. */
  value?: string | null
  /** Uncontrolled: the option chosen at first. */
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
}

interface SeveralProps extends SharedProps {
  /** Several can be chosen. Each becomes a chip in the field. */
  multiple: true
  /** Controlled: the values of the chosen options. */
  value?: string[]
  /** Uncontrolled: the options chosen at first. */
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}

export type AnimatedComboboxProps = OneProps | SeveralProps

/** An option, with its place among the options and its text as it is searched. */
type Entry = { option: ComboboxOption; place: number; label: string; rest: string }
type Section = { group: string; entries: Entry[] }
/** The highlighted option, and what highlighted it. */
type Active = { value: string; by: "open" | "keys" | "pointer" }

const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const
/** Gap between the field and the list, in px. */
const OFFSET = 6
/** Closest the list comes to the edge of the window, in px. */
const MARGIN = 8
/** Tallest the list gets, in px. */
const MAX_HEIGHT = 320
/** How many options a long list starts with, and how many more it gets as it is scrolled. */
const BATCH = 50

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

const toList = (value: string | string[] | null | undefined) =>
  Array.isArray(value) ? value : value == null ? [] : [value]

/** Lower case without accents, so "cafe" finds "Café". */
const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

const wordsOf = (query: string) => fold(query).split(/\s+/).filter(Boolean)

/** Whether one of a text's own words begins at a place in it. */
const beginsAt = (text: string, at: number) => at === 0 || !/[\p{L}\p{N}]/u.test(text[at - 1]!)

/** Where a typed word is in a text: where one of its words begins with it, or else inside one. -1 for nowhere. */
function findWord(text: string, word: string) {
  for (let at = text.indexOf(word); at !== -1; at = text.indexOf(word, at + 1)) {
    if (beginsAt(text, at)) return at
  }
  return text.indexOf(word)
}

/**
 * How well an option matches, or 0 when one of the words is nowhere in it. The label counts for more
 * than the rest, and the beginning of a word for more than the middle.
 */
function score({ label, rest }: Entry, words: string[]) {
  let total = label.startsWith(words.join(" ")) ? 8 : 0
  for (const word of words) {
    const inLabel = findWord(label, word)
    const inRest = findWord(rest, word)
    if (inLabel === 0) total += 8
    else if (inLabel > 0 && beginsAt(label, inLabel)) total += 6
    else if (inRest >= 0 && beginsAt(rest, inRest)) total += 3
    else if (inLabel > 0) total += 2
    else if (inRest >= 0) total += 1
    else return 0
  }
  return total
}

/** The options that match, the best first, in their groups. Groups come in the order of their best match. */
function search(entries: Entry[], query: string): Section[] {
  const words = wordsOf(query)
  const found = words.length
    ? entries
        .map((entry) => ({ entry, points: score(entry, words) }))
        .filter(({ points }) => points > 0)
        .sort((a, b) => b.points - a.points || a.entry.place - b.entry.place)
        .map(({ entry }) => entry)
    : entries
  const groups = new Map<string, Entry[]>()
  for (const entry of found) {
    const group = entry.option.group ?? ""
    const list = groups.get(group)
    if (list) list.push(entry)
    else groups.set(group, [entry])
  }
  return Array.from(groups, ([group, list]) => ({ group, entries: list }))
}

/** The first of the options, and how many there are before each group. */
function firstOf(sections: Section[], count: number) {
  const first: (Section & { before: number })[] = []
  let before = 0
  for (const { group, entries } of sections) {
    if (before >= count) break
    first.push({ group, entries: entries.slice(0, count - before), before })
    before += entries.length
  }
  return first
}

/** A label in pieces, with the letters that match marked. */
function pieces(label: string, words: string[]) {
  const folded = fold(label)
  // Where each folded letter came from. They line up unless one letter folds into several.
  let from: number[] | null = null
  if (folded.length !== label.length) {
    from = []
    let at = 0
    for (const letter of label) {
      for (let i = 0; i < fold(letter).length; i++) from.push(at)
      at += letter.length
    }
  }
  const marked = new Set<number>()
  for (const word of words) {
    const at = findWord(folded, word)
    if (at === -1) continue
    for (let i = at; i < at + word.length; i++) marked.add(from ? from[i]! : i)
  }
  const list: { text: string; match: boolean }[] = []
  let at = 0
  for (const letter of label) {
    const last = list[list.length - 1]
    // An accent of its own goes with the letter before it.
    const match = last && /\p{M}/u.test(letter) ? last.match : marked.has(at)
    if (last && last.match === match) last.text += letter
    else list.push({ text: letter, match })
    at += letter.length
  }
  return list
}

/** Puts the list under the field, or over it and its label when only that side has room, and as wide as the field. */
function place(list: HTMLElement, field: HTMLElement, wanted: number) {
  const box = field.getBoundingClientRect()
  const over = (field.previousElementSibling ?? field).getBoundingClientRect().top
  // What can be seen of the window, which is less of it while a phone's keyboard is up.
  const view = window.visualViewport
  const top = view?.offsetTop ?? 0
  const bottom = top + (view?.height ?? document.documentElement.clientHeight)
  const room = { below: bottom - box.bottom - OFFSET - MARGIN, above: over - top - OFFSET - MARGIN }
  // It stays on its side as the list gets longer and shorter, for as long as there is some room.
  const before = list.dataset.side as "below" | "above" | undefined
  const keep = before && room[before] >= Math.min(wanted, MAX_HEIGHT / 2)
  const side = keep ? before : room.below >= Math.min(wanted, MAX_HEIGHT) || room.below >= room.above ? "below" : "above"
  list.dataset.side = side
  Object.assign(list.style, {
    left: `${box.left}px`,
    width: `${box.width}px`,
    maxHeight: `${clamp(room[side], 0, MAX_HEIGHT)}px`,
    transformOrigin: side === "below" ? "50% 0%" : "50% 100%",
  })
  list.style.top = `${side === "below" ? box.bottom + OFFSET : over - OFFSET - list.offsetHeight}px`
}

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={cn("size-4 shrink-0", className)}>
      <path d={d} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

interface OptionRowProps {
  id: string
  entry: Entry
  query: string
  /** Where it is in the list, of how many. */
  position: number
  count: number
  active: boolean
  chosen: boolean
}

/** One option. The list hears the pointer for all of them, so that only the rows that change render. */
const OptionRow = React.memo(function OptionRow({ id, entry, query, position, count, active, chosen }: OptionRowProps) {
  const { label, description, disabled } = entry.option
  return (
    <div
      id={id}
      role="option"
      aria-selected={chosen}
      aria-disabled={disabled || undefined}
      aria-posinset={position}
      aria-setsize={count}
      data-place={entry.place}
      className={cn(
        "relative flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 select-none pointer-coarse:min-h-11 aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
        active && "text-accent-foreground"
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="block break-words">
          {pieces(label, wordsOf(query)).map(({ text, match }, i) =>
            match ? (
              <span key={i} className="font-semibold">
                {text}
              </span>
            ) : (
              text
            )
          )}
        </span>
        {description ? <span className="mt-0.5 block text-xs text-muted-foreground">{description}</span> : null}
      </span>
      <Icon
        d="m3.5 8.5 3 3 6-7"
        className={cn(
          "text-primary transition-[opacity,scale] duration-150 motion-reduce:transition-none",
          !chosen && "scale-75 opacity-0"
        )}
      />
    </div>
  )
})

interface ChipProps {
  ref?: React.Ref<HTMLLIElement>
  label: string
  /** Changes with the chips, which is when they slide. */
  chips: string
  disabled: boolean
  onRemove: React.MouseEventHandler<HTMLButtonElement>
  onKeyDown: React.KeyboardEventHandler<HTMLButtonElement>
}

/** One of several that are chosen. */
function Chip({ ref, label, chips, disabled, onRemove, onKeyDown }: ChipProps) {
  const reduce = useReducedMotion()
  // Out of reach of the keys and of screen readers as soon as it starts to go.
  const isPresent = useIsPresent()
  return (
    <motion.li
      ref={ref}
      layout="position"
      layoutDependency={chips}
      inert={!isPresent}
      data-chip
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: reduce ? 1 : 0.9, transition: { duration: 0.12 } }}
      transition={reduce ? { duration: 0.15, layout: { duration: 0 } } : SPRING}
      className="flex h-7 max-w-full min-w-0 items-center rounded-md bg-muted ps-2 font-medium has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50 pointer-coarse:h-9"
    >
      <span className={cn("min-w-0 truncate", disabled && "pe-2")}>{label}</span>
      {disabled ? null : (
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Remove ${label}`}
          // Focus stays where it is, so that a tap does not bring up the keyboard.
          onMouseDown={(event) => event.preventDefault()}
          onClick={onRemove}
          onKeyDown={onKeyDown}
          className="relative grid h-full w-7 shrink-0 cursor-pointer place-items-center text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:text-foreground pointer-coarse:w-9 pointer-coarse:after:absolute pointer-coarse:after:-inset-y-1 pointer-coarse:after:start-0 pointer-coarse:after:-end-2"
        >
          <Icon d="m5 5 6 6m0-6-6 6" className="size-3.5" />
        </button>
      )}
    </motion.li>
  )
}

/** As tall as what is in it, and springs there when that changes. */
function Growing({ className, children }: { className?: string; children: React.ReactNode }) {
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLDivElement>(null)
  const [height, setHeight] = React.useState<number | "auto">("auto")

  React.useLayoutEffect(() => {
    const content = ref.current
    if (!content) return
    // It has no size on a page that is left, which Next.js keeps.
    const observer = new ResizeObserver(() => content.offsetHeight && setHeight(content.offsetHeight))
    observer.observe(content)
    return () => observer.disconnect()
  }, [])

  return (
    <motion.div
      initial={false}
      animate={{ height }}
      transition={reduce ? { duration: 0 } : SPRING}
      className={cn("overflow-clip", className)}
    >
      <div ref={ref}>{children}</div>
    </motion.div>
  )
}

/**
 * A field to search a list in and choose one or several from. What is chosen of several becomes
 * chips in the field, which slide to make room, and the highlight glides from option to option. The
 * list is in the top layer, so nothing clips it.
 */
export function AnimatedCombobox({
  options,
  multiple,
  value,
  defaultValue,
  onValueChange,
  label,
  description,
  error,
  placeholder = "Search…",
  emptyText = "No matches",
  onSearch,
  loading = false,
  name,
  disabled = false,
  id: idProp,
  ref,
  className,
  onBlur,
  ...props
}: AnimatedComboboxProps) {
  const autoId = React.useId()
  const id = idProp ?? autoId
  const reduce = useReducedMotion()
  const [internal, setInternal] = React.useState(() => toList(defaultValue))
  const [open, setOpen] = React.useState(false)
  // What is being typed. null while nobody is searching, when a field for one shows what is chosen.
  const [query, setQuery] = React.useState<string | null>(null)
  const [active, setActive] = React.useState<Active | null>(null)
  const [batches, setBatches] = React.useState(1)
  // What is chosen, kept for when a search on the server takes it off the list.
  const [known, setKnown] = React.useState<ComboboxOption[]>([])
  // What screen readers hear after a choice.
  const [said, setSaid] = React.useState("")
  if (open && disabled) setOpen(false)

  const rootRef = React.useRef<HTMLDivElement>(null)
  const fieldRef = React.useRef<HTMLDivElement>(null)
  const chipsRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  React.useImperativeHandle(ref, () => inputRef.current!)
  const popoverRef = React.useRef<HTMLDivElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const pointer = React.useRef("")
  const highlightY = useMotionValue(0)
  const highlightHeight = useMotionValue(0)

  const chosen = value === undefined ? internal : toList(value)
  const picked = chosen.map(
    (each): ComboboxOption =>
      options.find((option) => option.value === each) ??
      known.find((option) => option.value === each) ?? { value: each, label: each }
  )
  const text = query ?? (multiple ? "" : (picked[0]?.label ?? ""))

  const remote = Boolean(onSearch)
  const entries = React.useMemo(
    () =>
      options.map((option, index): Entry => ({
        option,
        place: index,
        label: fold(option.label),
        rest: fold([option.description, option.group].filter(Boolean).join(" ")),
      })),
    [options]
  )
  const sections = React.useMemo(() => search(entries, remote ? "" : (query ?? "")), [entries, query, remote])
  const listed = sections.flatMap((section) => section.entries)
  const enabled = listed.filter(({ option }) => !option.disabled)
  // While searching, the best match is highlighted until the keys or the pointer pick another. Those
  // of the search before, while the next are on their way, are no match.
  const best = query?.trim() && !loading ? enabled[0] : undefined
  const current = enabled.find(({ option }) => option.value === active?.value) ?? best
  const currentId = open && current ? `${id}-option-${current.place}` : undefined
  // A list of hundreds would be slow to type in if all of it were there.
  const reach = Math.max(batches * BATCH, current ? listed.indexOf(current) + BATCH / 2 : 0)
  const highlightedBy = active?.value === current?.option.value ? active?.by : "open"

  function commit(next: string[]) {
    if (value === undefined) setInternal(next)
    if (multiple) onValueChange?.(next)
    else onValueChange?.(next[0] ?? null)
  }

  // What was searched for last. While an input method is at work, that is not what is typed.
  const sought = React.useRef("")
  function searchFor(next: string, isWhole = true) {
    // The options may be about to change under what is chosen.
    if (remote) setKnown(picked)
    setQuery(next)
    setBatches(1)
    if (!isWhole || next === sought.current) return
    sought.current = next
    onSearch?.(next)
  }

  function endSearch() {
    if (query) searchFor("")
    setQuery(null)
  }

  function show(by: "open" | "ArrowDown" | "ArrowUp") {
    if (disabled) return
    setOpen(true)
    setBatches(1)
    const here = enabled.find(({ option }) => !multiple && option.value === chosen[0])
    const start = here ?? (by === "ArrowDown" ? enabled[0] : by === "ArrowUp" ? enabled[enabled.length - 1] : undefined)
    setActive(start ? { value: start.option.value, by: "open" } : null)
  }

  function remove(option: ComboboxOption) {
    commit(chosen.filter((each) => each !== option.value))
    setSaid(`${option.label} removed`)
  }

  function choose(option: ComboboxOption) {
    if (multiple && chosen.includes(option.value)) remove(option)
    else {
      commit(multiple ? [...chosen, option.value] : [option.value])
      setSaid(`${option.label} ${multiple ? "added" : "chosen"}`)
    }
    endSearch()
    if (remote) setKnown([...picked, option])
    if (multiple) setActive({ value: option.value, by: "open" })
    else setOpen(false)
  }

  /** Puts focus on a chip, or in the search past the last one. */
  function focusChip(index: number) {
    const chips = chipsRef.current?.querySelectorAll<HTMLElement>("[data-chip]:not([inert]) button")
    ;(chips?.[Math.max(index, 0)] ?? inputRef.current)?.focus()
  }

  /** Takes off the chip that has focus, which goes on to the one that takes its place. */
  function removeChip(option: ComboboxOption, index: number) {
    focusChip(index === picked.length - 1 && index > 0 ? index - 1 : index + 1)
    remove(option)
  }

  // Enough of a list to say which side of the field has room for it, whatever is searched for.
  const wanted = options.reduce((height, option) => height + (option.description ? 54 : 36), 8)
  const latest = React.useRef({ open, query, wanted, endSearch })
  React.useLayoutEffect(() => {
    latest.current = { open, query, wanted, endSearch }
  })

  // Escape closes the list, then clears the search, and does nothing else meanwhile. The window sees
  // a key first, while it is capturing, ahead of a dialog that the field sits in.
  React.useLayoutEffect(() => {
    function onEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.isComposing) return
      if (!rootRef.current?.contains(document.activeElement)) return
      if (latest.current.open) setOpen(false)
      else if (latest.current.query) latest.current.endSearch()
      else return
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    window.addEventListener("keydown", onEscape, true)
    return () => {
      window.removeEventListener("keydown", onEscape, true)
      // Next.js keeps a page that is left, and the list would still be open on the way back.
      setOpen(false)
    }
  }, [])

  React.useLayoutEffect(() => {
    const popover = popoverRef.current
    const field = fieldRef.current
    if (!open || !popover || !field) return
    // In the top layer, so no overflow or modal dialog clips it. A popover has no size until it is shown.
    if (typeof popover.showPopover === "function" && !popover.matches(":popover-open")) popover.showPopover()
    delete popover.dataset.side
    const update = () => place(popover, field, latest.current.wanted)
    update()

    let frame = 0
    const sizes = new ResizeObserver((changes) => {
      // A field that grows may leave the list less room. That has to wait for the next frame, as a
      // change of size in answer to a change of size is an error.
      if (changes.every(({ target }) => target === popover)) update()
      else frame = requestAnimationFrame(update)
    })
    sizes.observe(popover)
    sizes.observe(field)
    // A field that is scrolled out of sight leaves nothing for the list to belong to.
    const sight = new IntersectionObserver(([entry]) => {
      if (entry && !entry.isIntersecting) setOpen(false)
    })
    sight.observe(field)
    const onOutside = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const view = window.visualViewport
    window.addEventListener("scroll", update, { capture: true, passive: true })
    window.addEventListener("resize", update)
    view?.addEventListener("resize", update)
    view?.addEventListener("scroll", update)
    document.addEventListener("pointerdown", onOutside, true)
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      sight.disconnect()
      window.removeEventListener("scroll", update, { capture: true })
      window.removeEventListener("resize", update)
      view?.removeEventListener("resize", update)
      view?.removeEventListener("scroll", update)
      document.removeEventListener("pointerdown", onOutside, true)
    }
  }, [open])

  // Brings the highlighted option into view and the highlight to it.
  const wasHighlighted = React.useRef(false)
  React.useLayoutEffect(() => {
    const list = listRef.current
    const row = currentId ? document.getElementById(currentId) : null
    const jump = !wasHighlighted.current || highlightedBy === "open" || reduce
    wasHighlighted.current = Boolean(row)
    if (!list || !row) return
    const { offsetTop: top, offsetHeight: height } = row
    if (highlightedBy !== "pointer") {
      // The first of a group brings its heading along.
      const heading = row.previousElementSibling?.role === "presentation" ? row.previousElementSibling.clientHeight : 0
      if (top - heading < list.scrollTop + 4) list.scrollTop = top - heading - 4
      else if (top + height > list.scrollTop + list.clientHeight - 4) list.scrollTop = top + height + 4 - list.clientHeight
    }
    if (jump) {
      highlightY.jump(top)
      highlightHeight.jump(height)
      return
    }
    const glide = { type: "spring", stiffness: 600, damping: 45 } as const
    const controls = [animate(highlightY, top, glide), animate(highlightHeight, height, glide)]
    return () => controls.forEach((control) => control.stop())
  }, [currentId, highlightedBy, highlightY, highlightHeight, reduce, sections])

  // The name of what is chosen is selected, so that typing replaces it.
  React.useLayoutEffect(() => {
    const input = inputRef.current
    if (!multiple && query === null && input && input === document.activeElement) input.select()
  }, [multiple, query, text])

  // With the search at the end of a field that scrolls, what was just chosen would push it out of sight.
  const count = chosen.length
  React.useLayoutEffect(() => {
    const chips = chipsRef.current
    if (chips && document.activeElement === inputRef.current) chips.scrollTop = chips.scrollHeight
  }, [count])

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    // An input method uses these keys for its own candidates. Safari reports keyCode 229, not isComposing.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    const input = event.currentTarget
    const at = current ? enabled.indexOf(current) : -1
    const last = enabled.length - 1
    const moves: Record<string, number> = {
      ArrowDown: at === last ? 0 : at + 1,
      ArrowUp: at <= 0 ? last : at - 1,
      Home: 0,
      End: last,
    }
    const back = getComputedStyle(input).direction === "rtl" ? "ArrowRight" : "ArrowLeft"

    if (event.key === "Tab") {
      // Focus moves on by itself, and leaving the field closes the list.
      setOpen(false)
    } else if (event.key === "Enter" && open) {
      event.preventDefault()
      if (current) choose(current.option)
    } else if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault()
      show(event.key)
    } else if (open && event.key in moves && !event.shiftKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault()
      const next = enabled[moves[event.key]!]
      if (next) setActive({ value: next.option.value, by: "keys" })
    } else if (multiple && picked.length && !text && event.key === "Backspace") {
      // Holding the key down to delete a word stops at the chips.
      if (!event.repeat) remove(picked[picked.length - 1]!)
    } else if (multiple && picked.length && event.key === back && input.selectionStart === 0 && input.selectionEnd === 0) {
      event.preventDefault()
      focusChip(picked.length - 1)
    }
  }

  function handleChipKey(event: React.KeyboardEvent<HTMLButtonElement>, option: ComboboxOption, index: number) {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) focusChip(index - 1)
    else if (event.key === (rtl ? "ArrowLeft" : "ArrowRight")) focusChip(index + 1)
    else if (event.key === "Home") focusChip(0)
    else if (event.key === "End") focusChip(picked.length)
    else if (event.key === "Delete" || event.key === "Backspace") removeChip(option, index)
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      focusChip(picked.length)
      show(event.key)
    } else {
      // A letter goes on into the search.
      const letter = event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey
      if (letter) inputRef.current?.focus()
      return
    }
    event.preventDefault()
  }

  /** The option under the pointer. */
  function optionAt(event: React.MouseEvent) {
    const row = (event.target as Element).closest<HTMLElement>("[data-place]")
    const option = row ? options[Number(row.dataset.place)] : undefined
    return option?.disabled ? undefined : option
  }

  const invalid = Boolean(error)
  const messageId = error ? `${id}-error` : description ? `${id}-description` : undefined
  const listId = `${id}-list`
  const labelId = `${id}-label`
  const chipKeys = chosen.join("\n")
  const found = listed.length === 1 ? "1 option" : `${listed.length} options`
  const nothing = remote && !query ? "Type to search" : emptyText

  return (
    <div
      ref={rootRef}
      data-slot="animated-combobox"
      className={cn("relative w-full", className)}
      onBlur={(event) => {
        onBlur?.(event)
        // Leaving the window is not leaving the field.
        if (event.currentTarget.contains(event.relatedTarget) || document.activeElement === event.target) return
        setOpen(false)
        endSearch()
      }}
      {...props}
    >
      <label id={labelId} htmlFor={id} className={cn("mb-2 block w-fit text-sm font-medium", disabled && "opacity-50")}>
        {label}
      </label>

      <div
        ref={fieldRef}
        data-slot="animated-combobox-field"
        onMouseDown={(event) => {
          const input = inputRef.current
          const target = event.target as Element
          if (!input || disabled || event.button !== 0 || target.closest("button")) return
          // Anywhere in the field is its search. A press in the text itself places the caret there
          // once the list is open, and until then it selects what is chosen.
          const placing = target === input && (open || multiple || query !== null)
          if (placing && document.activeElement === input) return
          event.preventDefault()
          input.focus()
          if (!multiple && query === null) input.select()
        }}
        onClick={(event) => {
          if (!open && !(event.target as Element).closest("button")) show("open")
        }}
        className={cn(
          "flex cursor-text rounded-lg border bg-background text-sm shadow-xs transition-[border-color,box-shadow] duration-150 has-[input:focus]:ring-[3px] motion-reduce:transition-none",
          disabled && "cursor-not-allowed opacity-50",
          invalid
            ? "border-destructive has-[input:focus]:ring-destructive/20 dark:has-[input:focus]:ring-destructive/40"
            : "has-[input:focus]:border-ring has-[input:focus]:ring-ring/50"
        )}
      >
        <Growing className="min-w-0 flex-1">
          <motion.div
            ref={chipsRef}
            layoutScroll
            className="relative flex max-h-35 flex-wrap gap-1.5 overflow-y-auto p-1.25 pointer-coarse:max-h-44 pointer-coarse:gap-2 pointer-coarse:p-1"
          >
            {multiple ? (
              <ul role="list" aria-label="Chosen" className="contents">
                <AnimatePresence mode="popLayout" initial={false}>
                  {picked.map((option, index) => (
                    <Chip
                      key={option.value}
                      label={option.label}
                      chips={chipKeys}
                      disabled={disabled}
                      onRemove={(event) => {
                        if (document.activeElement === event.currentTarget) removeChip(option, index)
                        else remove(option)
                      }}
                      onKeyDown={(event) => handleChipKey(event, option, index)}
                    />
                  ))}
                </AnimatePresence>
              </ul>
            ) : null}
            <motion.div
              layout="position"
              layoutDependency={chipKeys}
              transition={reduce ? { duration: 0 } : SPRING}
              // After some chips it takes no room at rest, or it would be a line of its own with nothing on it.
              className={cn(
                "min-w-16 flex-1",
                picked.length > 0 && "not-focus-within:-ms-1.5 not-focus-within:min-w-0 pointer-coarse:not-focus-within:-ms-2"
              )}
            >
              <input
                ref={inputRef}
                id={id}
                type="text"
                role="combobox"
                aria-expanded={open && listed.length > 0}
                aria-controls={open && listed.length ? listId : undefined}
                aria-autocomplete="list"
                aria-activedescendant={currentId}
                aria-invalid={invalid || undefined}
                aria-describedby={messageId}
                placeholder={multiple && picked.length ? undefined : placeholder}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                disabled={disabled}
                value={text}
                onFocus={(event) => {
                  if (!multiple && query === null) event.currentTarget.select()
                }}
                onChange={(event) => {
                  const next = event.target.value
                  searchFor(next, !(event.nativeEvent as InputEvent).isComposing)
                  setActive(null)
                  setOpen(true)
                  // Emptying a field for one is choosing none.
                  if (!multiple && !next && chosen.length) {
                    commit([])
                    setSaid(`${picked[0]!.label} removed`)
                  }
                }}
                onCompositionEnd={(event) => searchFor(event.currentTarget.value)}
                onKeyDown={handleKeyDown}
                className="h-7 w-full bg-transparent px-2.25 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed pointer-coarse:h-9 pointer-coarse:px-2.5 pointer-coarse:text-base"
              />
            </motion.div>
          </motion.div>
        </Growing>
        <button
          type="button"
          tabIndex={-1}
          aria-label={open ? "Hide the options" : "Show the options"}
          aria-expanded={open}
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (open) return setOpen(false)
            inputRef.current?.focus()
            show("open")
          }}
          className="grid h-9.5 w-9 shrink-0 cursor-pointer place-items-center text-muted-foreground outline-none disabled:cursor-not-allowed pointer-coarse:size-11"
        >
          {loading ? (
            <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 animate-spin motion-reduce:animate-none">
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth={1.5} opacity={0.25} />
              <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
            </svg>
          ) : (
            <Icon
              d="m4 6 4 4 4-4"
              className={cn(
                "transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                open && "rotate-180"
              )}
            />
          )}
        </button>
      </div>

      {description && !error ? (
        <p id={`${id}-description`} className="mt-2 text-sm text-muted-foreground">
          {description}
        </p>
      ) : null}
      {/* Always in the page, so an error that appears inside it is announced. */}
      <div aria-live="polite">
        {error ? (
          <p id={`${id}-error`} className="mt-2 text-sm text-destructive">
            {error}
          </p>
        ) : null}
      </div>

      <AnimatePresence>
        {open ? (
          // Next to the field rather than in a portal, so that it stays inside any dialog that holds it.
          <motion.div
            key="list"
            ref={popoverRef}
            popover="manual"
            data-slot="animated-combobox-list"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            // Focus stays in the search, and a row or card around the field does not hear the press.
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => event.stopPropagation()}
            className="fixed inset-auto z-50 m-0 flex flex-col overflow-hidden rounded-xl border bg-popover p-0 text-start text-sm font-normal tracking-normal whitespace-normal text-popover-foreground normal-case shadow-lg"
          >
            {listed.length ? (
              <div
                ref={listRef}
                id={listId}
                role="listbox"
                aria-labelledby={labelId}
                aria-multiselectable={multiple || undefined}
                // WebKit sends mouse moves when the list scrolls under a resting pointer. Only a real one counts.
                onMouseMove={(event) => {
                  const at = `${event.clientX},${event.clientY}`
                  if (at === pointer.current) return
                  pointer.current = at
                  const option = optionAt(event)
                  if (option && option.value !== current?.option.value) setActive({ value: option.value, by: "pointer" })
                }}
                onClick={(event) => {
                  const option = optionAt(event)
                  if (!option) return
                  choose(option)
                  // With one chosen there is nothing left to type, so a phone can put its keyboard away.
                  if (!multiple && matchMedia("(pointer: coarse)").matches) inputRef.current?.blur()
                }}
                onScroll={({ currentTarget: list }) => {
                  const isNearEnd = list.scrollTop + 2 * list.clientHeight > list.scrollHeight
                  if (isNearEnd && reach < listed.length) setBatches(Math.floor(reach / BATCH) + 1)
                }}
                className={cn(
                  "relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-1 transition-opacity duration-150 motion-reduce:transition-none",
                  loading && "opacity-60"
                )}
              >
                <motion.div
                  aria-hidden
                  className={cn(
                    "absolute inset-x-1 top-0 rounded-lg bg-accent forced-colors:border-2 forced-colors:border-[Highlight]",
                    !current && "invisible"
                  )}
                  style={{ y: highlightY, height: highlightHeight }}
                />
                {firstOf(sections, reach).map(({ group, entries: rows, before }, index) => (
                  <div
                    key={group}
                    role={group ? "group" : undefined}
                    aria-labelledby={group ? `${listId}-group-${index}` : undefined}
                  >
                    {group ? (
                      <div
                        id={`${listId}-group-${index}`}
                        role="presentation"
                        className="px-2.5 pt-2 pb-1 text-xs font-medium text-muted-foreground"
                      >
                        {group}
                      </div>
                    ) : null}
                    {rows.map((entry, i) => (
                      <OptionRow
                        key={entry.option.value}
                        id={`${id}-option-${entry.place}`}
                        entry={entry}
                        query={query ?? ""}
                        position={before + i + 1}
                        count={listed.length}
                        active={entry === current}
                        chosen={chosen.includes(entry.option.value)}
                      />
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <p className="px-3 py-5 text-center text-muted-foreground">{loading ? "Searching…" : nothing}</p>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <p role="status" className="sr-only">
        {said}
      </p>
      <p role="status" className="sr-only">
        {!open ? "" : loading ? "Searching" : listed.length ? found : nothing}
      </p>
      {name && !disabled
        ? chosen.map((each) => <input key={each} type="hidden" name={name} value={each} />)
        : null}
    </div>
  )
}
