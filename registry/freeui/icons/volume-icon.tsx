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

// The sound waves draw out from the speaker in turn, the near one first. The far wave's path is
// reversed from Lucide's so both draw top to bottom.
const near: Variants = {
  normal: { pathLength: 1.05, pathSpacing: 2, strokeOpacity: 1 },
  animate: {
    pathLength: [0, 1.05],
    pathSpacing: 2,
    strokeOpacity: [0, 1],
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1], strokeOpacity: { duration: 0.1 } },
  },
}

const far: Variants = {
  normal: { pathLength: 1.05, pathSpacing: 2, strokeOpacity: 1 },
  animate: {
    pathLength: [0, 0, 1.05],
    pathSpacing: 2,
    strokeOpacity: [0, 0, 1],
    transition: { duration: 0.65, times: [0, 0.3, 1], ease: [0.22, 1, 0.36, 1] },
  },
}

export function VolumeIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="volume-icon" {...props}>
      <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
      <motion.path variants={near} d="M16 9a5 5 0 0 1 0 6" />
      <motion.path variants={far} d="M19.364 5.636a9 9 0 0 1 0 12.728" />
    </AnimatedIcon>
  )
}
