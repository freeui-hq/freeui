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

// Each tile shrinks and springs back, going round the grid clockwise.
const tile = (delay: number): Variants => ({
  normal: { scale: 1 },
  animate: {
    scale: [1, 0.8, 1],
    transition: { duration: 0.4, delay, ease: "easeInOut" },
  },
})

const first = tile(0)
const second = tile(0.08)
const third = tile(0.16)
const fourth = tile(0.24)

export function LayoutGridIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="layout-grid-icon" {...props}>
      <motion.rect
        variants={first}
        style={{ originX: "50%", originY: "50%" }}
        width="7"
        height="7"
        x="3"
        y="3"
        rx="1"
      />
      <motion.rect
        variants={second}
        style={{ originX: "50%", originY: "50%" }}
        width="7"
        height="7"
        x="14"
        y="3"
        rx="1"
      />
      <motion.rect
        variants={third}
        style={{ originX: "50%", originY: "50%" }}
        width="7"
        height="7"
        x="14"
        y="14"
        rx="1"
      />
      <motion.rect
        variants={fourth}
        style={{ originX: "50%", originY: "50%" }}
        width="7"
        height="7"
        x="3"
        y="14"
        rx="1"
      />
    </AnimatedIcon>
  )
}
