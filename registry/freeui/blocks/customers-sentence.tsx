import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

export type Customer = {
  name: string
  /** A page about them, such as their case study. */
  href?: string
}

export interface CustomersSentenceProps extends ComponentProps<"section"> {
  /** The words before the names. */
  before?: string
  /** The words after the names, with the full stop. */
  after?: string
  customers?: Customer[]
  /** The language the names are joined in: "A, B and C" in English. */
  locale?: string
}

// Stand-ins that say what they are, so no page ships made-up customers: pass the names of
// customers who agreed to be named, or leave the sentence out.
const PLACEHOLDERS: Customer[] = Array.from({ length: 3 }, () => ({ name: "Customer name" }))

/**
 * Customers named in one sentence, where a logo strip would go: "Launch teams at A, B and C plan
 * their launches in Kite." Until you pass customers, it shows placeholders that say so.
 */
export function CustomersSentence({
  before = "Launch teams at",
  after = "plan their launches in Kite.",
  customers = PLACEHOLDERS,
  locale = "en-US",
  className,
  ...props
}: CustomersSentenceProps) {
  const parts = new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).formatToParts(
    customers.map((customer) => customer.name)
  )
  // The names come out in the order they went in, so the nth name is the nth customer.
  const customerAt = (index: number) =>
    customers[parts.slice(0, index).filter((part) => part.type === "element").length]

  return (
    <section data-slot="customers-sentence" className={cn("py-16", className)} {...props}>
      <div className="mx-auto max-w-6xl px-6">
        <p className="max-w-4xl text-2xl font-medium tracking-[-0.035em] text-balance text-muted-foreground sm:text-3xl">
          {before}{" "}
          {parts.map((part, index) => {
            if (part.type !== "element") return <span key={index}>{part.value}</span>
            const customer = customerAt(index)
            return customer?.href ? (
              <a
                key={index}
                href={customer.href}
                className="rounded-sm text-foreground underline decoration-1 underline-offset-[0.18em] outline-none hover:decoration-2 focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {part.value}
              </a>
            ) : (
              <span key={index} className="text-foreground">
                {part.value}
              </span>
            )
          })}{" "}
          {after}
        </p>
      </div>
    </section>
  )
}
