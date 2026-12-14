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
 *
 * This icon is derived from Feather (https://feathericons.com), MIT License.
 * Copyright (c) 2013-present Cole Bemis
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
 * associated documentation files (the "Software"), to deal in the Software without restriction,
 * including without limitation the rights to use, copy, modify, merge, publish, distribute,
 * sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all copies or
 * substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
 * NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
 * DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT
 * OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

import { motion, type Variants } from "motion/react"

import { AnimatedIcon, type AnimatedIconProps } from "@/registry/freeui/ui/animated-icon"

// The inner ring is written first, then the stroke loops around it. A dash as long as the stroke
// slides into place; the dash is cleared at the end, so the icon at rest is drawn without one.
const write = (length: number, start: number, duration: number): Variants => {
  const total = start + duration
  const from = start / total
  return {
    // Back to rest, the dash goes at once, so the stroke is whole while it settles.
    normal: {
      strokeDasharray: "none",
      strokeDashoffset: 0,
      opacity: 1,
      transition: { strokeDasharray: { duration: 0 } },
    },
    animate: {
      strokeDasharray: `${length} ${length}`,
      strokeDashoffset: [length, length, 0],
      opacity: [0, 0, 1, 1],
      transition: {
        duration: total,
        times: [0, from, 1],
        ease: ["linear", [0.22, 1, 0.36, 1]],
        opacity: { duration: total, times: [0, from, from + 0.05 / total, 1], ease: "linear" },
      },
      transitionEnd: { strokeDasharray: "none" },
    },
  }
}

const ring = write(26, 0, 0.35)
const loop = write(70, 0.25, 0.55)

export function AtSignIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="at-sign-icon" {...props}>
      <motion.circle variants={ring} cx="12" cy="12" r="4" />
      <motion.path variants={loop} d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
    </AnimatedIcon>
  )
}
