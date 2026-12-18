import type { Metadata } from "next"

import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"

// "./" is the page's own address, so every page under this layout names itself as the one to index,
// and a link with a query, such as the Hero Builder's ?set=, counts as the same page.
export const metadata: Metadata = { alternates: { canonical: "./" } }

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  )
}
