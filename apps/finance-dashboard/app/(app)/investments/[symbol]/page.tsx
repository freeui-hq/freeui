import { Suspense } from "react"
import type { Metadata } from "next"

import { SecurityPage, SecurityPlaceholder } from "@/components/app/investments/security-page"
import { loadState } from "@/lib/data"
import { securityAt } from "@/lib/finance/investments"

type Props = PageProps<"/investments/[symbol]">

/** A page for each security, made when the app is built, at its symbol in lower case. */
export const generateStaticParams = async () =>
  (await loadState()).securities.map(({ symbol }) => ({ symbol: symbol.toLowerCase() }))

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
