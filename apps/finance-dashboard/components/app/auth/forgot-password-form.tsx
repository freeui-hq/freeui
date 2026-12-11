"use client"

import * as React from "react"
import Link from "next/link"

import { AnimatedInput } from "@/components/ui/animated-input"
import { Button } from "@/components/ui/button"
import { checkForm, isEmail, type FormErrors } from "@/lib/check-form"

import { AuthLink, AuthPage } from "./auth-page"

export function ForgotPasswordForm() {
  const [errors, setErrors] = React.useState<FormErrors>({})
  const [sentTo, setSentTo] = React.useState<string | null>(null)
  const [again, setAgain] = React.useState(false)

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const wrong = checkForm(form, { email: isEmail })
    setErrors(wrong ?? {})
    // Have your authentication provider send the link here.
    if (!wrong) setSentTo(String(new FormData(form).get("email")).trim())
  }

  if (sentTo) {
    return (
      // Nobody is told whether there is an account: that would tell anyone who asks.
      <AuthPage
        takesFocus
        title="Check your email"
        description={
          <>
            If there is an account for <span className="font-medium break-words text-foreground">{sentTo}</span>, a link
            to set a new password is on its way.
          </>
        }
        footer={
          <>
            Nothing there?{" "}
            <button
              type="button"
              onClick={() => {
                setAgain(true)
                setSentTo(null)
              }}
              className="rounded-sm font-medium text-accent-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              Try another address
            </button>
          </>
        }
      >
        <Button nativeButton={false} className="h-11 w-full text-base" render={<Link href="/sign-in" />}>
          Back to sign in
        </Button>
      </AuthPage>
    )
  }

  return (
    <AuthPage
      title="Forgot your password?"
      description="We will email you a link to set a new one."
      footer={
        <>
          Remembered it? <AuthLink href="/sign-in">Sign in</AuthLink>
        </>
      }
    >
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <AnimatedInput
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          autoFocus={again}
          error={errors.email}
          onChange={() => errors.email && setErrors({})}
        />
        <Button type="submit" className="h-11 text-base">
          Send the link
        </Button>
      </form>
    </AuthPage>
  )
}
