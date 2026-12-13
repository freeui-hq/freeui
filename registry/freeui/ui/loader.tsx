import * as React from "react"

import { cn } from "@/lib/utils"

export type LoaderVariant = "dots" | "bars" | "ring" | "pulse"

export interface LoaderProps extends React.ComponentProps<"span"> {
  /** The shape of the indicator. */
  variant?: LoaderVariant
  /** What is loading, for screen readers. */
  label?: string
}

// Every part is drawn in currentColor and measured in em, so text colour and font size style it.
// Reduced motion stops every moving part and fades the whole loader slowly in and out instead.
const css = `@keyframes fui-loader-hop{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-35%);opacity:1}}@keyframes fui-loader-bar{0%,70%,100%{transform:scaleY(.4);opacity:.5}35%{transform:scaleY(1);opacity:1}}@keyframes fui-loader-spin{to{transform:rotate(1turn)}}@keyframes fui-loader-pulse{0%,100%{transform:scale(.55);opacity:.9}50%{transform:scale(1);opacity:.35}}@keyframes fui-loader-fade{0%,100%{opacity:1}50%{opacity:.35}}[data-fui-loader=dots]>[aria-hidden]{animation:fui-loader-hop 1.2s ease-in-out infinite}[data-fui-loader=bars]>[aria-hidden]{animation:fui-loader-bar 1.1s ease-in-out infinite}[data-fui-loader=ring]>[aria-hidden]{animation:fui-loader-spin .9s linear infinite}[data-fui-loader=pulse]>[aria-hidden]{animation:fui-loader-pulse 1.6s ease-in-out infinite}@media (prefers-reduced-motion:reduce){[data-fui-loader]>[aria-hidden]{animation:none}[data-fui-loader]{animation:fui-loader-fade 2.4s ease-in-out infinite}}`

const parts: Record<LoaderVariant, { count: number; className: string; root: string }> = {
  dots: { count: 3, root: "gap-[0.1em]", className: "size-[0.26em] rounded-full bg-current" },
  bars: { count: 4, root: "gap-[0.12em]", className: "h-[0.9em] w-[0.14em] rounded-full bg-current" },
  ring: {
    count: 1,
    root: "",
    className: "size-[0.9em] rounded-full border-[0.12em] border-current/25 border-t-current",
  },
  pulse: { count: 1, root: "", className: "size-[0.9em] rounded-full bg-current" },
}

/**
 * A small loading indicator in four shapes, sized by the font size and drawn in the text colour.
 */
export function Loader({ variant = "dots", label = "Loading", className, ...props }: LoaderProps) {
  const part = parts[variant]
  return (
    <span
      data-slot="loader"
      data-fui-loader={variant}
      role="status"
      className={cn("inline-flex size-[1em] shrink-0 items-center justify-center align-middle", part.root, className)}
      {...props}
    >
      <style href="fui-loader" precedence="default">
        {css}
      </style>
      {Array.from({ length: part.count }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className={cn("shrink-0", part.className)}
          style={i ? { animationDelay: `${i * 0.15}s` } : undefined}
        />
      ))}
      <span className="sr-only">{label}</span>
    </span>
  )
}
