"use client"

import * as React from "react"
import Image from "next/image"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { openDialog } from "@/lib/dialogs"
import { cn } from "@/lib/utils"
import seedling from "@/public/photos/seedling.webp"

/** What a page says while there are no accounts for it to be about, and the way to the first of them. */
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
  /** More about that, under the rest. */
  children?: React.ReactNode
}) {
  const id = React.useId()
  return (
    <section
      aria-labelledby={id}
      className={cn("@container flex flex-col overflow-hidden rounded-2xl border bg-card shadow-xs", className)}
    >
      <div className="grid flex-1 grid-rows-[minmax(11rem,1fr)_auto] @3xl:grid-cols-2 @3xl:grid-rows-1">
        <div className="relative bg-muted @3xl:order-last">
          <Image src={seedling} alt="" fill unoptimized className="object-cover object-[72%_60%]" />
        </div>
        <div className="self-center p-6 sm:p-9">
          <h2 id={id} className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
            {title}
          </h2>
          <p className="mt-2.5 max-w-md text-pretty text-muted-foreground">{description}</p>
          <Button size="lg" className="mt-6" onClick={() => openDialog({ kind: "account" })}>
            <Plus data-icon="inline-start" /> Add an account
          </Button>
        </div>
      </div>
      {children}
    </section>
  )
}
