"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion, useSpring, type MotionStyle } from "motion/react"
import { Snowflake } from "lucide-react"

import { TiltCard } from "@/components/ui/tilt-card"
import type { Card } from "@/lib/finance/types"
import { useStore } from "@/lib/store"
import { cn } from "@/lib/utils"

import { Frost } from "./frost"
import { Water } from "./water"

type Colors = Record<"--deep" | "--shore" | "--line" | "--shade" | "--sun" | "--sun-low" | "--chip" | "--ink", string>

// A card takes its hues from the theme's sea and its sun, so a new theme brings new cards. How light
// each colour is stays put: a card is the same card in the dark. A grey sea has grey cards.
const WARM = {
  "--sun": "oklch(from var(--warm) 0.81 0.145 calc(h + 14))",
  "--sun-low": "oklch(from var(--warm) 0.7 0.17 calc(h - 2))",
  "--chip": "oklch(from var(--warm) 0.8 0.055 calc(h + 32))",
}
const SEA: Record<Card["kind"], Colors> = {
  credit: {
    ...WARM,
    "--deep": "oklch(from var(--sea) 0.225 min(0.062, c * 3) calc(h + 9))",
    "--shore": "oklch(from var(--sea) 0.48 min(0.1, c * 3) calc(h - 13))",
    "--line": "oklch(from var(--sea) 0.82 min(0.1, c * 3) calc(h - 32))",
    "--shade": "oklch(from var(--sea) 0.13 min(0.05, c * 3) calc(h + 13))",
    "--ink": "var(--sea-foreground)",
  },
  debit: {
    ...WARM,
    "--deep": "oklch(from var(--sea) 0.4 min(0.094, c * 3) h)",
    "--shore": "oklch(from var(--sea) 0.65 min(0.105, c * 3) calc(h - 25))",
    "--line": "oklch(from var(--sea) 0.95 min(0.05, c * 3) calc(h - 32))",
    "--shade": "oklch(from var(--sea) 0.22 min(0.07, c * 3) calc(h + 8))",
    "--ink": "var(--sea-foreground)",
  },
}
const ICE: Colors = {
  "--sun": "oklch(from var(--warm) 0.94 0.055 calc(h + 28))",
  "--sun-low": "oklch(from var(--warm) 0.88 0.075 calc(h + 14))",
  "--chip": "oklch(from var(--warm) 0.87 0.016 calc(h + 32))",
  "--deep": "oklch(from var(--sea) 0.8 min(0.042, c * 3) h)",
  "--shore": "oklch(from var(--sea) 0.965 min(0.012, c * 3) calc(h - 22))",
  "--line": "white",
  "--shade": "oklch(from var(--sea) 0.6 min(0.055, c * 3) h)",
  "--ink": "oklch(from var(--sea) 0.3 min(0.06, c * 3) h)",
}

/** Nothing but the contours, in the colours of the page. */
const BLANK: Colors = {
  "--sun": "color-mix(in oklab, var(--warm) 70%, var(--card))",
  "--sun-low": "color-mix(in oklab, var(--warm) 70%, var(--card))",
  "--chip": "transparent",
  "--deep": "var(--card)",
  "--shore": "color-mix(in oklab, var(--chart-1) 22%, var(--card))",
  "--line": "var(--chart-1)",
  "--shade": "transparent",
  "--ink": "var(--foreground)",
}

/** A card there is none of yet. */
export function BlankCard({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      style={{ ...BLANK, "--lean-x": 0, "--lean-y": 0 } as React.CSSProperties}
      className={cn("relative aspect-[856/540] overflow-hidden rounded-[4%/6.35%] border border-dashed border-ring/60", className)}
    >
      <Water kind="debit" />
    </div>
  )
}

/** The spring that Tilt Card leans with. */
const SPRING = { stiffness: 220, damping: 22, mass: 0.6 }

/** A payment card, drawn. It leans toward the pointer, and when it is frozen its water is ice. */
export function PaymentCard({ card, className }: { card: Card; className?: string }) {
  const { name } = useStore("profile")
  const reduce = useReducedMotion()
  const leanX = useSpring(0, SPRING)
  const leanY = useSpring(0, SPRING)
  return (
    <motion.div
      style={{ ...(card.frozen ? ICE : SEA[card.kind]), "--lean-x": leanX, "--lean-y": leanY } as MotionStyle}
      onPointerMove={(event) => {
        if (reduce || event.pointerType !== "mouse") return
        const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
        leanX.set(((event.clientX - left) / width) * 2 - 1)
        leanY.set(((event.clientY - top) / height) * 2 - 1)
      }}
      onPointerLeave={() => {
        leanX.set(0)
        leanY.set(0)
      }}
    >
      <TiltCard
        aria-hidden
        maxTilt={7}
        className={cn(
          "@container aspect-[856/540] overflow-hidden rounded-[4%/6.35%] border-0 bg-(--deep) text-(--ink) transition-colors duration-900 motion-reduce:transition-none",
          "shadow-[0_1px_2px_oklch(from_var(--sea)_0.2_c_h/0.2),0_10px_20px_-8px_oklch(from_var(--sea)_0.2_c_h/0.35),0_28px_48px_-20px_oklch(from_var(--sea)_0.2_c_h/0.45)]",
          className
        )}
      >
        <Water kind={card.kind} />
        <AnimatePresence initial={false}>{card.frozen ? <Frost /> : null}</AnimatePresence>
        {/* The light on its edges. */}
        <div className="absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_rgb(255_255_255/0.28),inset_0_0_0_1px_rgb(255_255_255/0.1),inset_0_-1px_0_rgb(0_0_0/0.25)]" />

        {/* Everything on it is sized by its width, so it is the same card at any size. */}
        <div className="absolute inset-0 flex flex-col justify-between p-[6.6cqi] text-[max(3.2cqi,0.6875rem)] leading-tight">
          <div className="flex items-center justify-between gap-[4cqi]">
            <p className="truncate text-[4.8cqi] font-semibold tracking-tight">{card.name}</p>
            {card.frozen ? (
              <p className="flex shrink-0 items-center gap-[1.1cqi] font-medium">
                <Snowflake className="size-[3.8cqi]" /> Frozen
              </p>
            ) : null}
          </div>
          <div className="flex items-center gap-[3cqi]">
            <Chip />
            <Waves className={cn("transition-opacity", !card.contactless && "opacity-0")} />
          </div>
          <div>
            <p className="mb-[2cqi] text-[3.9cqi] tracking-wider">•••• {card.last4 ?? "••••"}</p>
            <p className="flex justify-between gap-[4cqi]">
              <span className="truncate">{card.holder ?? name}</span>
              <span>{card.expires}</span>
            </p>
          </div>
        </div>
      </TiltCard>
    </motion.div>
  )
}

function Chip() {
  const id = React.useId()
  return (
    <svg
      viewBox="0 0 112 88"
      className="w-[13.2cqi] [&_*]:transition-[stop-color,stroke] [&_*]:duration-900 motion-reduce:[&_*]:transition-none"
    >
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="color-mix(in oklab, var(--chip) 40%, white)" />
        <stop offset="50%" stopColor="var(--chip)" />
        <stop offset="100%" stopColor="color-mix(in oklab, var(--chip) 60%, white)" />
      </linearGradient>
      <rect width="112" height="88" rx="15" fill={`url(#${id})`} />
      <path
        d="M0 30h30q8 0 8 8v12q0 8-8 8H0M112 30H82q-8 0-8 8v12q0 8 8 8h30M38 34V14q0-8 8-8h20q8 0 8 8v20M38 54v20q0 8 8 8h20q8 0 8-8V54M46 0v6M66 0v6M46 88v-6M66 88v-6"
        fill="none"
        stroke="color-mix(in oklab, var(--chip) 55%, black)"
        strokeWidth={1.6}
      />
    </svg>
  )
}

/** The mark of a card that pays with a tap. */
function Waves({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 52" fill="none" className={cn("w-[4.4cqi]", className)}>
      <path d="M6 19q5 7 0 14M16 13q10 13 0 26M26 7q15 19 0 38" stroke="currentColor" strokeWidth={4} strokeLinecap="round" />
    </svg>
  )
}
