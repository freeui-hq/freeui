import { GlowBorder } from "@/registry/freeui/ui/glow-border"

const plans = [
  { name: "Solo", price: "Free", unit: "", detail: "One launch at a time, with every template." },
  {
    name: "Team",
    price: "$12",
    unit: "per seat a month",
    detail: "Shared timelines and reminders for up to 20 people.",
  },
]

export default function GlowBorderDemo() {
  return (
    <div className="grid w-full max-w-lg gap-3 sm:grid-cols-2">
      {plans.map((plan) => (
        <GlowBorder key={plan.name} className="flex flex-col gap-1 p-5">
          <h3 className="text-muted-foreground text-sm font-medium">{plan.name}</h3>
          <p className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-2xl font-semibold tracking-tight">{plan.price}</span>
            {plan.unit ? <span className="text-muted-foreground text-xs">{plan.unit}</span> : null}
          </p>
          <p className="text-muted-foreground mt-2 text-sm text-pretty">{plan.detail}</p>
        </GlowBorder>
      ))}
    </div>
  )
}
