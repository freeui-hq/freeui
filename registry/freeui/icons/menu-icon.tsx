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

// The lines shrink towards the left and stretch back, one after another.
const line = (delay: number): Variants => ({
  normal: { scaleX: 1 },
  animate: {
    scaleX: [1, 0.55, 1],
    transition: { duration: 0.45, delay, ease: "easeInOut" },
  },
})

const top = line(0)
const middle = line(0.08)
const bottom = line(0.16)

export function MenuIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="menu-icon" {...props}>
      <motion.path variants={top} style={{ originX: "0%" }} d="M4 5h16" />
      <motion.path variants={middle} style={{ originX: "0%" }} d="M4 12h16" />
      <motion.path variants={bottom} style={{ originX: "0%" }} d="M4 19h16" />
    </AnimatedIcon>
  )
}
