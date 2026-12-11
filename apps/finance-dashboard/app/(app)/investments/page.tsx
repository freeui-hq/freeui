import type { Metadata } from "next"

import { Investments } from "@/components/app/investments/investments"

export const metadata: Metadata = { title: "Investments" }

export default function Page() {
  return <Investments />
}
