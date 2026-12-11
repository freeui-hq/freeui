import * as React from "react"

import { cn } from "@/lib/utils"

type ClassNameProps = { className?: string; children?: React.ReactNode }

export interface ShineButtonProps extends React.ComponentProps<"button"> {
  /**
   * Radix-style composition: put the styles on the only child instead of rendering a <button>,
   * for example to style a Next.js <Link> or an <a>.
   */
  asChild?: boolean
  /**
   * Base UI-style composition: render this element instead of a <button>, e.g. render={<a href="/start" />}.
   * The shadcn CLI rewrites `asChild` to `render` in Base UI projects, so both are supported.
   */
  render?: React.ReactElement<ClassNameProps>
}

const shineButtonClasses = cn(
  "group/shine relative isolate inline-flex h-10 shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full px-5",
  "bg-primary text-sm font-medium whitespace-nowrap text-primary-foreground",
  "shadow-[inset_0_1px_0_0_rgb(255_255_255/0.2),0_1px_2px_0_rgb(0_0_0/0.12)]",
  "transition-[translate,scale,filter] duration-200 ease-out hover:brightness-110 active:scale-[0.98]",
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
  "disabled:pointer-events-none disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  // The shine: a skewed band of light parked just left of the button. Hover or
  // keyboard focus sends it across once; leaving snaps it back while out of view.
  "before:pointer-events-none before:absolute before:inset-y-0 before:left-0 before:w-1/2",
  "before:-translate-x-[150%] before:skew-x-[-20deg]",
  "before:bg-linear-to-r before:from-transparent before:via-white/40 before:to-transparent",
  "hover:before:translate-x-[250%] hover:before:transition-transform hover:before:duration-700 hover:before:ease-out",
  "focus-visible:before:translate-x-[250%] focus-visible:before:transition-transform focus-visible:before:duration-700",
  "motion-reduce:before:hidden"
)

/**
 * A primary call-to-action button with a band of light that sweeps across on hover.
 * Pure CSS: works in server components and costs no JavaScript.
 */
export function ShineButton({ asChild = false, render, className, children, type, ...props }: ShineButtonProps) {
  const classes = cn(shineButtonClasses, className)
  const shared = { ...(props as Record<string, unknown>), "data-slot": "shine-button" }

  if (render && React.isValidElement(render)) {
    return React.cloneElement(
      render,
      { ...shared, className: cn(classes, render.props.className) } as ClassNameProps,
      children ?? render.props.children
    )
  }

  if (asChild && React.isValidElement<ClassNameProps>(children)) {
    return React.cloneElement(children, {
      ...shared,
      className: cn(classes, children.props.className),
    } as ClassNameProps)
  }

  return (
    <button type={type ?? "button"} data-slot="shine-button" className={classes} {...props}>
      {children}
    </button>
  )
}
