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

// The big star twinkles, then the small cross and the dot twinkle in turn.
const twinkle = (delay: number, low: number): Variants => ({
  normal: { scale: 1 },
  animate: {
    scale: [1, low, 1.08, 1],
    transition: { duration: 0.55, delay, ease: "easeInOut" },
  },
})

const star = twinkle(0, 0.8)
const cross = twinkle(0.12, 0.4)
const dot = twinkle(0.24, 0.4)

export function SparklesIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="sparkles-icon" {...props}>
      <motion.path
        variants={star}
        style={{ originX: "50%", originY: "50%" }}
        d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"
      />
      <motion.g variants={cross} style={{ originX: "50%", originY: "50%" }}>
        <path d="M20 2v4" />
        <path d="M22 4h-4" />
      </motion.g>
      <motion.circle
        variants={dot}
        style={{ originX: "50%", originY: "50%" }}
        cx="4"
        cy="20"
        r="2"
      />
    </AnimatedIcon>
  )
}
