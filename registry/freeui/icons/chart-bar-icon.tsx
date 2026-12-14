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

// The bars dip and rise again from the axis, one after another, left to right.
function bar(delay: number): Variants {
  return {
    normal: { scaleY: 1 },
    animate: {
      scaleY: [1, 0.25, 1],
      transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
    },
  }
}

const left = bar(0)
const middle = bar(0.1)
const right = bar(0.2)

export function ChartBarIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="chart-bar-icon" {...props}>
      <path d="M3 3v16a2 2 0 0 0 2 2h16" />
      <motion.path variants={right} style={{ originY: "100%" }} d="M18 17V9" />
      <motion.path variants={middle} style={{ originY: "100%" }} d="M13 17V5" />
      <motion.path variants={left} style={{ originY: "100%" }} d="M8 17v-3" />
    </AnimatedIcon>
  )
}
