"use client"

import * as React from "react"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react"

import { cn } from "@/lib/utils"

type DockContextValue = {
  /** The x of a mouse or pen over the dock, in client px. Infinity when there is none. */
  pointerX: MotionValue<number>
  size: number
  magnification: number
  distance: number
}

const DockContext = React.createContext<DockContextValue | null>(null)

function useDock() {
  const context = React.useContext(DockContext)
  if (!context) throw new Error("DockItem must be used inside <Dock>.")
  return context
}

/** Softer than the interaction spring, so the tiles trail the cursor a little. */
const SPRING = { stiffness: 220, damping: 22, mass: 0.5 }

/** A smooth bump: `magnification` with the pointer on the tile's centre, `size` from `distance` away. */
function sizeAt(offset: number, { size, magnification, distance }: DockContextValue) {
  if (offset >= distance) return size
  return size + ((magnification - size) * (1 + Math.cos((Math.PI * offset) / distance))) / 2
}

export interface DockProps extends React.ComponentProps<"nav"> {
  /** Width and height of a tile at rest, in px. */
  size?: number
  /** Size of the tile under the pointer, in px. */
  magnification?: number
  /** How far from the pointer tiles still grow, in px. */
  distance?: number
}

/**
 * A row of icon tiles on a translucent panel. Tiles grow toward the mouse as it moves along the
 * dock, upward out of the panel, so nothing around the dock moves. Touch and reduced motion keep
 * the tiles still.
 */
export function Dock({
  size = 44,
  magnification = 64,
  distance = 140,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: DockProps) {
  const pointerX = useMotionValue(Infinity)
  const reduce = useReducedMotion()

  return (
    <DockContext.Provider value={{ pointerX, size, magnification, distance }}>
      <nav
        aria-label="Dock"
        data-slot="dock"
        onPointerMove={(event) => {
          onPointerMove?.(event)
          if (reduce || event.pointerType === "touch") return
          pointerX.set(event.clientX)
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event)
          pointerX.set(Infinity)
        }}
        className={cn(
          "w-fit rounded-2xl border bg-muted/60 px-2 pt-2 pb-3 shadow-lg shadow-black/5 backdrop-blur-md dark:bg-background/60",
          className
        )}
        {...props}
      >
        {/* A fixed height with bottom alignment, so growing tiles overflow upward. */}
        <ul className="flex items-end gap-2" style={{ height: size }}>
          {children}
        </ul>
      </nav>
    </DockContext.Provider>
  )
}

type DockItemOwnProps = {
  /** The tile's accessible name, shown above it on hover and keyboard focus. */
  label: string
  /** The current page or view: a dot under the tile, and aria-current. */
  active?: boolean
  /** The icon. It fills half the tile and grows with it. */
  children: React.ReactNode
}

export type DockItemProps = DockItemOwnProps &
  (
    | ({ href: string } & Omit<React.ComponentProps<"a">, keyof DockItemOwnProps | "href">)
    | ({ href?: undefined } & Omit<React.ComponentProps<"button">, keyof DockItemOwnProps>)
  )

/** One tile: a link when it has an href, otherwise a button. */
export function DockItem({ label, active = false, className, children, ...props }: DockItemProps) {
  const dock = useDock()
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLLIElement>(null)
  const [focusVisible, setFocusVisible] = React.useState(false)

  const target = useTransform(dock.pointerX, (x) => {
    if (focusVisible && !reduce) return dock.magnification
    const rect = Number.isFinite(x) ? ref.current?.getBoundingClientRect() : undefined
    if (!rect) return dock.size
    return sizeAt(Math.abs(x - (rect.left + rect.width / 2)), dock)
  })
  const width = useSpring(target, SPRING)

  const tile = cn(
    "group/dock-item relative flex size-full items-center justify-center rounded-[28%] bg-background text-foreground/80 shadow-sm ring-1 ring-foreground/10 transition-colors outline-none dark:bg-muted",
    "hover:text-foreground focus-visible:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
    className
  )
  const content = (
    <>
      <span aria-hidden className="flex size-1/2 items-center justify-center *:size-full">
        {children}
      </span>
      <span
        data-slot="dock-label"
        className={cn(
          "pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 translate-y-1 rounded-md bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background opacity-0 shadow-sm",
          "transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:translate-y-0 motion-reduce:transition-opacity",
          "group-hover/dock-item:translate-y-0 group-hover/dock-item:opacity-100 group-focus-visible/dock-item:translate-y-0 group-focus-visible/dock-item:opacity-100"
        )}
      >
        {label}
      </span>
    </>
  )

  return (
    <motion.li
      ref={ref}
      data-slot="dock-item"
      onFocus={(event) => setFocusVisible(event.target.matches(":focus-visible"))}
      onBlur={() => setFocusVisible(false)}
      className="relative shrink-0"
      style={{ width, height: width }}
    >
      {props.href !== undefined ? (
        <a aria-current={active ? "page" : undefined} className={tile} {...props}>
          {content}
        </a>
      ) : (
        <button
          type="button"
          aria-current={active ? "true" : undefined}
          className={tile}
          {...props}
        >
          {content}
        </button>
      )}
      {active ? (
        <span
          aria-hidden
          className="absolute -bottom-2 left-1/2 size-1 -translate-x-1/2 rounded-full bg-foreground"
        />
      ) : null}
    </motion.li>
  )
}
