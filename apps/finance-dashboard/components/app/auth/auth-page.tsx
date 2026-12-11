"use client"

import * as React from "react"
import Link from "next/link"

import { toast } from "@/components/app/toast"
import { forget } from "@/lib/assistant/chat"

const focus = (element: HTMLElement | null) => element?.focus()

/** What every sign-in page has: a heading, a line under it, a form, and the way to another page. */
export function AuthPage({
  title,
  description,
  footer,
  takesFocus = false,
  children,
}: {
  title: string
  description: React.ReactNode
  footer?: React.ReactNode
  /** Moves focus to the heading, when this takes the place of a form that had it. */
  takesFocus?: boolean
  children: React.ReactNode
}) {
  return (
    <>
      <h1
        ref={takesFocus ? focus : undefined}
        tabIndex={takesFocus ? -1 : undefined}
        className="text-2xl font-semibold tracking-tight outline-none"
      >
        {title}
      </h1>
      <p className="mt-2 text-sm text-pretty text-muted-foreground">{description}</p>
      <div className="mt-7">{children}</div>
      {footer ? <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p> : null}
    </>
  )
}

export function AuthLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-sm font-medium text-accent-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      {children}
    </Link>
  )
}

/** Takes away what the last person here asked, and any toast that could bring it back. Signing out leads to these pages. */
export function Forget() {
  React.useLayoutEffect(() => {
    forget()
    toast.dismiss()
  }, [])
  return null
}

/** Starts over on every visit. Next.js keeps a page you leave as you left it, which for these is with a password in it. */
export function Fresh({ children }: { children: React.ReactNode }) {
  const [visit, setVisit] = React.useState(0)
  React.useLayoutEffect(() => () => setVisit((count) => count + 1), [])
  return <React.Fragment key={visit}>{children}</React.Fragment>
}
