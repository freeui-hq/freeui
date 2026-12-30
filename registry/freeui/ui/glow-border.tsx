"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface GlowBorderProps extends React.ComponentProps<"div"> {
  /** How far from the pointer the border lights up, in px. The pointer may be outside the card. */
  radius?: number
  /** The border's width in px. The highlight follows it. */
  borderWidth?: number
}

// The highlight is a radial gradient on a layer over the border, masked so only the border shows it.
const ringMask: React.CSSProperties = {
  WebkitMask: "linear-gradient(black 0 0) content-box, linear-gradient(black 0 0)",
  WebkitMaskComposite: "xor",
  mask: "linear-gradient(black 0 0) content-box exclude, linear-gradient(black 0 0)",
}

/**
 * A card whose border lights up in the primary colour where the mouse is near it, fading out as the mouse moves away.
 * Touch and keyboard users see a plain border.
 */
export function GlowBorder({
  radius = 160,
  borderWidth = 1,
  className,
  style,
  children,
  ref,
  ...props
}: GlowBorderProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!, [])

  // The pointer counts while it is anywhere near, so neighbouring cards light their nearest edges too.
  React.useEffect(() => {
    const element = rootRef.current
    if (!element) return
    let frame = 0
    let last: PointerEvent | null = null
    let lit = false

    function paint() {
      frame = 0
      if (!element || !last) return
      const rect = element.getBoundingClientRect()
      const x = last.clientX - rect.left
      const y = last.clientY - rect.top
      const dx = Math.max(rect.left - last.clientX, 0, last.clientX - rect.right)
      const dy = Math.max(rect.top - last.clientY, 0, last.clientY - rect.bottom)
      const near = Math.hypot(dx, dy) < radius
      // Far away, and already dark, there is nothing to restyle.
      if (!near && !lit) return
      lit = near
      element.style.setProperty("--glow-x", `${x}px`)
      element.style.setProperty("--glow-y", `${y}px`)
      if (near) element.setAttribute("data-glow", "")
      else element.removeAttribute("data-glow")
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse") return
      last = event
      if (!frame) frame = requestAnimationFrame(paint)
    }

    function scroll() {
      if (last && !frame) frame = requestAnimationFrame(paint)
    }

    function out(event: PointerEvent) {
      if (event.relatedTarget) return
      last = null
      element?.removeAttribute("data-glow")
    }

    document.addEventListener("pointermove", move, { passive: true })
    document.addEventListener("pointerout", out)
    window.addEventListener("scroll", scroll, { passive: true, capture: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", scroll, { capture: true })
      document.removeEventListener("pointermove", move)
      document.removeEventListener("pointerout", out)
    }
  }, [radius])

  return (
    <div
      ref={rootRef}
      data-slot="glow-border"
      className={cn(
        "group/glow bg-card text-card-foreground relative rounded-xl border-(length:--glow-width)",
        className
      )}
      style={{ "--glow-width": `${borderWidth}px`, ...style } as React.CSSProperties}
      {...props}
    >
      {children}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute -inset-(--glow-width) rounded-[inherit] p-(--glow-width) opacity-0",
          "transition-opacity duration-500 ease-out group-data-glow/glow:opacity-100 group-data-glow/glow:duration-200",
          "motion-reduce:transition-none"
        )}
        style={{
          ...ringMask,
          background: `radial-gradient(${radius}px circle at var(--glow-x, 50%) var(--glow-y, 50%), var(--primary), transparent 100%)`,
        }}
      />
    </div>
  )
}
