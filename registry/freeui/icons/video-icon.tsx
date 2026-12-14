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

// The lens flares open from the body and settles, like a camera starting to record.
const flare: Variants = {
  normal: { scaleY: 1, x: 0 },
  animate: {
    scaleY: [1, 1.25, 1],
    x: [0, 0.5, 0],
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
}

export function VideoIcon(props: AnimatedIconProps) {
  return (
    <AnimatedIcon data-slot="video-icon" {...props}>
      <motion.path
        variants={flare}
        style={{ originX: "0%", originY: "50%" }}
        d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"
      />
      <rect x="2" y="6" width="14" height="12" rx="2" />
    </AnimatedIcon>
  )
}
