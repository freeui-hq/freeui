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

// The left node pulses, the links draw out from it, and the two far nodes pulse as they arrive.
const source: Variants = {
  normal: { scale: 1 },
  animate: {
    scale: [1, 1.2, 1],
    transition: { duration: 0.4, ease: "easeInOut" },
  },
}

const link: Variants = {
  normal: { pathLength: 1.05, pathSpacing: 2 },
  animate: {
    pathLength: [1.05, 0, 1.05],
    pathSpacing: 2,
    transition: { duration: 0.6, times: [0, 0.2, 1], ease: [0.22, 1, 0.36, 1] },
  },
}

const target: Variants = {
  normal: { scale: 1 },
  animate: {
    scale: [1, 1, 1.2, 1],
    transition: { duration: 0.8, times: [0, 0.45, 0.7, 1], ease: "easeInOut" },
  },
}

export function ShareIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="share-icon" {...props}>
      <motion.circle
        variants={target}
        style={{ originX: "50%", originY: "50%" }}
        cx="18"
        cy="5"
        r="3"
      />
      <motion.circle
        variants={source}
        style={{ originX: "50%", originY: "50%" }}
        cx="6"
        cy="12"
        r="3"
      />
      <motion.circle
        variants={target}
        style={{ originX: "50%", originY: "50%" }}
        cx="18"
        cy="19"
        r="3"
      />
      <motion.line variants={link} x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
      <motion.line variants={link} x1="8.59" x2="15.41" y1="10.49" y2="6.51" />
    </AnimatedIcon>
  )
}
