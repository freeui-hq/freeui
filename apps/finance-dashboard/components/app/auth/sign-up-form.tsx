"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { AnimatedInput } from "@/components/ui/animated-input"
import { Button } from "@/components/ui/button"
import { checkForm, isEmail, isFilledIn, isNewPassword, type FormErrors } from "@/lib/check-form"

import { AuthLink, AuthPage } from "./auth-page"
import { PasswordInput } from "./password-input"

export function SignUpForm() {
  const router = useRouter()
  const [errors, setErrors] = React.useState<FormErrors>({})

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const wrong = checkForm(event.currentTarget, {
      name: isFilledIn("Enter your name."),
      email: isEmail,
      password: isNewPassword,
    })
    setErrors(wrong ?? {})
    // Make the account with your authentication provider here.
    if (!wrong) router.push("/")
  }

  const clear = (name: string) => () => errors[name] && setErrors({ ...errors, [name]: undefined })
  return (
    <AuthPage
      title="Create your account"
      description="All your money in one place, in about a minute."
      footer={
        <>
          Already have one? <AuthLink href="/sign-in">Sign in</AuthLink>
        </>
      }
    >
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <AnimatedInput label="Name" name="name" autoComplete="name" error={errors.name} onChange={clear("name")} />
        <AnimatedInput
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          error={errors.email}
          onChange={clear("email")}
        />
        <PasswordInput
          label="Password"
          name="password"
          autoComplete="new-password"
          description="At least 8 characters."
          error={errors.password}
          onChange={clear("password")}
        />
        <Button type="submit" className="mt-1 h-11 text-base">
          Create account
        </Button>
      </form>
    </AuthPage>
  )
}
