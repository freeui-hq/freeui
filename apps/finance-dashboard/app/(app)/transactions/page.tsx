import type { Metadata } from "next"

import { Transactions } from "@/components/app/transactions/transactions"
import { FromAddress } from "@/lib/address"

export const metadata: Metadata = { title: "Transactions" }

export default function Page() {
  return (
    <FromAddress>
      <Transactions />
    </FromAddress>
  )
}
