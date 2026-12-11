import type { Metadata } from "next"

import { Bills } from "@/components/app/bills/bills"
import { FromAddress } from "@/lib/address"

export const metadata: Metadata = { title: "Bills" }

export default function Page() {
  return (
    <FromAddress>
      <Bills />
    </FromAddress>
  )
}
