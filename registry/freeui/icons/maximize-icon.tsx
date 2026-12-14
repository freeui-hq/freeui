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

// The two corners push outwards, away from each other, and settle.
const out = (dir: 1 | -1): Variants => ({
  normal: { x: 0, y: 0 },
  animate: {
    x: [0, 1.5 * dir, 0],
    y: [0, -1.5 * dir, 0],
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
})

const topRight = out(1)
const bottomLeft = out(-1)

export function MaximizeIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="maximize-icon" {...props}>
      <motion.g variants={topRight}>
        <path d="M15 3h6v6" />
        <path d="m21 3-7 7" />
      </motion.g>
      <motion.g variants={bottomLeft}>
        <path d="m3 21 7-7" />
        <path d="M9 21H3v-6" />
      </motion.g>
    </AnimatedIcon>
  )
}
