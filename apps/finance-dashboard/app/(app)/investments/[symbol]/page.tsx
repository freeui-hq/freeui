import { Suspense } from "react"
import type { Metadata } from "next"

import { SecurityPage, SecurityPlaceholder } from "@/components/app/investments/security-page"
import { loadState } from "@/lib/data"
import { securityAt } from "@/lib/finance/investments"

type Props = PageProps<"/investments/[symbol]">

/**
 * A page for each security known when the app is built, at its symbol in lower case, which is none
 * if it takes someone to be signed in. Next.js wants at least one, and "none" is not found. The
 * others are made when asked for.
 */
export async function generateStaticParams() {
  const { securities } = await loadState().catch(() => ({ securities: [] }))
  return securities.length ? securities.map(({ symbol }) => ({ symbol: symbol.toLowerCase() })) : [{ symbol: "none" }]
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { symbol } = await params
  const state = await loadState().catch(() => null)
  return { title: state ? (securityAt(state, symbol)?.name ?? "Not found") : "Investments" }
}

export default function Page({ params }: Props) {
  return (
    // What every one of these pages shares shows as soon as a link to one is followed.
    <Suspense fallback={<SecurityPlaceholder />}>
      <Security params={params} />
    </Suspense>
  )
}

async function Security({ params }: Pick<Props, "params">) {
  const { symbol } = await params
  return <SecurityPage path={symbol} />
}
