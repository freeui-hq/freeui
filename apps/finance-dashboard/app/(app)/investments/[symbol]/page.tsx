import { Suspense } from "react"
import type { Metadata } from "next"

import { SecurityPage, SecurityPlaceholder } from "@/components/app/investments/security-page"
import { loadState } from "@/lib/data"
import { securityAt } from "@/lib/finance/investments"

type Props = PageProps<"/investments/[symbol]">

/** A page for each security, at its symbol in lower case, made when the app is built. Next.js wants at least one, and "none" is not found. */
export async function generateStaticParams() {
  const { securities } = await loadState()
  return securities.length ? securities.map(({ symbol }) => ({ symbol: symbol.toLowerCase() })) : [{ symbol: "none" }]
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { symbol } = await params
  return { title: securityAt(await loadState(), symbol)?.name ?? "Not found" }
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
