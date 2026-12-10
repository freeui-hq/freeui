import { NotFoundScramble } from "@/components/not-found-scramble"
import { anchor } from "@/lib/paths"

/** Shows inside the shell when a page calls notFound(), as an account or a holding that does not exist does. */
export default function NotFound() {
  return (
    <NotFoundScramble
      title="Nothing here by that name"
      description="The address may be mistyped, or what it pointed to has gone. Search from the top bar, or pick up from one of these."
      primaryAction={{ label: "Back to the overview", href: anchor("/") }}
      secondaryAction={null}
      links={[
        { label: "Transactions", href: anchor("/transactions") },
        { label: "Accounts", href: anchor("/accounts") },
        { label: "Investments", href: anchor("/investments") },
        { label: "Budgets", href: anchor("/budgets") },
      ]}
    />
  )
}
