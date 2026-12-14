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

// The triangle slides up to the bar, which gives a little as it is reached.
const slide: Variants = {
  normal: { x: 0 },
  animate: {
    x: [0, 2, 0],
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
}

const bump: Variants = {
  normal: { x: 0 },
  animate: {
    x: [0, 0, 0.75, 0],
    transition: { duration: 0.5, times: [0, 0.2, 0.45, 1], ease: "easeOut" },
  },
}

export function SkipForwardIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="skip-forward-icon" {...props}>
      <motion.path variants={bump} d="M21 4v16" />
      <motion.path
        variants={slide}
        d="M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"
      />
    </AnimatedIcon>
  )
}
