"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { AnimatedInput } from "@/components/ui/animated-input"
import { Button } from "@/components/ui/button"
import { OtpField } from "@/components/ui/otp-field"
import { checkForm, isEmail, isFilledIn, type FormErrors } from "@/lib/check-form"
import { APP_NAME } from "@/lib/config"
import { isTwoStep } from "@/lib/store"

import { AuthLink, AuthPage } from "./auth-page"
import { PasswordInput } from "./password-input"

/** An address and a password, then a code when two-step sign-in is on in Settings. */
export function SignInForm() {
  const router = useRouter()
  const [errors, setErrors] = React.useState<FormErrors>({})
  const [email, setEmail] = React.useState("")
  const [step, setStep] = React.useState<"password" | "code" | "back">("password")
  const hint = React.useId()

  // Authentication goes here: send the address, the password and the code to your provider, and come
  // this far once it is satisfied. Then keep everyone else out of app/(app), in its layout.
  const signIn = () => router.push("/")

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const wrong = checkForm(event.currentTarget, { email: isEmail, password: isFilledIn("Enter your password.") })
    setErrors(wrong ?? {})
    if (wrong) return
    // Your provider says whether it wants a code as well.
    if (isTwoStep()) setStep("code")
    else signIn()
  }

  if (step === "code") {
    return (
      <AuthPage
        title="Enter your code"
        description={<span id={hint}>Type the six digits your authenticator app shows. Here, any six will do.</span>}
      >
        <div className="flex flex-col items-start gap-5">
          <OtpField autoFocus aria-describedby={hint} onComplete={signIn} />
          <Button variant="ghost" size="lg" className="-ms-2.5 text-muted-foreground" onClick={() => setStep("back")}>
            Sign in another way
          </Button>
        </div>
      </AuthPage>
    )
  }

  const clear = (name: string) => () => errors[name] && setErrors({ ...errors, [name]: undefined })
  return (
    <AuthPage
      title="Welcome back"
      description="Sign in to see where your money stands."
      footer={
        <>
          New to {APP_NAME}? <AuthLink href="/sign-up">Create an account</AuthLink>
        </>
      }
    >
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <AnimatedInput
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          // Coming back from the code, whose field had focus.
          autoFocus={step === "back"}
          value={email}
          error={errors.email}
          onChange={(event) => {
            setEmail(event.target.value)
            clear("email")()
          }}
        />
        <PasswordInput
          label="Password"
          name="password"
          autoComplete="current-password"
          error={errors.password}
          onChange={clear("password")}
        />
        <p className="text-end text-sm">
          <AuthLink href="/forgot-password">Forgot your password?</AuthLink>
        </p>
        <Button type="submit" className="h-11 text-base">
          Sign in
        </Button>
      </form>
    </AuthPage>
  )
}
