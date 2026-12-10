"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { HEIGHT, WIDTH } from "./water"

const EASE = [0.22, 1, 0.36, 1] as const
const SIN_60 = 0.866

/** Seeded numbers and plain arithmetic, so the server and every browser grow the same frost. */
let seed = 23
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647

const to = (x: number, y: number) => `${Math.round(x)} ${Math.round(y)}`

/**
 * A feather of ice from a point, in a direction, as an SVG path: a stem, and barbs at sixty degrees
 * to it. `reach` is how far a barb goes for the length of stem ahead of it.
 */
function feather(x: number, y: number, alongX: number, alongY: number, length: number, reach: number) {
  const size = Math.sqrt(alongX * alongX + alongY * alongY)
  const dx = alongX / size
  const dy = alongY / size
  let path = `M${to(x, y)}l${to(dx * length, dy * length)}`
  for (let at = 7; at < length; at += 7) {
    for (const side of [1, -1]) {
      const barb = Math.min(8 + at, (length - at) * reach) * (0.35 + random() * 0.75)
      if (barb < 4) continue
      const [startX, startY] = [x + dx * at, y + dy * at]
      const [barbX, barbY] = [(dx / 2 - side * dy * SIN_60) * barb, (dy / 2 + side * dx * SIN_60) * barb]
      path += `M${to(startX, startY)}l${to(barbX, barbY)}`
      // Long barbs have barbs of their own.
      if (barb < 30) continue
      for (const part of [0.3, 0.6]) {
        const hair = (barb * (1 - part)) / 2
        path += `M${to(startX + barbX * part, startY + barbY * part)}l${to(dx * hair, dy * hair)}`
      }
    }
  }
  return path
}

/** Long feathers, fanning out of a corner. */
let fan = ""
for (let i = 0; i < 7; i++) {
  const along = (i + 0.35 + random() * 0.3) / 7
  fan += feather(0, 0, along, 1 - along, 115 + random() * 115, 0.36)
}

/** Short ones, all along an edge. */
let rime = ""
for (let x = 0; x < WIDTH; x += 6 + random() * 8) {
  rime += feather(x, -2, random() - 0.5, 0.67, 8 + random() * random() * 44, 0.5)
}

/** Frost over a card. It creeps in from the edges, and melts all at once. */
export function Frost() {
  const id = React.useId()
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={{ "--clear": "145%" }}
      animate={{ "--clear": "0%" }}
      exit={{ opacity: 0 }}
      transition={reduce ? { duration: 0 } : { duration: 1.8, ease: EASE, opacity: { duration: 0.6 } }}
      className="absolute inset-0 rounded-[inherit] mask-[radial-gradient(farthest-side,transparent_var(--clear),black_calc(var(--clear)+35%))] shadow-[inset_0_0_14cqi_rgb(255_255_255/0.75),inset_0_0_3cqi_rgb(255_255_255/0.9)]"
    >
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className="absolute inset-0 size-full">
        <defs>
          <path id={`${id}-fan`} d={fan} />
          <path id={`${id}-rime`} d={rime} />
        </defs>
        <g fill="none" stroke="white" strokeWidth={1.2} strokeOpacity={0.8} strokeLinecap="round">
          <use href={`#${id}-fan`} transform="scale(0.6)" />
          <use href={`#${id}-fan`} transform={`translate(${WIDTH}) scale(-1.06 1.06)`} />
          <use href={`#${id}-fan`} transform={`translate(${WIDTH} ${HEIGHT}) scale(-0.8)`} />
          <use href={`#${id}-fan`} transform={`translate(0 ${HEIGHT}) scale(1 -1)`} />
          <use href={`#${id}-rime`} />
          <use href={`#${id}-rime`} transform={`translate(${WIDTH}) rotate(90)`} />
          <use href={`#${id}-rime`} transform={`translate(${WIDTH} ${HEIGHT}) rotate(180)`} />
          <use href={`#${id}-rime`} transform={`translate(0 ${HEIGHT}) rotate(-90)`} />
        </g>
      </svg>
    </motion.div>
  )
}
