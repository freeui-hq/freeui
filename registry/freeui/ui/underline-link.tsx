import * as React from "react"

import { cn } from "@/lib/utils"

type ClassNameProps = { className?: string; style?: React.CSSProperties; children?: React.ReactNode }

export interface UnderlineLinkProps extends React.ComponentProps<"a"> {
  /**
   * Radix-style composition: put the styles on the only child instead of rendering an <a>,
   * for example a Next.js <Link>.
   */
  asChild?: boolean
  /**
   * Base UI-style composition: render this element instead of an <a>, e.g. render={<Link href="/pricing" />}.
   * The shadcn CLI rewrites `asChild` to `render` in Base UI projects, so both are supported.
   */
  render?: React.ReactElement<ClassNameProps>
  /** Keep a faint underline at rest, so the link still reads as a link inside a paragraph. */
  rest?: boolean
  /** Thickness of the underline, as any CSS length. */
  thickness?: string
}

const underlineLinkClasses = cn(
  "rounded-[0.15em] bg-no-repeat pb-[0.08em] no-underline [box-decoration-break:slice]",
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
  // Two layers: the line that draws, and the faint one at rest under it. The drawn line waits at the
  // right edge with no width. Hover or focus moves it to the left edge at once and grows it to full
  // width; leaving moves it back to the right edge and shrinks it there, so it exits to the right.
  // Across a wrapped link the lines lie end to end, so it draws along one line, then the next.
  "bg-[image:linear-gradient(currentColor,currentColor),linear-gradient(var(--fui-underline-rest),var(--fui-underline-rest))]",
  "bg-position-[100%_100%,0_100%] bg-size-[0%_var(--fui-underline),100%_var(--fui-underline)]",
  "transition-[background-size] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
  "focus-visible:bg-position-[0_100%,0_100%] focus-visible:bg-size-[100%_var(--fui-underline),100%_var(--fui-underline)]",
  "hover:bg-position-[0_100%,0_100%] hover:bg-size-[100%_var(--fui-underline),100%_var(--fui-underline)]"
)

/**
 * A text link whose underline draws in from the left on hover or focus and leaves to the right.
 * Pure CSS, works across wrapped lines, and renders any link component through asChild or render.
 */
export function UnderlineLink({
  asChild = false,
  render,
  rest = true,
  thickness = "1px",
  className,
  style,
  children,
  ...props
}: UnderlineLinkProps) {
  const classes = cn(underlineLinkClasses, className)
  const vars = {
    "--fui-underline": thickness,
    "--fui-underline-rest": rest ? "color-mix(in oklab, currentColor 30%, transparent)" : "transparent",
  } as React.CSSProperties
  const shared = { ...(props as Record<string, unknown>), "data-slot": "underline-link" }

  if (render && React.isValidElement(render)) {
    return React.cloneElement(
      render,
      {
        ...shared,
        className: cn(classes, render.props.className),
        style: { ...vars, ...render.props.style, ...style },
      } as ClassNameProps,
      children ?? render.props.children
    )
  }

  if (asChild && React.isValidElement<ClassNameProps>(children)) {
    return React.cloneElement(children, {
      ...shared,
      className: cn(classes, children.props.className),
      style: { ...vars, ...children.props.style, ...style },
    } as ClassNameProps)
  }

  return (
    <a data-slot="underline-link" className={classes} style={{ ...vars, ...style }} {...props}>
      {children}
    </a>
  )
}
