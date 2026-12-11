import { Suspense } from "react"

import { Shell } from "@/components/app/shell"
import { ShellOutline } from "@/components/app/shell-outline"
import { loadState } from "@/lib/data"
import { checked } from "@/lib/finance/check"
import { StoreProvider } from "@/lib/store"

/** The frame of every signed-in page: the sidebar, search, notifications and the dialogs, with everything the app knows. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  // What is loaded, and the address the shell marks its page by, can have to wait until someone
  // asks for the page. Its outline shows until then.
  return (
    <Suspense fallback={<ShellOutline />}>
      <App>{children}</App>
    </Suspense>
  )
}

async function App({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider state={checked(await loadState())}>
      <Shell>{children}</Shell>
    </StoreProvider>
  )
}
