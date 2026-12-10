"use client"

import * as React from "react"

import { PasswordInput } from "@/components/app/auth/password-input"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { OtpField } from "@/components/ui/otp-field"
import { toast } from "@/components/ui/toast-stack"
import { checkForm, isFilledIn, isNewPassword, type FormErrors } from "@/lib/check-form"
import { APP_NAME } from "@/lib/config"
import { formatDate } from "@/lib/format"
import { signOutDevice, updatePreferences, useStore } from "@/lib/store"

import { Setting } from "./setting"

/** How you sign in, and where you are signed in. */
export function SecuritySection() {
  return (
    <>
      <TwoStep />
      <Setting label="Password" description="What you sign in with.">
        <ChangePassword />
      </Setting>
      <Devices />
    </>
  )
}

/** Two-step sign-in, which is turned on by typing a first code from an authenticator app. */
function TwoStep() {
  const { twoStep } = useStore("preferences")
  const [settingUp, setSettingUp] = React.useState(false)
  const hint = React.useId()
  // The code field, or its Cancel, goes away with focus in it. The button that takes its place has focus next.
  const button = React.useRef<HTMLButtonElement>(null)
  const refocus = React.useRef(false)
  React.useEffect(() => {
    if (settingUp || !refocus.current) return
    refocus.current = false
    button.current?.focus()
  }, [settingUp])

  function endSetUp() {
    refocus.current = true
    setSettingUp(false)
  }

  function verify() {
    // Check the code with your authentication provider here. Any six digits will do in this demo.
    endSetUp()
    updatePreferences({ twoStep: true })
    toast("Two-step sign-in is on", { type: "success", description: "Signing in will ask for a code." })
  }

  function turnOff() {
    updatePreferences({ twoStep: false })
    toast("Two-step sign-in is off", { action: { label: "Undo", onClick: () => updatePreferences({ twoStep: true }) } })
  }

  if (settingUp) {
    return (
      <div className="flex flex-col items-start gap-4">
        <div>
          <p className="text-sm font-medium">Two-step sign-in</p>
          <p id={hint} className="mt-0.5 text-sm text-pretty text-muted-foreground">
            Add {APP_NAME} to your authenticator app with the key{" "}
            <span className="font-mono text-foreground">HALC 7Q2M 4XKP 9WDT</span>, then type the six digits it shows.
            Here, any six will do.
          </p>
        </div>
        <OtpField autoFocus aria-describedby={hint} onComplete={verify} />
        <Button variant="outline" size="lg" onClick={endSetUp}>
          Cancel
        </Button>
      </div>
    )
  }

  return (
    <Setting
      label="Two-step sign-in"
      description={
        twoStep
          ? "On. Signing in asks for a code from your authenticator app."
          : "Off. Your password is all it takes to sign in."
      }
    >
      {twoStep ? (
        <Button ref={button} variant="outline" size="lg" onClick={turnOff}>
          Turn off<span className="sr-only"> two-step sign-in</span>
        </Button>
      ) : (
        <Button ref={button} size="lg" onClick={() => setSettingUp(true)}>
          Turn on<span className="sr-only"> two-step sign-in</span>
        </Button>
      )}
    </Setting>
  )
}

function ChangePassword() {
  const [open, setOpen] = React.useState(false)
  const [errors, setErrors] = React.useState<FormErrors>({})

  // Next.js keeps a page you leave, and a dialog left open would be open when you came back.
  React.useLayoutEffect(() => () => setOpen(false), [])

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const wrong = checkForm(event.currentTarget, {
      current: isFilledIn("Enter your current password."),
      password: isNewPassword,
    })
    setErrors(wrong ?? {})
    if (wrong) return
    // Change it with your authentication provider here.
    setOpen(false)
    toast("Password changed", { type: "success", description: "Use the new one the next time you sign in." })
  }

  const clear = (name: string) => () => errors[name] && setErrors({ ...errors, [name]: undefined })
  return (
    <>
      <Button
        variant="outline"
        size="lg"
        onClick={() => {
          setErrors({})
          setOpen(true)
        }}
      >
        Change password
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="p-5 sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change password</DialogTitle>
            <DialogDescription>Anything will do here, and nothing is kept.</DialogDescription>
          </DialogHeader>
          <form noValidate onSubmit={submit} className="flex flex-col gap-4">
            <PasswordInput
              label="Current password"
              name="current"
              autoComplete="current-password"
              error={errors.current}
              onChange={clear("current")}
            />
            <PasswordInput
              label="New password"
              name="password"
              autoComplete="new-password"
              description="At least 8 characters."
              error={errors.password}
              onChange={clear("password")}
            />
            <div className="flex justify-end gap-2 border-t pt-4">
              <DialogClose render={<Button type="button" variant="outline" size="lg" />}>Cancel</DialogClose>
              <Button type="submit" size="lg">
                Change password
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

function Devices() {
  const today = useStore("today")
  const devices = useStore("devices")
  const list = React.useRef<HTMLUListElement>(null)

  function signOut(id: string, name: string) {
    const undo = signOutDevice(id)
    // Its button goes with it, so focus goes to the list.
    list.current?.focus()
    toast(`${name} is signed out`, { action: { label: "Undo", onClick: undo } })
  }

  return (
    <div className="border-t pt-4">
      <p className="text-sm font-medium">Where you are signed in</p>
      <ul
        ref={list}
        tabIndex={-1}
        aria-label="Where you are signed in"
        className="mt-3 flex flex-col gap-3 outline-none"
      >
        {devices.map(({ id, name, lastUsed, current }) => (
          <li key={id} className="flex items-center justify-between gap-4">
            <div className="min-w-0 text-sm">
              <p className="truncate">{name}</p>
              <p className="text-xs text-muted-foreground">
                {current
                  ? "In use now"
                  : `Last used ${lastUsed === today ? "today" : `on ${formatDate(lastUsed, "long")}`}`}
              </p>
            </div>
            {current ? null : (
              <Button variant="outline" onClick={() => signOut(id, name)}>
                Sign out<span className="sr-only"> {name}</span>
              </Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
