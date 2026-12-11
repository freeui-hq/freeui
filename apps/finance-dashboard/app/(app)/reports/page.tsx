import type { Metadata } from "next"

import { Reports } from "@/components/app/reports/reports"
import { FromAddress } from "@/lib/address"

export const metadata: Metadata = { title: "Reports" }

export default function Page() {
  return (
    <FromAddress>
      <Reports />
    </FromAddress>
  )
}
