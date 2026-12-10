import * as React from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { AccountPage } from "@/components/app/accounts/account"
import { accountOf } from "@/lib/finance/balances"
import { sample } from "@/lib/finance/sample"

type Props = PageProps<"/accounts/[id]">

/** A page for each account, made when the app is built. */
export const generateStaticParams = () => sample.accounts.map(({ id }) => ({ id }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  return { title: accountOf(sample, id)?.name }
}

export default function Page({ params }: Props) {
  // Next.js wants what depends on the address inside Suspense, so that links to all the accounts can
  // share the rest.
  return (
    <React.Suspense>
      <Account params={params} />
    </React.Suspense>
  )
}

async function Account({ params }: Pick<Props, "params">) {
  const { id } = await params
  const account = accountOf(sample, id)
  if (!account) notFound()
  return <AccountPage account={account} />
}
