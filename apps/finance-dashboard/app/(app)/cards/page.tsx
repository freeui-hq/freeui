import type { Metadata } from "next"

import { Cards } from "@/components/app/cards/cards"

export const metadata: Metadata = { title: "Cards" }

export default function Page() {
  return <Cards />
}
