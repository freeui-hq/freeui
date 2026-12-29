"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { WalletStack } from "@/registry/freeui/ui/wallet-stack"

// One solid card and three shades of the card colour, so they part from each other in any theme.
const CARDS = [
  { id: "team", name: "Team", number: "4242", kind: "Debit", face: "bg-primary text-primary-foreground" },
  { id: "travel", name: "Travel", number: "8810", kind: "Credit", face: "bg-[color-mix(in_oklab,var(--foreground)_20%,var(--card))]" },
  { id: "software", name: "Software", number: "1096", kind: "Virtual", face: "bg-[color-mix(in_oklab,var(--foreground)_11%,var(--card))]" },
  { id: "petty", name: "Petty cash", number: "5531", kind: "Prepaid", face: "bg-[color-mix(in_oklab,var(--foreground)_3%,var(--card))]" },
]

export default function WalletStackDemo() {
  const [chosen, setChosen] = React.useState<string | null>(null)
  const card = CARDS.find(({ id }) => id === chosen)

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <WalletStack
        aria-label="Pay with"
        value={chosen}
        onValueChange={setChosen}
        cards={CARDS.map(({ id, name, number, kind, face }) => ({
          id,
          label: `${name}, ${kind.toLowerCase()} card ending ${number}`,
          content: (
            <div className={cn("flex size-full flex-col justify-between p-5 pt-3.5", face)}>
              <div className="flex items-center justify-between text-sm leading-none font-semibold">
                <span>{name}</span>
                <span className="font-mono text-xs font-normal">•••• {number}</span>
              </div>
              <div className="flex items-end justify-between">
                <span aria-hidden className="grid h-7 w-9 grid-cols-3 gap-px overflow-hidden rounded-md bg-current/15">
                  {Array.from({ length: 6 }, (_, i) => (
                    <span key={i} className="bg-current/20" />
                  ))}
                </span>
                <span className="text-xs">{kind}</span>
              </div>
            </div>
          ),
        }))}
        pocket={<span className="text-muted-foreground text-xs font-medium">Kite wallet</span>}
      />
      <p aria-live="polite" className="text-muted-foreground text-sm">
        {card ? (
          <>
            Paying with <span className="text-foreground font-medium">{card.name}</span>
          </>
        ) : (
          "Choose a card to pay with"
        )}
      </p>
    </div>
  )
}
