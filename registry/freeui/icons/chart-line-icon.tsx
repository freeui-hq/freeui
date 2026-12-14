"use client"

/*
 * Shapes from Lucide (https://lucide.dev), ISC License.
 * Copyright (c) 2026 Lucide Icons and Contributors
 *
 * Permission to use, copy, modify, and/or distribute this software for any purpose with or without
 * fee is hereby granted, provided that the above copyright notice and this permission notice appear
 * in all copies.
 *
 * THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS
 * SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE
 * AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
 * WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT,
 * NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE
 * OF THIS SOFTWARE.
 */

import { motion, type Variants } from "motion/react"

import { AnimatedIcon, type AnimatedIconProps } from "@/registry/freeui/ui/animated-icon"

// The line draws itself across the chart from left to right.
const draw: Variants = {
  normal: { pathLength: 1.05, pathSpacing: 1, opacity: 1 },
  animate: {
    pathLength: [0, 1.05],
    // A wider gap while drawing, so the next dash cannot show as a dot at the far end.
    pathSpacing: 2,
    opacity: [0, 1],
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
      pathSpacing: { duration: 0 },
      opacity: { duration: 0.05 },
    },
  },
}

export function ChartLineIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="chart-line-icon" {...props}>
      <path d="M3 3v16a2 2 0 0 0 2 2h16" />
      <motion.path variants={draw} d="M7 13l3-3 4 4 5-5" />
    </AnimatedIcon>
  )
}
