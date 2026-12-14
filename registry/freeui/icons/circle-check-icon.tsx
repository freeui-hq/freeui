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

// The circle draws itself round, then the tick draws inside it.
// pathSpacing leaves a gap longer than the path, so no round cap shows as a dot at its far end.
const ring: Variants = {
  normal: { pathLength: 1.05, pathSpacing: 2, opacity: 1 },
  animate: {
    pathLength: [0, 1.05],
    pathSpacing: 2,
    opacity: [0, 1],
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1], opacity: { duration: 0.1 } },
  },
}

const tick: Variants = {
  normal: { pathLength: 1.05, pathSpacing: 2, opacity: 1 },
  animate: {
    pathLength: [0, 1.05],
    pathSpacing: 2,
    opacity: [0, 1],
    transition: {
      duration: 0.4,
      delay: 0.3,
      ease: [0.22, 1, 0.36, 1],
      opacity: { duration: 0.1, delay: 0.3 },
    },
  },
}

export function CircleCheckIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="circle-check-icon" {...props}>
      <motion.circle variants={ring} cx="12" cy="12" r="10" />
      <motion.path variants={tick} d="m16 9-5.5 5.5L8 12" />
    </AnimatedIcon>
  )
}
