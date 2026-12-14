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

// The flap folds up, open, and back down. The point of the flap moves, not a scale, so the stroke
// keeps its weight.
const CLOSED = "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"
const OPEN = "m22 7-8.991-6a2 2 0 0 1-2.009 0L2 7"

const flap: Variants = {
  normal: { d: CLOSED },
  animate: {
    d: [CLOSED, OPEN, CLOSED],
    transition: { duration: 0.7, ease: "easeInOut" },
  },
}

export function MailIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="mail-icon" {...props}>
      <motion.path variants={flap} d={CLOSED} />
      <rect x="2" y="4" width="20" height="16" rx="2" />
    </AnimatedIcon>
  )
}
