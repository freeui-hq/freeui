import Image from "next/image"

import { Forget } from "@/components/app/auth/auth-page"
import { Logo } from "@/components/app/logo"
import { APP_NAME } from "@/lib/config"
import glass from "@/public/photos/glass-bars.webp"

/** The frame of the sign-in pages: a form, beside a picture where there is room for one. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(28rem,2fr)_3fr]">
      <Forget />
      <div className="flex flex-col px-5 py-6 sm:px-8 lg:py-8">
        <header className="flex items-center gap-2.5 font-semibold tracking-tight">
          <Logo />
          {APP_NAME}
        </header>
        <main className="mx-auto my-auto w-full max-w-sm py-10">
          {children}
          <p className="mt-8 border-t pt-5 text-center text-xs text-balance text-muted-foreground">
            This is a demo. Any address and password will do, and nothing is sent.
          </p>
        </main>
      </div>
      <div className="p-3 max-lg:hidden">
        <div className="relative size-full overflow-hidden rounded-2xl bg-muted">
          <Image src={glass} alt="" fill unoptimized className="object-cover" />
        </div>
      </div>
    </div>
  )
}
