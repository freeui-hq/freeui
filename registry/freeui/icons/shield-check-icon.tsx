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

// The shield lifts like it is raised to guard, and the tick draws again as it comes down.
const raise: Variants = {
  normal: { y: 0 },
  animate: {
    y: [0, -1.5, 0],
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
}

// pathSpacing leaves a gap longer than the path, so no round cap shows as a dot at its far end.
const tick: Variants = {
  normal: { pathLength: 1.05, pathSpacing: 2, opacity: 1 },
  animate: {
    pathLength: [0, 1.05],
    pathSpacing: 2,
    opacity: [0, 1],
    transition: {
      duration: 0.4,
      delay: 0.15,
      ease: [0.22, 1, 0.36, 1],
      opacity: { duration: 0.1, delay: 0.15 },
    },
  },
}

export function ShieldCheckIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="shield-check-icon" {...props}>
      <motion.g variants={raise}>
        <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
        <motion.path variants={tick} d="m9 12 2 2 4-4" />
      </motion.g>
    </AnimatedIcon>
  )
}
