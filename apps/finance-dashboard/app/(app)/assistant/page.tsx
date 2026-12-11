import type { Metadata } from "next"

import { Assistant } from "@/components/app/assistant/assistant"
import { APP_NAME } from "@/lib/config"

export const metadata: Metadata = { title: `Ask ${APP_NAME}` }

export default function Page() {
  return <Assistant />
}
