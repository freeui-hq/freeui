import { NotFoundScramble } from "@/registry/freeui/blocks/not-found-scramble"

const PAGES = [
  { label: "Transactions", href: "/dashboard/transactions" },
  { label: "Accounts", href: "/dashboard/accounts" },
  { label: "Investments", href: "/dashboard/investments" },
  { label: "Budgets", href: "/dashboard/budgets" },
]

/** Shown inside the shell for an address the dashboard does not have, with the way back. */
export default function DashboardNotFound() {
  return (
    <NotFoundScramble
      title="This page is not in Halcyon"
      description="The address may be mistyped, or the page has moved. Search from the top bar, or pick up from one of these."
      primaryAction={{ label: "Back to the overview", href: "/dashboard" }}
      secondaryAction={null}
      links={PAGES}
    />
  )
}
