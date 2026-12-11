"use client"

import * as React from "react"
import { Plus } from "lucide-react"

import { Horizon } from "@/components/app/horizon"
import { Button } from "@/components/ui/button"
import { openDialog } from "@/lib/dialogs"
import { cn } from "@/lib/utils"

/** What a page says while there are no accounts for it to be about: calm water, and the way to put something on it. */
export function FirstAccount({
  title,
  description,
  className,
  children,
}: {
  title: string
  /** What will be there once there is one. */
  description: string
  className?: string
  children?: React.ReactNode
}) {
  return (
    <Horizon rising className={cn("rounded-3xl", className)}>
      <div className="p-6 pt-10 sm:p-9 sm:pt-24">
        <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
        <p className="mt-2.5 max-w-md text-pretty text-muted-foreground">{description}</p>
        <Button size="lg" className="mt-6" onClick={() => openDialog({ kind: "account" })}>
          <Plus data-icon="inline-start" /> Add an account
        </Button>
        {children}
      </div>
    </Horizon>
  )
}
