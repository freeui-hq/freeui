"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface SpotlightCardProps extends React.ComponentProps<"div"> {
  /** Radius of the light in px. */
  radius?: number
  /** Any CSS colour. Defaults to the theme primary. */
  color?: string
}

const RING_MASK = "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)"

/**
 * A card whose border and surface light up around the cursor.
 * The pointer position is written to CSS variables, so moving the mouse never re-renders React.
 */
export function SpotlightCard({
  radius = 360,
  color = "var(--primary)",
  className,
  style,
  children,
  onPointerMove,
  ...props
}: SpotlightCardProps) {
  const ref = React.useRef<HTMLDivElement>(null)

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    onPointerMove?.(event)
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty("--fui-x", `${event.clientX - rect.left}px`)
    el.style.setProperty("--fui-y", `${event.clientY - rect.top}px`)
  }

  const light = `radial-gradient(var(--fui-radius) circle at var(--fui-x) var(--fui-y)`

  return (
    <div
      ref={ref}
      data-slot="spotlight-card"
      onPointerMove={handlePointerMove}
      className={cn(
        "group/spotlight relative isolate overflow-hidden rounded-2xl bg-card text-card-foreground",
        "shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_0_rgb(0_0_0/0.04)]",
        className
      )}
      style={
        {
          "--fui-x": "50%",
          "--fui-y": "50%",
          "--fui-radius": `${radius}px`,
          "--fui-color": color,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      {/* Surface wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100"
        style={{
          background: `${light}, color-mix(in oklch, var(--fui-color) 10%, transparent), transparent 70%)`,
        }}
      />
      {/* Border light: a 1px ring cut out of a radial gradient */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] p-px opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100"
        style={{
          background: `${light}, var(--fui-color), transparent 45%)`,
          // Prefixed first, standard last: browsers that alias the two keep the standard values.
          WebkitMask: RING_MASK,
          WebkitMaskComposite: "xor",
          mask: RING_MASK,
          maskComposite: "exclude",
        }}
      />
      {children}
    </div>
  )
}
