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

// Each drop falls out of sight and a new one forms in its place, one after another.
const drop: Variants = {
  normal: { y: 0, opacity: 1 },
  animate: (delay: number) => ({
    y: [0, 3, -2, 0],
    opacity: [1, 0, 0, 1],
    transition: { duration: 0.6, delay, ease: "easeInOut", times: [0, 0.45, 0.5, 1] },
  }),
}

export function CloudRainIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="cloud-rain-icon" {...props}>
      <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
      <motion.path variants={drop} custom={0.16} d="M16 14v6" />
      <motion.path variants={drop} custom={0} d="M8 14v6" />
      <motion.path variants={drop} custom={0.08} d="M12 16v6" />
    </AnimatedIcon>
  )
}
