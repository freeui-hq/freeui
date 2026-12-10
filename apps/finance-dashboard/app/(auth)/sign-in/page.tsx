import type { Metadata } from "next"

import { Fresh } from "@/components/app/auth/auth-page"
import { SignInForm } from "@/components/app/auth/sign-in-form"

export const metadata: Metadata = { title: "Sign in" }

export default function Page() {
  return (
    <Fresh>
      <SignInForm />
    </Fresh>
  )
}
