import { UpcomingBills, type Bill } from "@/registry/freeui/blocks/upcoming-bills"

// Halcyon on Wednesday, December 9, in no particular order: the card sorts them by due date. Rent
// went out on the 1st, the phone bill slipped past its date, the card payment goes out on Friday,
// and the insurance falls outside the next 30 days.
const BILLS: Bill[] = [
  { id: "card", name: "Halcyon card", amount: 1284.5, due: "2026-12-11", status: "scheduled", href: "#card" },
  { id: "rent", name: "Rent", amount: 2150, due: "2026-12-01", status: "paid", href: "#rent" },
  { id: "insurance", name: "Seabright Insurance", amount: 128, due: "2027-01-14", href: "#insurance" },
  { id: "phone", name: "Orbit Mobile", amount: 45, due: "2026-12-07", href: "#phone" },
  { id: "power", name: "Brightwater Utilities", amount: 96.4, due: "2026-12-28", href: "#power" },
  { id: "internet", name: "Harbor Fiber", amount: 65, due: "2026-12-09", href: "#internet" },
]

export default function UpcomingBillsDemo() {
  return (
    <div className="mx-auto w-full max-w-lg px-4 py-10 sm:px-6">
      <UpcomingBills
        bills={BILLS}
        today="2026-12-09"
        description="Paid from Everyday checking"
        actions={
          <a
            href="#bills"
            className="inline-flex h-8 items-center rounded-lg border bg-background px-3 text-sm font-medium transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            View all
          </a>
        }
      />
    </div>
  )
}
