import * as React from "react"

import { Shell } from "@/components/app/shell"

/** The frame of every signed-in page: the sidebar, search, notifications and the dialogs. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  // The shell reads the address to mark its page. A page whose address is only known when it is
  // asked for, such as one account's, may only do that inside Suspense.
  return (
    <React.Suspense>
      <Shell>{children}</Shell>
    </React.Suspense>
  )
}
