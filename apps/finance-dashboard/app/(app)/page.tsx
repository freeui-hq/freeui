import type { Metadata } from "next"

import { Overview } from "@/components/app/overview/overview"

export const metadata: Metadata = { title: "Overview" }

export default function Page() {
  return <Overview />
}
