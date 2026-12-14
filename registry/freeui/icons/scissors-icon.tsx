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

// The blades close twice about the pivot at the centre, a quick snip-snip.
const snip = (direction: 1 | -1): Variants => ({
  normal: { rotate: 0 },
  animate: {
    rotate: [0, 10 * direction, 0, 10 * direction, 0],
    transition: { duration: 0.6, ease: "easeInOut" },
  },
})

const upper = snip(-1)
const lower = snip(1)

export function ScissorsIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="scissors-icon" {...props}>
      {/* Each half turns about the pivot at (12, 12): 9px, 9px into the upper half's box, 9px, 8px into the lower's. */}
      <motion.g variants={upper} style={{ originX: "9px", originY: "9px" }}>
        <circle cx="6" cy="6" r="3" />
        <path d="M8.12 8.12 12 12" />
        <path d="M14.8 14.8 20 20" />
      </motion.g>
      <motion.g variants={lower} style={{ originX: "9px", originY: "8px" }}>
        <path d="M20 4 8.12 15.88" />
        <circle cx="6" cy="18" r="3" />
      </motion.g>
    </AnimatedIcon>
  )
}
