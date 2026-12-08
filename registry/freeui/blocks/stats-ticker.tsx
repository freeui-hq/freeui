import { NumberTicker } from "@/registry/freeui/ui/number-ticker"

export type Stat = {
  value: number
  /** Intl.NumberFormat options, e.g. { style: "percent" } for 0.98 → 98%. */
  format?: Intl.NumberFormatOptions
  /** Short text after the number, such as "+" or "h". */
  suffix?: string
  label: string
  caption?: string
}

export interface StatsTickerProps {
  title?: string
  description?: string
  stats?: Stat[]
  locales?: Intl.LocalesArgument
}

const STATS: Stat[] = [
  {
    value: 2000,
    suffix: "+",
    label: "product teams",
    caption: "From two-person startups to companies with forty squads.",
  },
  {
    value: 0.98,
    format: { style: "percent", maximumFractionDigits: 0 },
    label: "of launches ship on time",
    caption: "Measured across every launch in the last twelve months.",
  },
  {
    value: 41000,
    label: "launches planned",
    caption: "Each one a checklist, a timeline and a page customers can follow.",
  },
  {
    value: 3.5,
    format: { minimumFractionDigits: 1, maximumFractionDigits: 1 },
    suffix: "h",
    label: "saved per launch",
    caption: "Mostly from status meetings that no longer need to happen.",
  },
]

/**
 * Four numbers that roll up like an odometer, one after another, as they scroll into view.
 */
export function StatsTicker({
  title = "Launches that land on the day",
  description = "Teams that plan in Kite ship on time, and spend launch week on the launch instead of on the spreadsheet.",
  stats = STATS,
  locales = "en-US",
}: StatsTickerProps) {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
          <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p>
        </div>

        <dl className="mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div key={stat.label} className="flex flex-col border-t pt-6">
              <dt className="mt-4 font-medium">{stat.label}</dt>
              <dd className="order-first flex items-baseline gap-1 text-5xl font-semibold tracking-tight">
                <NumberTicker value={stat.value} from={0} delay={0.15 * index} format={stat.format} locales={locales} />
                {stat.suffix ? <span className="text-3xl text-muted-foreground">{stat.suffix}</span> : null}
              </dd>
              {stat.caption ? <dd className="mt-1.5 text-sm text-pretty text-muted-foreground">{stat.caption}</dd> : null}
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
