import type { Metadata } from "next"

import { NotFoundScramble } from "@/components/not-found-scramble"

export const metadata: Metadata = { title: "Not found" }

/** Shows for an address no page matches. */
export default function NotFound() {
  return (
    <main>
      <NotFoundScramble
        title="This page is not on the chart"
        description="The address may be mistyped, or the page has moved."
        primaryAction={{ label: "Back to the overview", href: "/" }}
        secondaryAction={null}
        links={[]}
      />
    </main>
  )
}
