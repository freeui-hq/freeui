"use client"

import * as React from "react"

import { WalletStack } from "@/registry/freeui/ui/wallet-stack"

const CARDS = [
  { id: "team", name: "Team", number: "4242", kind: "Debit", shift: 0 },
  { id: "travel", name: "Travel", number: "8810", kind: "Credit", shift: 70 },
  { id: "software", name: "Software", number: "1096", kind: "Virtual", shift: 150 },
  { id: "petty", name: "Petty cash", number: "5531", kind: "Prepaid", shift: -60 },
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
        cards={CARDS.map(({ id, name, number, kind, shift }) => ({
          id,
          label: `${name}, ${kind.toLowerCase()} card ending ${number}`,
          content: (
            <div
              className="flex size-full flex-col justify-between p-5 pt-3.5 text-white"
              style={{
                background: `linear-gradient(135deg, oklch(from var(--primary) 0.5 0.14 calc(h + ${shift})), oklch(from var(--primary) 0.34 0.11 calc(h + ${shift + 20})))`,
              }}
            >
              <div className="flex items-center justify-between text-sm leading-none font-semibold">
                <span>{name}</span>
                <span className="font-mono text-xs font-normal">•••• {number}</span>
              </div>
              <div className="flex items-end justify-between">
                <span aria-hidden className="grid h-7 w-9 grid-cols-3 gap-px overflow-hidden rounded-md bg-white/50">
                  {Array.from({ length: 6 }, (_, i) => (
                    <span key={i} className="bg-white/30" />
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
