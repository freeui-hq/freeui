import type { ComponentProps, ElementType } from "react"

import { cn } from "@/lib/utils"
import { Photo, type PhotoSource } from "@/registry/freeui/ui/photo"

export type VisitHours = { days: string; time: string }
export type VisitContact = { label: string; value: string; href?: string }

export interface VisitDetailsProps extends Omit<ComponentProps<"section">, "title"> {
  title?: string
  /** The address, a line each. */
  address?: string[]
  /** A link to the address on a map. null hides it. */
  directions?: { label: string; href: string } | null
  /** When it is open, a row for each run of days. */
  hours?: VisitHours[]
  /** A line under the hours, such as closures or the last booking. */
  hoursNote?: string
  /** How to reach you: phone, email, a booking line. */
  contact?: VisitContact[]
  /** The main action, such as booking. null hides it. */
  action?: { label: string; href: string } | null
  /** A photo of the place, beside the details on wide screens. null leaves it out. */
  photo?: PhotoSource | null
  /** The component the links render as, such as next/link. */
  link?: ElementType
}

const HOURS: VisitHours[] = [
  { days: "Wednesday to Friday", time: "6 pm to 11 pm" },
  { days: "Saturday", time: "12 pm to 3 pm, 6 pm to 11 pm" },
  { days: "Sunday", time: "12 pm to 4 pm" },
  { days: "Monday and Tuesday", time: "Closed" },
]

const CONTACT: VisitContact[] = [
  { label: "Phone", value: "+351 21 000 0000", href: "tel:+351210000000" },
  { label: "Email", value: "table@ostra.example", href: "mailto:table@ostra.example" },
]

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

/**
 * Where a place is and when it is open: the address with a link to a map, the hours by day, how to
 * get in touch and the main action, beside a photo of the place.
 */
export function VisitDetails({
  title = "Find us",
  address = ["Ostra", "Rua do Cais 12", "2750 Cascais, Portugal"],
  directions = { label: "Open in Maps", href: "#" },
  hours = HOURS,
  hoursNote = "Last tables an hour before closing. Closed for two weeks in January.",
  contact = CONTACT,
  action = { label: "Book a table", href: "#" },
  photo = { src: "/images/scenes/coastal-kitchen/dining-room.webp", night: "/images/scenes/coastal-kitchen/dining-room-night.webp", position: "70% 50%" },
  link: Link = "a",
  className,
  ...props
}: VisitDetailsProps) {
  return (
    <section data-slot="visit-details" className={cn("py-16 sm:py-24", className)} {...props}>
      <div className={cn("mx-auto max-w-6xl px-6", photo && "grid gap-10 md:grid-cols-12 md:gap-12")}>
        {photo ? <Photo photo={photo} className="aspect-[4/3] w-full rounded-2xl md:col-span-6 md:aspect-auto md:min-h-[28rem]" /> : null}

        <div className={cn(photo && "md:col-span-6 md:py-2")}>
          {title ? <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">{title}</h2> : null}

          <div className="mt-8 grid gap-8 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Address</h3>
              <address className="mt-2 not-italic">
                {address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
              {directions ? (
                <Link
                  href={directions.href}
                  className={cn("mt-3 inline-block rounded-sm text-sm font-medium underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground", focusRing)}
                >
                  {directions.label}
                </Link>
              ) : null}
            </div>

            {contact.length ? (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Contact</h3>
                <dl className="mt-2 space-y-1">
                  {contact.map((item) => (
                    <div key={item.label} className="flex gap-2">
                      <dt className="sr-only">{item.label}</dt>
                      <dd>
                        {item.href ? (
                          <Link href={item.href} className={cn("rounded-sm hover:underline hover:underline-offset-4", focusRing)}>
                            {item.value}
                          </Link>
                        ) : (
                          item.value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
          </div>

          {hours.length ? (
            <div className="mt-10">
              <h3 className="text-sm font-medium text-muted-foreground">Opening hours</h3>
              <dl className="mt-2 border-t">
                {hours.map((row) => (
                  <div key={row.days} className="flex justify-between gap-6 border-b py-3 text-sm">
                    <dt>{row.days}</dt>
                    <dd className="text-end text-muted-foreground">{row.time}</dd>
                  </div>
                ))}
              </dl>
              {hoursNote ? <p className="mt-3 text-sm text-muted-foreground">{hoursNote}</p> : null}
            </div>
          ) : null}

          {action ? (
            <p className="mt-10">
              <Link
                href={action.href}
                className={cn(
                  "inline-flex h-11 items-center rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-6 text-sm font-medium whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary/90",
                  focusRing
                )}
              >
                {action.label}
              </Link>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}
