"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export type ModelOption = {
  id: string
  name: string
  /** A short line under the name, such as what the model is good at. */
  description?: string
  /** A small pill after the name, such as "New" or "Fast". */
  badge?: string
}

export interface ModelPickerProps
  extends Omit<React.ComponentProps<"button">, "value" | "defaultValue" | "children" | "type" | "ref"> {
  models: ModelOption[]
  /** Controlled: the id of the chosen model. */
  value?: string
  /** Uncontrolled: the model chosen at first. Defaults to the first model. */
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** Accessible name of the button and its list. */
  label?: string
}

const EASE = [0.22, 1, 0.36, 1] as const
/** Gap between the trigger and the list, in px. */
const OFFSET = 6
/** Closest the list comes to the edge of the window, in px. */
const MARGIN = 8
/** Letters typed less than this many ms apart make one search. */
const TYPEAHEAD_MS = 500

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

/** Puts the list under the trigger, or above it when only that side has room, and scrolls it when neither does. */
function place(list: HTMLElement, trigger: HTMLElement) {
  const anchor = trigger.getBoundingClientRect()
  const { clientWidth: vw, clientHeight: vh } = document.documentElement
  list.style.minWidth = `${anchor.width}px`
  // The full height, also while a max height cuts the list short.
  const height = list.scrollHeight + list.offsetHeight - list.clientHeight
  const below = vh - anchor.bottom - OFFSET - MARGIN
  const above = anchor.top - OFFSET - MARGIN
  const side = height <= below || below >= above ? "bottom" : "top"
  const x = clamp(anchor.left, MARGIN, vw - list.offsetWidth - MARGIN)
  list.dataset.side = side
  Object.assign(list.style, {
    left: `${Math.round(x)}px`,
    top: side === "bottom" ? `${Math.round(anchor.bottom + OFFSET)}px` : "auto",
    bottom: side === "top" ? `${Math.round(vh - anchor.top + OFFSET)}px` : "auto",
    maxHeight: `${Math.max(side === "bottom" ? below : above, 0)}px`,
    // The entrance grows from the edge that faces the trigger, under its middle.
    transformOrigin: `${Math.round(clamp(anchor.left + anchor.width / 2 - x, 0, list.offsetWidth))}px ${side === "bottom" ? "0%" : "100%"}`,
  })
}

/**
 * Where typed text moves: the first name from the active option on that starts with it. A single
 * letter, or the same letter again and again, starts past the active option and steps through the
 * names that begin with it.
 */
function findMatch(models: ModelOption[], text: string, active: number) {
  const prefix = Array.from(text).every((char) => char === text[0]) ? text.charAt(0) : text
  const start = prefix.length === 1 ? active + 1 : active
  for (let step = 0; step < models.length; step++) {
    const index = (start + step) % models.length
    if (models[index]!.name.toLowerCase().startsWith(prefix)) return index
  }
  return -1
}

/**
 * A compact button that names the AI model answering, and opens a list of models with a short
 * description and an optional badge each. The list grows out of the button, below it or above it
 * near the bottom of the screen, in the top layer so nothing clips it. Arrows, Home, End and
 * typing move through the list, Enter or Space chooses, Escape and Tab close, and focus returns
 * to the button.
 */
export function ModelPicker({
  models,
  value,
  defaultValue,
  onValueChange,
  label = "Model",
  disabled,
  className,
  onClick,
  onKeyDown,
  ...props
}: ModelPickerProps) {
  const id = React.useId()
  const reduce = useReducedMotion()
  const [internal, setInternal] = React.useState(defaultValue)
  // The highlighted option while the list is open, null while it is closed.
  const [active, setActive] = React.useState<number | null>(null)
  // Disabling the picker, or taking away the active model, closes the list.
  if (active !== null && (disabled || active >= models.length)) setActive(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const typed = React.useRef({ text: "", at: -Infinity })
  const spacePressed = React.useRef(false)
  const pointer = React.useRef("")

  // Read at render time, so models that load after mount still start on the first one.
  const current = value ?? internal ?? models[0]?.id
  const selectedIndex = models.findIndex((model) => model.id === current)
  const selected = models[selectedIndex]
  const open = active !== null
  const listId = `${id}-list`
  const optionId = (index: number) => `${id}-option-${index}`

  function show() {
    if (!models.length) return
    // Each opening starts a fresh search.
    typed.current = { text: "", at: -Infinity }
    spacePressed.current = false
    setActive(Math.max(selectedIndex, 0))
  }

  function close() {
    setActive(null)
    triggerRef.current?.focus()
  }

  function choose(index: number) {
    const model = models[index]
    close()
    if (!model || model.id === current) return
    if (value === undefined) setInternal(model.id)
    onValueChange?.(model.id)
  }

  function move(index: number) {
    setActive(index)
    listRef.current?.children[index]?.scrollIntoView({ block: "nearest" })
  }

  React.useLayoutEffect(() => {
    const list = listRef.current
    const trigger = triggerRef.current
    if (!open || !list || !trigger) return
    // In the top layer, so no overflow or modal dialog clips it. A popover has no size until shown.
    if (typeof list.showPopover === "function" && !list.matches(":popover-open")) list.showPopover()
    const update = () => place(list, trigger)
    update()
    list.focus({ preventScroll: true })
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" })

    // A press or focus anywhere else closes the list and leaves focus where it went.
    const onOutside = (event: Event) => {
      const target = event.target as Node | null
      if (!list.contains(target) && !trigger.contains(target)) setActive(null)
    }
    // Escape closes the list and nothing else. The window sees a key first, while it is capturing,
    // ahead of dialogs such as Radix's that listen on the document.
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      event.stopPropagation()
      setActive(null)
      trigger.focus()
    }
    const observer = new ResizeObserver(update)
    observer.observe(list)
    window.addEventListener("scroll", update, { capture: true, passive: true })
    window.addEventListener("resize", update)
    window.addEventListener("keydown", onEscape, true)
    document.addEventListener("pointerdown", onOutside, true)
    document.addEventListener("focusin", onOutside)
    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", update, { capture: true })
      window.removeEventListener("resize", update)
      window.removeEventListener("keydown", onEscape, true)
      document.removeEventListener("pointerdown", onOutside, true)
      document.removeEventListener("focusin", onOutside)
    }
  }, [open])

  function onListKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (active === null) return
    if (event.key === "Tab") {
      // Focus is back on the trigger before the browser acts, so Tab moves on from there.
      close()
      return
    }
    const last = models.length - 1
    const moves: Record<string, number> = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }
    const next = moves[event.key]
    if (next !== undefined) move(next)
    else if (event.key === "Enter") {
      if (!event.repeat) choose(active)
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const typing = event.timeStamp - typed.current.at < TYPEAHEAD_MS
      const text = (typing ? typed.current.text : "") + event.key.toLowerCase()
      const match = findMatch(models, text, active)
      // Space chooses, unless it carries a search on to a name, as in "Kite M".
      if (event.key === " " && match === -1) spacePressed.current = true
      else {
        typed.current = { text, at: event.timeStamp }
        if (match !== -1) move(match)
      }
    } else return
    // The list owns these keys: no scrolling, no closing a dialog, no handlers further up.
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        data-slot="model-picker"
        aria-label={selected ? `${label}: ${selected.name}` : label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        disabled={disabled}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          if (open) close()
          else show()
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return
          event.preventDefault()
          show()
        }}
        className={cn(
          "inline-flex h-8 max-w-full min-w-0 items-center gap-1.5 rounded-full border bg-background pr-2.5 pl-3 text-sm font-medium whitespace-nowrap shadow-xs transition-colors outline-none select-none",
          "hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-expanded:bg-muted dark:bg-input/30 dark:hover:bg-input/50 dark:aria-expanded:bg-input/50",
          className
        )}
        {...props}
      >
        <span className="truncate">{selected?.name ?? label}</span>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden
          className={cn(
            "size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            open && "rotate-180"
          )}
        >
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <AnimatePresence>
        {active !== null ? (
          // Rendered next to the trigger rather than in a portal, so it stays inside any dialog or
          // focus trap that holds the trigger. The top layer lifts it out of clipping and stacking.
          <motion.div
            key="list"
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
            aria-activedescendant={optionId(active)}
            tabIndex={-1}
            popover="manual"
            data-slot="model-picker-list"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.2, ease: EASE }}
            onKeyDown={onListKeyDown}
            onKeyUp={(event) => {
              // Space chooses on release, as on a button, so the release cannot land on the trigger and reopen it.
              if (event.key !== " " || !spacePressed.current) return
              spacePressed.current = false
              choose(active)
            }}
            // Its own text styles, or it would inherit them from wherever the trigger sits.
            className="fixed inset-auto z-50 m-0 flex w-72 max-w-[calc(100vw-1rem)] flex-col gap-0.5 overflow-y-auto overscroll-contain rounded-xl border bg-popover p-1 text-start text-sm font-normal tracking-normal whitespace-normal text-popover-foreground normal-case shadow-lg outline-none"
          >
            {models.map((model, index) => (
              <div
                key={model.id}
                id={optionId(index)}
                role="option"
                aria-selected={index === selectedIndex}
                aria-label={model.badge ? `${model.name}, ${model.badge}` : model.name}
                aria-describedby={model.description ? `${optionId(index)}-description` : undefined}
                onClick={() => choose(index)}
                // WebKit sends mouse moves when the list scrolls under a resting pointer. Only a real move picks,
                // and only while the list is open, not while it fades out.
                onMouseMove={(event) => {
                  const at = `${event.clientX},${event.clientY}`
                  if (at === pointer.current) return
                  pointer.current = at
                  setActive((current) => (current === null ? null : index))
                }}
                className={cn(
                  "flex cursor-pointer scroll-my-1 items-center gap-3 rounded-lg px-2.5 py-2 select-none",
                  index === active && "bg-accent text-accent-foreground"
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-medium">{model.name}</span>
                    {model.badge ? (
                      <span className="shrink-0 rounded-full bg-primary/10 px-1.5 text-[0.6875rem] leading-4 font-medium text-accent-foreground">
                        {model.badge}
                      </span>
                    ) : null}
                  </span>
                  {model.description ? (
                    <span id={`${optionId(index)}-description`} className="mt-0.5 block text-xs text-muted-foreground">
                      {model.description}
                    </span>
                  ) : null}
                </span>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden
                  className={cn("size-4 shrink-0 text-primary", index !== selectedIndex && "invisible")}
                >
                  <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
