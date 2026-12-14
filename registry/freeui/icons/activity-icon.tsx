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

// The pulse line draws from left to right, like a heart monitor trace. Lucide's path runs right to
// left, so the visible stretch grows from the path's end: pathOffset slides back as pathLength grows.
// pathSpacing leaves a gap longer than the path, so no round cap shows as a dot at its far end.
const trace: Variants = {
  normal: { pathLength: 1.05, pathOffset: 0, pathSpacing: 2, opacity: 1 },
  animate: {
    pathLength: [0, 1.05],
    pathOffset: [1, 0],
    pathSpacing: 2,
    opacity: [0, 1],
    transition: { duration: 0.9, ease: "easeInOut", opacity: { duration: 0.1 } },
  },
}

export function ActivityIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="activity-icon" trigger="loop" {...props}>
      <motion.path
        variants={trace}
        d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"
      />
    </AnimatedIcon>
  )
}
