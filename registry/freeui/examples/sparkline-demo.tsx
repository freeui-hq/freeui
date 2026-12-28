import { cn } from "@/lib/utils"
import { Sparkline } from "@/registry/freeui/ui/sparkline"

type Tone = "good" | "bad" | "flat"

// A Halcyon month at a glance: each figure with its last 12 weeks, oldest first.
const rows: {
  label: string
  value: string
  change: string
  tone: Tone
  values: number[]
  color?: string
}[] = [
  {
    label: "Balance",
    value: "$12,480",
    change: "+4.2%",
    tone: "good",
    values: [11240, 11380, 11290, 11520, 11610, 11480, 11730, 11890, 11820, 12040, 12310, 12480],
  },
  {
    label: "Spending",
    value: "$3,215",
    change: "+8.1%",
    tone: "bad",
    values: [2610, 2740, 2580, 2890, 2950, 2810, 3020, 2970, 3110, 3060, 3190, 3215],
    // More spending is bad news, so the rising line takes the loss colour.
    color: "var(--destructive)",
  },
  {
    label: "Savings",
    value: "$1,150",
    change: "0.0%",
    tone: "flat",
    values: [1150, 1162, 1171, 1165, 1150, 1138, 1131, 1137, 1149, 1160, 1158, 1150],
  },
]

const TONES: Record<Tone, string> = {
  good: "text-[color:var(--positive,var(--primary))]",
  bad: "text-destructive",
  flat: "text-muted-foreground",
}

function Arrow({ change }: { change: string }) {
  const d = change.startsWith("+")
    ? "M6 9.5v-7M3 5.5l3-3 3 3"
    : change.startsWith("-")
      ? "M6 2.5v7M3 6.5l3 3 3-3"
      : "M2.5 6h7"
  return (
    <svg viewBox="0 0 12 12" fill="none" aria-hidden className="size-3">
      <path
        d={d}
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function SparklineDemo() {
  return (
    <div className="bg-card shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 text-card-foreground w-full max-w-md rounded-2xl border">
      <ul className="divide-y">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center gap-4 px-5 py-4">
            {/* Never narrower than the figure. On a small phone the sparkline gives way instead. */}
            <div className="flex-1">
              <p className="text-muted-foreground text-sm">{row.label}</p>
              <p className="mt-0.5 text-xl font-semibold tracking-tight">{row.value}</p>
            </div>
            <Sparkline
              values={row.values}
              color={row.color}
              label={`${row.label}, last 12 weeks`}
              variant={row.tone === "good" ? "area" : "line"}
              className="h-10 w-16 sm:w-28"
            />
            <p
              className={cn(
                "flex w-16 items-center justify-end gap-1 text-sm font-medium tabular-nums",
                TONES[row.tone]
              )}
            >
              <Arrow change={row.change} />
              {row.change}
            </p>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground border-t px-5 py-3 text-xs">
        Change on last month. Lines show the last 12 weeks.
      </p>
    </div>
  )
}
