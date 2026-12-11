"use client"

import * as React from "react"
import { Snowflake } from "lucide-react"

import { MARK } from "@/components/app/logo"
import { TiltCard } from "@/components/ui/tilt-card"
import type { Card } from "@/lib/finance/types"
import { useStore } from "@/lib/store"
import { cn } from "@/lib/utils"

/** The theme's own colour, and the darkest it comes in. A card is the same card in the dark. */
const FACES: Record<Card["kind"], string> = {
  credit: "bg-[oklch(from_var(--primary)_0.24_min(c,0.045)_h)] text-white",
  debit: "bg-primary text-primary-foreground",
}

/** A payment card, drawn. It leans toward the pointer, and when it is frozen the colour is gone from it. */
export function PaymentCard({ card, className }: { card: Card; className?: string }) {
  const { name } = useStore("profile")
  return (
    <TiltCard
      aria-hidden
      maxTilt={7}
      className={cn(
        "@container aspect-[856/540] overflow-hidden rounded-[4.4%/6.975%] border-0 transition-colors duration-500 motion-reduce:transition-none",
        card.frozen ? "bg-muted text-muted-foreground inset-ring inset-ring-border" : cn("shadow-lg", FACES[card.kind]),
        className
      )}
    >
      {/* Everything on it is sized by its width, so it is the same card at any size. */}
      <div className="absolute inset-0 flex flex-col justify-between p-[6.6cqi] text-[max(3.2cqi,0.6875rem)] leading-tight">
        <div className="flex items-center justify-between gap-[4cqi]">
          <p className="truncate text-[4.8cqi] font-semibold tracking-tight">{card.name}</p>
          {card.frozen ? (
            <p className="flex shrink-0 items-center gap-[1.3cqi] rounded-full bg-background px-[2.6cqi] py-[1.3cqi] font-medium text-foreground shadow-xs">
              <Snowflake className="size-[3.6cqi]" /> Frozen
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-[3cqi]">
          <Chip className={cn("transition-opacity", card.frozen && "opacity-60")} />
          <Waves className={cn("transition-opacity", !card.contactless && "opacity-0")} />
        </div>
        <div className="flex items-end justify-between gap-[4cqi]">
          <div className="min-w-0">
            <p className="mb-[2cqi] flex items-baseline gap-[4cqi] text-[3.9cqi] tracking-wider">
              •••• {card.last4 ?? "••••"}
              <span className="text-[max(3.2cqi,0.6875rem)] tracking-normal">{card.expires}</span>
            </p>
            <p className="truncate">{card.holder ?? name}</p>
          </div>
          <svg viewBox="2.75 1.25 10.5 13.5" fill="none" className="w-[6.2cqi] shrink-0">
            <path d={MARK} stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </TiltCard>
  )
}

function Chip({ className }: { className?: string }) {
  const id = React.useId()
  return (
    <svg viewBox="0 0 112 88" className={cn("w-[12.4cqi]", className)}>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="oklch(0.95 0.006 275)" />
        <stop offset="100%" stopColor="oklch(0.8 0.012 275)" />
      </linearGradient>
      <rect width="112" height="88" rx="16" fill={`url(#${id})`} />
      <path
        d="M0 30h30q8 0 8 8v12q0 8-8 8H0M112 30H82q-8 0-8 8v12q0 8 8 8h30M38 34V14q0-8 8-8h20q8 0 8 8v20M38 54v20q0 8 8 8h20q8 0 8-8V54M46 0v6M66 0v6M46 88v-6M66 88v-6"
        fill="none"
        stroke="oklch(0.55 0.015 275)"
        strokeWidth={1.8}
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
