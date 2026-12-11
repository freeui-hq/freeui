import { Forget } from "@/components/app/auth/auth-page"
import { Horizon } from "@/components/app/horizon"
import { Logo } from "@/components/app/logo"
import { APP_NAME } from "@/lib/config"

/** The frame of the sign-in pages: a form beside deep water, which on a phone is a band across the top. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative flex min-h-dvh flex-col lg:grid lg:grid-cols-[minmax(28rem,2fr)_3fr]">
      <Forget />
      <aside aria-label="Halcyon days" className="flex h-44 shrink-0 lg:order-last lg:h-auto lg:p-3">
        <Horizon className="flex-1 lg:rounded-3xl">
          <p className="h-16 lg:h-auto lg:max-w-lg lg:p-10 lg:pt-52 lg:text-lg/relaxed lg:text-pretty">
            <span className="max-lg:sr-only">
              Halcyon days: the calm in the middle of winter, when the kingfisher was said to nest on the sea.
            </span>
          </p>
        </Horizon>
      </aside>
      <div className="flex flex-1 flex-col px-5 py-8 sm:px-8 lg:py-8">
        <header className="flex items-center gap-2.5 font-semibold tracking-tight max-lg:absolute max-lg:start-5 max-lg:top-5 max-lg:text-sea-foreground">
          <Logo />
          {APP_NAME}
        </header>
        <main className="mx-auto w-full max-w-sm lg:my-auto lg:py-10">
          {children}
          <p className="mt-8 border-t pt-5 text-center text-xs text-balance text-muted-foreground">
            This is a demo. Any address and password will do, and nothing is sent.
          </p>
        </main>
      </div>
    </div>
  )
}
