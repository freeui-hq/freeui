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

// The eye squints while the slash draws across it.
const squint: Variants = {
  normal: { scaleY: 1 },
  animate: {
    scaleY: [1, 0.75, 1],
    transition: { duration: 0.5, ease: "easeInOut" },
  },
}

// A dash a little longer than the slash slides into place, and is cleared at the end.
const slash: Variants = {
  normal: {
    strokeDasharray: "none",
    strokeDashoffset: 0,
    opacity: 1,
    transition: { strokeDasharray: { duration: 0 } },
  },
  animate: {
    strokeDasharray: "29 29",
    strokeDashoffset: [29, 0],
    opacity: [0, 1],
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1], opacity: { duration: 0.05 } },
    transitionEnd: { strokeDasharray: "none" },
  },
}

export function EyeOffIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="eye-off-icon" {...props}>
      <motion.g variants={squint} style={{ originX: "50%", originY: "12px" }}>
        <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49" />
        <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
        <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
      </motion.g>
      <motion.path variants={slash} d="m2 2 20 20" />
    </AnimatedIcon>
  )
}
