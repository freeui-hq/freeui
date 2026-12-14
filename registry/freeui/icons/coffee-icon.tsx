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

// The wisps of steam rise and fade one after another, then curl back in.
const steam: Variants = {
  normal: { y: 0, opacity: 1 },
  animate: (delay: number) => ({
    y: [0, -2, 1, 0],
    opacity: [1, 0, 0, 1],
    transition: { duration: 0.7, delay, ease: "easeInOut", times: [0, 0.45, 0.5, 1] },
  }),
}

export function CoffeeIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="coffee-icon" {...props}>
      <motion.path variants={steam} custom={0.1} d="M10 2v2" />
      <motion.path variants={steam} custom={0.2} d="M14 2v2" />
      <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" />
      <motion.path variants={steam} custom={0} d="M6 2v2" />
    </AnimatedIcon>
  )
}
