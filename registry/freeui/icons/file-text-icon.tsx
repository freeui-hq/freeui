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

// The lines of text write themselves in, top to bottom, left to right.
function line(start: number): Variants {
  return {
    normal: { pathLength: 1.05, pathSpacing: 1, opacity: 1 },
    animate: {
      pathLength: [0, 0, 1.05],
      // A wider gap while drawing, so the next dash cannot show as a dot at the far end.
      pathSpacing: 2,
      opacity: [0, 0, 1],
      transition: {
        duration: 0.75,
        ease: [0.22, 1, 0.36, 1],
        times: [0, start, 1],
        pathSpacing: { duration: 0 },
        opacity: { duration: 0.75, times: [0, start, start + 0.05] },
      },
    },
  }
}

const first = line(0)
const second = line(0.2)
const third = line(0.4)

export function FileTextIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="file-text-icon" {...props}>
      <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
      <path d="M14 2v5a1 1 0 0 0 1 1h5" />
      <motion.path variants={first} d="M8 9h2" />
      <motion.path variants={second} d="M8 13h8" />
      <motion.path variants={third} d="M8 17h8" />
    </AnimatedIcon>
  )
}
