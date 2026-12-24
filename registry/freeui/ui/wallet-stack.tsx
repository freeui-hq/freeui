"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export interface WalletCard {
  id: string
  /** What the card is called, for screen readers, such as "Kite Business, ending 4242". */
  label: string
  /** The face of the card. Keep what tells it apart in the top sixth: that is what shows in the wallet. */
  content: React.ReactNode
}

export interface WalletStackProps extends Omit<React.ComponentProps<"div">, "children" | "defaultValue" | "onChange"> {
  cards: WalletCard[]
  /** The id of the card that starts pulled out. null leaves them all in the wallet. */
  defaultValue?: string | null
  /** Controlled choice. */
  value?: string | null
  /** Called with the id of the card that was chosen. */
  onValueChange?: (id: string) => void
  /** The name of the group, for screen readers. */
  "aria-label"?: string
  /** Set it to send the choice with a form. */
  name?: string
  /** What is printed on the front of the wallet. */
  pocket?: React.ReactNode
  /** Classes for each card's frame, such as a background. */
  cardClassName?: string
}

const SPRING = { type: "spring", stiffness: 320, damping: 30 } as const
/** Width over height of a bank card. */
const RATIO = 1.586
/** In card heights: the room each card adds to the wallet, the front of the wallet, the gap under the chosen card. */
const PEEK = 0.28
const POCKET = 0.25
const GAP = 0.08
/** How much of the last card is above the foot of the wallet, and the widest the others may spread. */
const LAST = 0.68
const SPREAD = 0.36

/**
 * Cards in a wallet, one behind the other. Choose one and it slides out to the top while the others
 * drop into the pocket. They are radio buttons underneath, so arrow keys and forms work as usual.
 */
export function WalletStack({
  cards,
  defaultValue = null,
  value: valueProp,
  onValueChange,
  name,
  pocket,
  cardClassName,
  className,
  "aria-label": ariaLabel = "Cards",
  ...props
}: WalletStackProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const value = valueProp !== undefined ? valueProp : internal
  const chosen = cards.findIndex((card) => card.id === value)
  const reduce = useReducedMotion()
  const groupName = React.useId()

  const count = cards.length
  // Everything is measured in card heights, so the wallet keeps its shape at any width. It is tall
  // enough for the chosen card with a strip of every other one under it.
  const height = 1 + GAP + Math.max(count - 1, 1) * PEEK
  const strip = (height - POCKET - 1 - GAP) / Math.max(count - 1, 1)
  const fan = Math.min(SPREAD, (height - LAST) / Math.max(count - 1, 1))

  function place(index: number) {
    if (chosen < 0) return height - LAST - (count - 1 - index) * fan
    if (index === chosen) return 0
    const order = index < chosen ? index : index - 1
    return 1 + GAP + order * strip
  }

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      data-slot="wallet-stack"
      className={cn("relative w-full max-w-80", className)}
      {...props}
    >
      <div className="relative overflow-clip rounded-2xl p-1">
        <div className="relative" style={{ aspectRatio: RATIO / height }}>
          {cards.map((card, index) => {
            const isChosen = index === chosen
            // The chosen card has a hover state too, or Motion would miss the pointer leaving it, and the card
            // would go back into the wallet still lifted. It is empty: with a y in it, even the same one, the
            // card would start its slide again when the pointer leaves, and stop on the way.
            const hovered = isChosen ? {} : { y: `${(place(index) - 0.05) * 100}%` }
            return (
              <motion.label
                key={card.id}
                data-state={isChosen ? "chosen" : "stacked"}
                initial={false}
                animate={{ y: `${place(index) * 100}%` }}
                whileHover={reduce ? undefined : hovered}
                transition={reduce ? { duration: 0 } : SPRING}
                style={{ aspectRatio: RATIO }}
                className={cn(
                  "bg-card text-card-foreground absolute inset-x-0 top-0 block cursor-pointer overflow-hidden rounded-2xl border shadow-[0_-2px_10px_rgb(0_0_0/0.08)] select-none",
                  "has-focus-visible:ring-ring/60 has-focus-visible:ring-[3px] has-focus-visible:ring-inset",
                  cardClassName
                )}
              >
                <input
                  type="radio"
                  name={name ?? groupName}
                  value={card.id}
                  checked={isChosen}
                  aria-label={card.label}
                  onChange={() => {
                    if (valueProp === undefined) setInternal(card.id)
                    onValueChange?.(card.id)
                  }}
                  className="peer absolute size-px opacity-0"
                />
                {card.content}
                {/* Drawn over the face, which would cover a ring on the frame. */}
                <span
                  aria-hidden
                  className="peer-focus-visible:ring-ring pointer-events-none absolute inset-0 rounded-[inherit] peer-focus-visible:ring-[3px] peer-focus-visible:ring-inset"
                />
              </motion.label>
            )
          })}
          <div
            aria-hidden
            data-slot="wallet-stack-pocket"
            className="bg-muted pointer-events-none absolute -inset-x-1 -bottom-1 flex items-center justify-center border-t shadow-[0_-6px_14px_rgb(0_0_0/0.1)]"
            style={{ height: `${(POCKET / height) * 100}%` }}
          >
            <span className="border-muted-foreground/30 absolute inset-x-2 top-1.5 border-t border-dashed" />
            {pocket}
          </div>
        </div>
      </div>
    </div>
  )
}
