import type { Metadata } from "next"

import { Fresh } from "@/components/app/auth/auth-page"
import { SignUpForm } from "@/components/app/auth/sign-up-form"

export const metadata: Metadata = { title: "Sign up" }

export default function Page() {
  return (
    <Fresh>
      <SignUpForm />
    </Fresh>
  )
}
