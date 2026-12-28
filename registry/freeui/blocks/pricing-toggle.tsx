"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { NumberTicker } from "@/registry/freeui/ui/number-ticker"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"
import { ShineButton } from "@/registry/freeui/ui/shine-button"

export type PricingTier = {
  name: string
  description: string
  /** Price per unit per month, for each billing period. */
  price: { monthly: number; yearly: number }
  unit?: string
  cta: { label: string; href: string }
  features: string[]
  highlighted?: boolean
  badge?: string
}

export interface PricingToggleProps {
  title?: string
  description?: string
  tiers?: PricingTier[]
  /** Badge on the yearly option, e.g. "−20%". */
  yearlyHint?: string
  currency?: string
  /** Makes the highlighted tier's button a Shine Button, with a band of light across it on hover. Off unless it is the site's one shine. */
  shine?: boolean
}

const TIERS: PricingTier[] = [
  {
    name: "Starter",
    description: "For a first launch and a small team.",
    price: { monthly: 0, yearly: 0 },
    unit: "forever",
    cta: { label: "Start for free", href: "#" },
    features: ["Up to 3 people", "2 active launches", "Launch checklist templates", "Public launch page"],
  },
  {
    name: "Team",
    description: "For product teams launching every month.",
    price: { monthly: 12, yearly: 10 },
    unit: "per seat / month",
    cta: { label: "Start a free trial", href: "#" },
    features: ["Unlimited launches", "Timeline and dependencies", "Drafted changelogs and emails", "Slack, GitHub and Linear sync"],
    highlighted: true,
    badge: "Most popular",
  },
  {
    name: "Business",
    description: "For companies with many teams and approvals.",
    price: { monthly: 24, yearly: 19 },
    unit: "per seat / month",
    cta: { label: "Talk to sales", href: "#" },
    features: ["Everything in Team", "Approval workflows", "SSO and audit log", "Priority support"],
  },
]

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="mt-0.5 size-4 shrink-0 text-primary">
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  )
}

/**
 * Three pricing tiers with a monthly / yearly switch. Prices roll like an odometer when the period changes.
 */
export function PricingToggle({
  title = "Simple pricing that grows with your team",
  description = "Start free. Upgrade when your launches outgrow a checklist.",
  tiers = TIERS,
  yearlyHint = "−20%",
  currency = "USD",
  shine = false,
}: PricingToggleProps) {
  const [period, setPeriod] = React.useState<"monthly" | "yearly">("yearly")

  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">{title}</h2>
          <p className="mt-4 text-lg text-muted-foreground">{description}</p>
          <SegmentedControl
            aria-label="Billing period"
            className="mt-8"
            value={period}
            onValueChange={(value) => setPeriod(value as "monthly" | "yearly")}
            options={[
              { value: "monthly", label: "Monthly" },
              { value: "yearly", label: "Yearly", hint: yearlyHint },
            ]}
          />
        </div>

        <div className="mt-12 grid items-start gap-4 lg:grid-cols-3">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={cn(
                "relative flex flex-col gap-6 rounded-2xl border bg-card shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 p-6",
                tier.highlighted && "border-transparent shadow-lg ring-2 ring-primary"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold">{tier.name}</h3>
                {tier.badge ? (
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
                    {tier.badge}
                  </span>
                ) : null}
              </div>
              <p className="-mt-4 text-sm text-muted-foreground">{tier.description}</p>
              <div className="flex items-baseline gap-2">
                <NumberTicker
                  value={tier.price[period]}
                  format={{ style: "currency", currency, maximumFractionDigits: 0 }}
                  className="text-5xl font-medium tracking-[-0.035em]"
                />
                {tier.unit ? <span className="text-sm text-muted-foreground">{tier.unit}</span> : null}
              </div>
              {tier.highlighted && shine ? (
                <ShineButton asChild className="w-full">
                  <a href={tier.cta.href}>{tier.cta.label}</a>
                </ShineButton>
              ) : (
                <a
                  href={tier.cta.href}
                  className={cn(
                    "inline-flex h-10 w-full items-center justify-center rounded-full text-sm font-medium shadow-xs transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                    tier.highlighted
                      ? "bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground hover:bg-primary/90"
                      : "border bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50"
                  )}
                >
                  {tier.cta.label}
                </a>
              )}
              <ul className="flex flex-col gap-3 border-t pt-6 text-sm">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex gap-2.5">
                    <CheckIcon />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
