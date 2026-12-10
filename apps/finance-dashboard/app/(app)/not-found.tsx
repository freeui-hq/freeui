import { NotFoundScramble } from "@/components/not-found-scramble"

/** Shows inside the shell when a page calls notFound(), as an account or a holding that does not exist does. */
export default function NotFound() {
  return (
    <NotFoundScramble
      title="Nothing here by that name"
      description="The address may be mistyped, or what it pointed to has gone. Search from the top bar, or pick up from one of these."
      primaryAction={{ label: "Back to the overview", href: "/" }}
      secondaryAction={null}
      links={[
        { label: "Transactions", href: "/transactions" },
        { label: "Accounts", href: "/accounts" },
        { label: "Investments", href: "/investments" },
        { label: "Budgets", href: "/budgets" },
      ]}
    />
  )
}
