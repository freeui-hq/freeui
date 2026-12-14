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

// The button presses down and the hand sweeps once around the dial. A full turn looks like rest,
// so going back is instant.
const press: Variants = {
  normal: { y: 0 },
  animate: {
    y: [0, 1.5, 0],
    transition: { duration: 0.3, ease: "easeInOut" },
  },
}

const sweep: Variants = {
  normal: { rotate: 0, transition: { duration: 0 } },
  animate: {
    rotate: [0, 360],
    transition: { duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] },
  },
}

export function TimerIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="timer-icon" {...props}>
      <motion.line variants={press} x1="10" x2="14" y1="2" y2="2" />
      {/* The hand turns about its inner end, the centre of the dial at (12, 14). */}
      <motion.line
        variants={sweep}
        style={{ originX: "0%", originY: "100%" }}
        x1="12"
        x2="15"
        y1="14"
        y2="11"
      />
      <circle cx="12" cy="14" r="8" />
    </AnimatedIcon>
  )
}
