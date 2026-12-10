import type { Metadata } from "next"

import { Budgets } from "@/components/app/budgets/budgets"

export const metadata: Metadata = { title: "Budgets" }

export default function Page() {
  return <Budgets />
}
