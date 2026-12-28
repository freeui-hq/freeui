"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"

import { cn } from "@/lib/utils"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

export type ComparisonPlan = {
  id: string
  name: string
  /** Price as it should read, such as "$10". */
  price: string
  /** Under the price, such as "per seat / month". */
  unit?: string
  cta?: { label: string; href: string }
  highlighted?: boolean
  badge?: string
}

/** true is a check, false a dash, a string is shown as written. */
export type ComparisonValue = boolean | string

export type ComparisonRow = { feature: string; hint?: string; values: Record<string, ComparisonValue> }

export type ComparisonSection = { title: string; rows: ComparisonRow[] }

export interface ComparisonTableProps {
  title?: string
  description?: string
  plans?: ComparisonPlan[]
  sections?: ComparisonSection[]
  /** Pixels between the top of the window and the sticky plan row, such as the height of a sticky navbar. */
  stickyTop?: number
  className?: string
}

const PLANS: ComparisonPlan[] = [
  { id: "starter", name: "Starter", price: "$0", unit: "forever", cta: { label: "Start free", href: "#" } },
  {
    id: "team",
    name: "Team",
    price: "$10",
    unit: "per seat / month",
    cta: { label: "Start a trial", href: "#" },
    highlighted: true,
    badge: "Most popular",
  },
  { id: "business", name: "Business", price: "$19", unit: "per seat / month", cta: { label: "Talk to sales", href: "#" } },
]

const SECTIONS: ComparisonSection[] = [
  {
    title: "Planning",
    rows: [
      { feature: "Active launches", values: { starter: "3", team: "Unlimited", business: "Unlimited" } },
      { feature: "Checklist templates", values: { starter: true, team: true, business: true } },
      { feature: "Dependencies on the timeline", values: { starter: false, team: true, business: true } },
      { feature: "Workspace timeline", hint: "Every launch on one timeline.", values: { starter: false, team: true, business: true } },
    ],
  },
  {
    title: "Collaboration",
    rows: [
      { feature: "Members", values: { starter: "Up to 5", team: "Unlimited", business: "Unlimited" } },
      { feature: "Guest reviewers", hint: "People outside your workspace who review a launch.", values: { starter: false, team: "10 per launch", business: "Unlimited" } },
      { feature: "Slack and GitHub", values: { starter: false, team: true, business: true } },
      { feature: "Approval rules", values: { starter: false, team: false, business: true } },
    ],
  },
  {
    title: "Launch pages",
    rows: [
      { feature: "Launch pages", values: { starter: "1 at a time", team: "Unlimited", business: "Unlimited" } },
      { feature: "Scheduled publishing", values: { starter: false, team: true, business: true } },
      { feature: "Custom domains", values: { starter: false, team: false, business: true } },
    ],
  },
  {
    title: "Security and support",
    rows: [
      { feature: "SSO and SCIM", values: { starter: false, team: false, business: true } },
      { feature: "Audit log", values: { starter: false, team: false, business: true } },
      { feature: "Support", values: { starter: "Community", team: "Email, next working day", business: "A named manager" } },
    ],
  },
]

function Value({ value }: { value: ComparisonValue | undefined }) {
  if (value === true)
    return (
      <>
        <svg viewBox="0 0 16 16" fill="none" aria-hidden className="inline-block size-4 text-primary">
          <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="sr-only">Included</span>
      </>
    )
  if (!value)
    return (
      <>
        <span aria-hidden className="text-muted-foreground">
          –
        </span>
        <span className="sr-only">Not included</span>
      </>
    )
  return <>{value}</>
}

function PlanAction({ plan, className }: { plan: ComparisonPlan; className?: string }) {
  if (!plan.cta) return null
  return (
    <a
      href={plan.cta.href}
      className={cn(
        "inline-flex h-9 shrink-0 items-center justify-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        plan.highlighted ? "bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground hover:bg-primary/90" : "border bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50",
        className
      )}
    >
      {plan.cta.label}
    </a>
  )
}

/**
 * Plans side by side, feature by feature: a table with the plan row pinned while you scroll on
 * wide screens, and one plan at a time with a switch on phones.
 */
export function ComparisonTable({
  title = "Compare plans",
  description = "Every plan includes unlimited checklists and the Kite mobile app. Prices are per seat, billed yearly.",
  plans = PLANS,
  sections = SECTIONS,
  stickyTop = 0,
  className,
}: ComparisonTableProps) {
  const [shown, setShown] = React.useState(() => (plans.find((plan) => plan.highlighted) ?? plans[0])?.id ?? "")
  const headingId = React.useId()
  const plan = plans.find((candidate) => candidate.id === shown) ?? plans[0]

  return (
    <section data-slot="comparison-table" aria-labelledby={headingId} className={cn("py-24", className)}>
      <div className="mx-auto max-w-6xl px-6">
        <h2 id={headingId} className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">
          {title}
        </h2>
        {description ? <p className="mt-4 max-w-2xl text-lg text-pretty text-muted-foreground">{description}</p> : null}

        <table className="mt-12 hidden w-full table-fixed border-separate border-spacing-0 text-sm md:table">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr>
              <th scope="col" className="sticky z-10 w-1/3 bg-background pb-4 text-left align-bottom font-normal" style={{ top: stickyTop }}>
                <span className="sr-only">Feature</span>
              </th>
              {plans.map((candidate) => (
                <th
                  key={candidate.id}
                  scope="col"
                  className={cn(
                    "sticky z-10 border-b px-4 pt-5 pb-4 text-left align-bottom font-normal",
                    candidate.highlighted ? "rounded-t-2xl bg-muted" : "bg-background"
                  )}
                  style={{ top: stickyTop }}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{candidate.name}</span>
                    {candidate.badge ? (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{candidate.badge}</span>
                    ) : null}
                  </div>
                  <p className="mt-2">
                    <span className="text-2xl font-medium tracking-tight">{candidate.price}</span>{" "}
                    {candidate.unit ? <span className="text-muted-foreground">{candidate.unit}</span> : null}
                  </p>
                  <PlanAction plan={candidate} className="mt-4 w-full" />
                </th>
              ))}
            </tr>
          </thead>
          {sections.map((section) => (
            <tbody key={section.title}>
              <tr>
                <th scope="rowgroup" colSpan={plans.length + 1} className="border-b pt-10 pb-3 text-left font-semibold">
                  {section.title}
                </th>
              </tr>
              {section.rows.map((row) => (
                <tr key={row.feature}>
                  <th scope="row" className="border-b py-3 pr-4 text-left align-top font-normal">
                    {row.feature}
                    {row.hint ? <span className="mt-0.5 block text-xs text-muted-foreground">{row.hint}</span> : null}
                  </th>
                  {plans.map((candidate) => (
                    <td key={candidate.id} className={cn("border-b px-4 py-3 align-top", candidate.highlighted && "bg-muted")}>
                      <Value value={row.values[candidate.id]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>

        <div className="mt-10 md:hidden">
          <SegmentedControl
            aria-label="Plan"
            value={shown}
            onValueChange={setShown}
            options={plans.map((candidate) => ({ value: candidate.id, label: candidate.name }))}
            className="w-full"
          />
          <AnimatePresence mode="wait" initial={false}>
            {plan ? (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="mt-6"
              >
                <div className="flex items-end justify-between gap-4 border-b pb-4">
                  <p>
                    <span className="text-2xl font-medium tracking-tight">{plan.price}</span>{" "}
                    {plan.unit ? <span className="text-sm text-muted-foreground">{plan.unit}</span> : null}
                  </p>
                  <PlanAction plan={plan} />
                </div>
                {sections.map((section) => (
                  <div key={section.title}>
                    <h3 className="pt-6 pb-2 text-sm font-semibold">{section.title}</h3>
                    <dl className="divide-y border-y text-sm">
                      {section.rows.map((row) => (
                        <div key={row.feature} className="flex items-start justify-between gap-4 py-3">
                          <dt>
                            {row.feature}
                            {row.hint ? <span className="mt-0.5 block text-xs text-muted-foreground">{row.hint}</span> : null}
                          </dt>
                          <dd className="shrink-0 text-right">
                            <Value value={row.values[plan.id]} />
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
