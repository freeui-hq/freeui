import { Logo } from "@/components/app/logo"
import { APP_NAME } from "@/lib/config"

/** Where things are about to be, while what goes in them is fetched. */
export function ShellOutline() {
  const brand = (
    <div className="flex h-14 items-center gap-2.5 border-b px-4 font-semibold tracking-tight">
      <Logo /> {APP_NAME}
    </div>
  )
  return (
    <div aria-busy className="flex min-h-dvh bg-background">
      <div className="hidden w-64 shrink-0 border-e bg-muted/40 lg:block">{brand}</div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="lg:hidden">{brand}</div>
        <div className="h-14 border-b max-lg:hidden" />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <p role="status" className="text-sm text-muted-foreground">
            Fetching your accounts
          </p>
          <div className="h-96 rounded-3xl bg-muted" />
        </main>
      </div>
    </div>
  )
}
