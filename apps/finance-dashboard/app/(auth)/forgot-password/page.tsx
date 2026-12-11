import type { Metadata } from "next"

import { Fresh } from "@/components/app/auth/auth-page"
import { ForgotPasswordForm } from "@/components/app/auth/forgot-password-form"

export const metadata: Metadata = { title: "Forgot password" }

export default function Page() {
  return (
    <Fresh>
      <ForgotPasswordForm />
    </Fresh>
  )
}
