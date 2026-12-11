import * as React from "react"
import type { Metadata } from "next"

import { AccountPage, AccountPlaceholder, AddedAccountPage } from "@/components/app/accounts/account"
import { loadState } from "@/lib/data"
import { accountOf } from "@/lib/finance/balances"
import { ADDED } from "@/lib/paths"

type Props = PageProps<"/accounts/[id]">

/**
 * A page for each account known when the app is built, which is none if it takes someone to be
 * signed in, and one for the accounts that people add. The others are made when asked for.
 */
export async function generateStaticParams() {
  const { accounts } = await loadState().catch(() => ({ accounts: [] }))
  return [...accounts.map(({ id }) => ({ id })), { id: ADDED }]
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const state = await loadState().catch(() => null)
  return { title: (state && accountOf(state, id)?.name) ?? "Account" }
}

export default function Page({ params }: Props) {
  // Next.js wants what depends on the address inside Suspense, so that links to all the accounts can
  // share the rest.
  return (
    <React.Suspense fallback={<AccountPlaceholder />}>
      <Account params={params} />
    </React.Suspense>
  )
}

async function Account({ params }: Pick<Props, "params">) {
  const { id } = await params
  return id === ADDED ? <AddedAccountPage /> : <AccountPage id={id} />
}
