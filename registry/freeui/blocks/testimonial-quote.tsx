import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

export interface TestimonialQuoteProps extends ComponentProps<"section"> {
  quote?: string
  name?: string
  /** Their role and company, such as "Head of Product, Fernhill". */
  role?: string
  /** Photo URL. Without one, or while it loads, the initials are shown. */
  image?: string
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
}

/**
 * One quote set large, under a ruled line, with the person who said it beneath. The sample quote is
 * about a made-up product, so it shows initials: give a real one the person's photo.
 */
export function TestimonialQuote({
  quote = "Legal review used to surprise us every time. In Kite it is a step with a date on it, and our last three launches went out on the day we planned.",
  name = "Amara Mensah",
  role = "Head of Product, Fernhill",
  image,
  className,
  ...props
}: TestimonialQuoteProps) {
  return (
    <section data-slot="testimonial-quote" className={cn("py-24", className)} {...props}>
      <figure className="mx-auto max-w-6xl px-6">
        <div className="border-t pt-10 sm:pt-12">
          <blockquote className="max-w-4xl text-[clamp(1.75rem,4vw,3rem)] leading-[1.15] font-medium tracking-[-0.03em] text-balance">
            {/* The opening mark hangs outside the margin, so the words line up with the page. */}
            <p className="-indent-[0.42em]">“{quote}”</p>
          </blockquote>
          <figcaption className="mt-10 flex items-center gap-4">
            <span
              aria-hidden
              className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-sm font-medium text-muted-foreground"
            >
              {initials(name)}
              {image ? (
                <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${image}")` }} />
              ) : null}
            </span>
            <span>
              <span className="block font-medium">{name}</span>
              {role ? <span className="block text-muted-foreground">{role}</span> : null}
            </span>
          </figcaption>
        </div>
      </figure>
    </section>
  )
}
