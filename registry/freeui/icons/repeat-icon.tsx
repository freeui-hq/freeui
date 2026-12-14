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

// Each half draws round its loop and its arrowhead follows, the two chasing each other.
const loop: Variants = {
  normal: { pathLength: 1.05, pathSpacing: 2, strokeOpacity: 1 },
  animate: {
    pathLength: [0, 1.05],
    pathSpacing: 2,
    strokeOpacity: [0, 1],
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1], strokeOpacity: { duration: 0.1 } },
  },
}

const head: Variants = {
  normal: { pathLength: 1.05, pathSpacing: 2, strokeOpacity: 1 },
  animate: {
    pathLength: [0, 0, 1.05],
    pathSpacing: 2,
    strokeOpacity: [0, 0, 1],
    transition: { duration: 0.7, times: [0, 0.45, 1], ease: [0.22, 1, 0.36, 1] },
  },
}

export function RepeatIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="repeat-icon" {...props}>
      <motion.path variants={head} d="m17 2 4 4-4 4" />
      <motion.path variants={loop} d="M3 11v-1a4 4 0 0 1 4-4h14" />
      <motion.path variants={head} d="m7 22-4-4 4-4" />
      <motion.path variants={loop} d="M21 13v1a4 4 0 0 1-4 4H3" />
    </AnimatedIcon>
  )
}
