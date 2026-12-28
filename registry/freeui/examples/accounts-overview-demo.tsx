import { AccountsOverview, type Account, type PaymentCard } from "@/registry/freeui/blocks/accounts-overview"

// Halcyon's accounts on December 9, with each balance's change since November 9. The card owes
// more after Black Friday, so its rise reads as bad news.
const ACCOUNTS: Account[] = [
  { id: "checking", name: "Everyday checking", kind: "checking", balance: 8239.8, last4: "2210", change: -0.074 },
  { id: "savings", name: "Rainy day savings", kind: "savings", balance: 15940.2, last4: "9034", change: 0.033 },
  { id: "card", name: "Halcyon card", kind: "credit", balance: -1284.5, last4: "4821", limit: 8000, change: 0.12 },
  { id: "brokerage", name: "Brokerage", kind: "brokerage", balance: 186450, last4: "5517", change: 0.038 },
]

// The credit card is frozen after it went missing on a trip; a new one is on its way.
const CARDS: PaymentCard[] = [
  {
    id: "debit",
    name: "Halcyon Debit",
    last4: "7730",
    holder: "Amara Mensah",
    expires: "08/29",
    kind: "debit",
    accountId: "checking",
  },
  {
    id: "credit",
    name: "Halcyon Credit",
    last4: "4821",
    holder: "Amara Mensah",
    expires: "03/28",
    kind: "credit",
    accountId: "card",
    frozen: true,
  },
]

export default function AccountsOverviewDemo() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8">
      <AccountsOverview
        accounts={ACCOUNTS}
        cards={CARDS}
        description="Changes against a month ago."
        actions={
          <a
            href="#link-account"
            className="inline-flex h-8 items-center rounded-lg border bg-background px-3 text-sm font-medium transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            Link account
          </a>
        }
      />
    </div>
  )
}
