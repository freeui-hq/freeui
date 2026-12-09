import { StatCards, type StatCard } from "@/registry/freeui/blocks/stat-cards"

// Halcyon's overview: each figure with its last 12 months, oldest first.
const stats: StatCard[] = [
  {
    id: "net-worth",
    label: "Net worth",
    value: 248310,
    change: 0.024,
    changeLabel: "vs last month",
    trend: [218940, 221300, 219870, 224650, 227120, 229480, 231050, 234620, 236180, 239940, 242490, 248310],
  },
  {
    id: "cash",
    label: "Cash",
    value: 24180,
    change: -0.031,
    changeLabel: "vs last month",
    trend: [25860, 24920, 26140, 25310, 24780, 25960, 26420, 25140, 24610, 25730, 24953, 24180],
  },
  {
    id: "investments",
    label: "Investments",
    value: 186450,
    change: 0.038,
    changeLabel: "vs last month",
    trend: [158210, 161040, 157880, 163520, 166930, 170410, 168250, 172860, 175090, 177340, 179624, 186450],
  },
  {
    id: "spent",
    label: "Spent this month",
    value: 3215,
    change: -0.0621,
    changeLabel: "vs last month",
    trend: [3640, 3180, 3520, 3410, 3760, 3290, 3580, 3870, 3350, 3610, 3428, 3215],
    // Spending less is good news, so the fall reads in the good colour.
    goodWhen: "down",
  },
]

export default function StatCardsDemo() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <StatCards stats={stats} aria-label="This month at a glance" />
    </div>
  )
}
