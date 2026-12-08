"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

const EASE = [0.22, 1, 0.36, 1] as const

type AccordionContextValue = {
  isOpen: (value: string) => boolean
  toggle: (value: string) => void
  variant: "lines" | "cards"
}

type ItemContextValue = {
  value: string
  open: boolean
  disabled: boolean
  triggerId: string
  contentId: string
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null)
const ItemContext = React.createContext<ItemContextValue | null>(null)

function useAccordion() {
  const context = React.useContext(AccordionContext)
  if (!context) throw new Error("AnimatedAccordion parts must be used inside <AnimatedAccordion>.")
  return context
}

function useItem() {
  const context = React.useContext(ItemContext)
  if (!context) throw new Error("Trigger and content must be used inside <AnimatedAccordionItem>.")
  return context
}

export interface AnimatedAccordionProps
  extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  /** "single" keeps at most one item open. "multiple" lets any number stay open. */
  type?: "single" | "multiple"
  /** Controlled list of open item values. */
  value?: string[]
  /** Items open on first render when uncontrolled. */
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** "lines" divides rows with hairlines; "cards" gives each item its own card. */
  variant?: "lines" | "cards"
}

/**
 * A list of questions or sections that expand in place. Heights glide open, the plus turns
 * into a minus, and arrow keys move between headings. Closed content stays in the HTML
 * for search engines but is inert, so it is skipped by screen readers and the Tab key.
 */
export function AnimatedAccordion({
  type = "single",
  value,
  defaultValue = [],
  onValueChange,
  variant = "lines",
  className,
  onKeyDown,
  children,
  ...props
}: AnimatedAccordionProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const open = value ?? internal

  const context = React.useMemo<AccordionContextValue>(
    () => ({
      variant,
      isOpen: (item) => open.includes(item),
      toggle: (item) => {
        const wasOpen = open.includes(item)
        const next =
          type === "single"
            ? wasOpen
              ? []
              : [item]
            : wasOpen
              ? open.filter((entry) => entry !== item)
              : [...open, item]
        if (value === undefined) setInternal(next)
        onValueChange?.(next)
      },
    }),
    [open, type, value, variant, onValueChange]
  )

  // Arrow keys, Home and End move focus between headings, as in the WAI-ARIA accordion pattern.
  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    const target = event.target as HTMLElement
    if (target.dataset.slot !== "animated-accordion-trigger") return
    const triggers = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[data-slot="animated-accordion-trigger"]')
    ).filter((trigger) => !trigger.disabled)
    const index = triggers.indexOf(target as HTMLButtonElement)
    const moves: Record<string, number> = {
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      Home: 0,
      End: triggers.length - 1,
    }
    const move = moves[event.key]
    if (move === undefined || triggers.length === 0) return
    event.preventDefault()
    triggers[(move + triggers.length) % triggers.length]?.focus()
  }

  return (
    <AccordionContext.Provider value={context}>
      <div
        data-slot="animated-accordion"
        className={cn(variant === "cards" && "flex flex-col gap-3", className)}
        onKeyDown={handleKeyDown}
        {...props}
      >
        {children}
      </div>
    </AccordionContext.Provider>
  )
}

export interface AnimatedAccordionItemProps extends React.ComponentProps<"div"> {
  /** Unique within the accordion. */
  value: string
  disabled?: boolean
}

export function AnimatedAccordionItem({
  value,
  disabled = false,
  className,
  children,
  ...props
}: AnimatedAccordionItemProps) {
  const { isOpen, variant } = useAccordion()
  const open = isOpen(value)
  const id = React.useId()

  return (
    <ItemContext.Provider
      value={{ value, open, disabled, triggerId: `${id}trigger`, contentId: `${id}content` }}
    >
      <div
        data-slot="animated-accordion-item"
        data-state={open ? "open" : "closed"}
        className={cn(
          variant === "lines"
            ? "border-b"
            : "rounded-2xl border bg-card px-5 transition-shadow duration-300 data-[state=open]:shadow-sm",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </ItemContext.Provider>
  )
}

export interface AnimatedAccordionTriggerProps extends React.ComponentProps<"button"> {
  /** Heading level wrapping the button. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

export function AnimatedAccordionTrigger({
  headingLevel = 3,
  className,
  children,
  onClick,
  ...props
}: AnimatedAccordionTriggerProps) {
  const { toggle } = useAccordion()
  const item = useItem()
  const Heading = `h${headingLevel}` as "h3"

  return (
    <Heading className="flex">
      <button
        type="button"
        id={item.triggerId}
        aria-expanded={item.open}
        aria-controls={item.contentId}
        disabled={item.disabled}
        data-slot="animated-accordion-trigger"
        data-state={item.open ? "open" : "closed"}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) toggle(item.value)
        }}
        className={cn(
          "group/trigger flex flex-1 items-center justify-between gap-6 rounded-md py-5 text-left text-base font-medium outline-none",
          "focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
          className
        )}
        {...props}
      >
        {children}
        <span
          aria-hidden
          className={cn(
            "relative grid size-6 shrink-0 place-items-center rounded-full border text-muted-foreground transition-colors duration-300",
            "group-hover/trigger:text-foreground",
            item.open && "border-primary bg-primary text-primary-foreground group-hover/trigger:text-primary-foreground"
          )}
        >
          <span className="absolute h-[1.5px] w-2.5 rounded-full bg-current" />
          <span
            className={cn(
              "absolute h-2.5 w-[1.5px] rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              item.open && "rotate-90"
            )}
          />
        </span>
      </button>
    </Heading>
  )
}

export function AnimatedAccordionContent({ className, children, ...props }: React.ComponentProps<"div">) {
  const item = useItem()
  const reduce = useReducedMotion()

  return (
    <motion.div
      id={item.contentId}
      role="region"
      aria-labelledby={item.triggerId}
      data-slot="animated-accordion-content"
      data-state={item.open ? "open" : "closed"}
      inert={!item.open}
      initial={false}
      animate={item.open ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
      transition={
        reduce
          ? { duration: 0 }
          : {
              height: { duration: 0.45, ease: EASE },
              opacity: { duration: 0.3, ease: EASE, delay: item.open ? 0.06 : 0 },
            }
      }
      className="overflow-hidden"
    >
      <div className={cn("pr-10 pb-5 leading-relaxed text-muted-foreground", className)} {...props}>
        {children}
      </div>
    </motion.div>
  )
}
