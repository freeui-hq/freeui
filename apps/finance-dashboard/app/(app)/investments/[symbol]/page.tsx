import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { SecurityPage, SecurityPlaceholder } from "@/components/app/investments/security-page"
import { sample } from "@/lib/finance/sample"

type Props = PageProps<"/investments/[symbol]">

export const generateStaticParams = () => sample.securities.map(({ symbol }) => ({ symbol: symbol.toLowerCase() }))

/** The security an address names, by its symbol in lower case. */
async function securityAt({ params }: Props) {
  const { symbol } = await params
  return sample.securities.find((security) => security.symbol.toLowerCase() === symbol)
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const security = await securityAt(props)
  return { title: security?.name ?? "Not found" }
}

async function Content(props: Props) {
  const security = await securityAt(props)
  if (!security) notFound()
  return <SecurityPage security={security} />
}

export default function Page(props: Props) {
  return (
    // What every one of these pages shares shows as soon as a link to one is followed.
    <Suspense fallback={<SecurityPlaceholder />}>
      <Content {...props} />
    </Suspense>
  )
}
