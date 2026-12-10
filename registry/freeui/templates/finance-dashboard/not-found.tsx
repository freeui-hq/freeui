import { NotFoundScramble } from "@/registry/freeui/blocks/not-found-scramble"

const PAGES = [
  { label: "Transactions", href: "/dashboard/transactions" },
  { label: "Accounts", href: "/dashboard/accounts" },
  { label: "Investments", href: "/dashboard/investments" },
  { label: "Budgets", href: "/dashboard/budgets" },
]

/**
 * Shows inside the shell when a page under /dashboard calls notFound(), such as a detail page for an
 * id that does not exist, with the way back. An address no page matches gets your app's own
 * not-found page.
 */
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
