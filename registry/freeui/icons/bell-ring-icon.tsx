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

// The bell swings from its top while the ring marks shake outwards.
const swing: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: [0, -14, 12, -8, 5, -2, 0],
    transition: { duration: 0.8, ease: "easeInOut" },
  },
}

const clapper: Variants = {
  normal: { x: 0 },
  animate: {
    x: [0, -1.5, 1.5, -1, 0.5, 0],
    transition: { duration: 0.8, delay: 0.06, ease: "easeInOut" },
  },
}

const ring = (dx: number): Variants => ({
  normal: { x: 0, opacity: 1 },
  animate: {
    x: [0, dx, 0, dx, 0],
    opacity: [1, 0.4, 1, 0.4, 1],
    transition: { duration: 0.7, ease: "easeInOut" },
  },
})

const left = ring(-1.5)
const right = ring(1.5)

export function BellRingIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="bell-ring-icon" {...props}>
      <motion.g variants={swing} style={{ originX: "50%", originY: "2px" }}>
        <motion.path variants={clapper} d="M10.268 21a2 2 0 0 0 3.464 0" />
        <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
      </motion.g>
      <motion.path variants={right} d="M22 8c0-2.3-.8-4.3-2-6" />
      <motion.path variants={left} d="M4 2C2.8 3.7 2 5.7 2 8" />
    </AnimatedIcon>
  )
}
