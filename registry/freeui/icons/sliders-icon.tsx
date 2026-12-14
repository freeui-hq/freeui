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

// The three knobs slide along their tracks in turn and back; the track either side follows.
const knob = (dx: number, delay: number): Variants => ({
  normal: { x: 0 },
  animate: {
    x: [0, dx, 0],
    transition: { duration: 0.7, delay, ease: "easeInOut" },
  },
})

// A track whose end follows the knob: from its rest shape to the moved one and back.
const track = (rest: string, moved: string, delay: number): Variants => ({
  normal: { d: rest },
  animate: {
    d: [rest, moved, rest],
    transition: { duration: 0.7, delay, ease: "easeInOut" },
  },
})

const topLeft = track("M10 5H3", "M7 5H3", 0)
const topKnob = knob(-3, 0)
const topRight = track("M21 5h-7", "M21 5h-10", 0)
const middleLeft = track("M8 12H3", "M11 12H3", 0.1)
const middleKnob = knob(3, 0.1)
const middleRight = track("M21 12h-9", "M21 12h-6", 0.1)
const bottomLeft = track("M12 19H3", "M9 19H3", 0.2)
const bottomKnob = knob(-3, 0.2)
const bottomRight = track("M21 19h-5", "M21 19h-8", 0.2)

export function SlidersIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="sliders-icon" {...props}>
      <motion.path variants={topLeft} d="M10 5H3" />
      <motion.path variants={bottomLeft} d="M12 19H3" />
      <motion.path variants={topKnob} d="M14 3v4" />
      <motion.path variants={bottomKnob} d="M16 17v4" />
      <motion.path variants={middleRight} d="M21 12h-9" />
      <motion.path variants={bottomRight} d="M21 19h-5" />
      <motion.path variants={topRight} d="M21 5h-7" />
      <motion.path variants={middleKnob} d="M8 10v4" />
      <motion.path variants={middleLeft} d="M8 12H3" />
    </AnimatedIcon>
  )
}
