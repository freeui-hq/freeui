import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"
import { Photo, type PhotoSource } from "@/registry/freeui/ui/photo"

export type MenuItem = {
  name: string
  /** What is in it, in a short line. */
  description?: string
  /** The price as written on the menu, such as "14" or "€14". */
  price?: string
  /** Short marks after the name, explained in the note, such as "V" or "GF". */
  marks?: string[]
}

export type MenuSection = {
  title: string
  /** A line under the section's title, such as when it is served. */
  note?: string
  items: MenuItem[]
}

export interface MenuListProps extends Omit<ComponentProps<"section">, "title"> {
  title?: string
  description?: string
  sections?: MenuSection[]
  /** A line under the menu, such as what the marks mean and how to ask about allergies. */
  note?: string
  /** A photo beside the menu on wide screens, staying in view while the menu scrolls. */
  photo?: PhotoSource | null
}

const SECTIONS: MenuSection[] = [
  {
    title: "To start",
    items: [
      { name: "Bread and oil", description: "Sourdough, olive oil from Alentejo", price: "5", marks: ["V"] },
      { name: "Oysters", description: "Six, with lemon and shallot vinegar", price: "18", marks: ["GF"] },
      { name: "Cured bream", description: "Blood orange, fennel, dill", price: "13", marks: ["GF"] },
    ],
  },
  {
    title: "From the grill",
    note: "For two to share, about forty minutes",
    items: [
      { name: "Whole sea bream", description: "Charred lemon, green sauce", price: "48", marks: ["GF"] },
      { name: "Hake on the bone", description: "Butter beans, bacon, parsley", price: "52" },
    ],
  },
  {
    title: "To finish",
    items: [
      { name: "Burnt custard", description: "With a glass of madeira", price: "9", marks: ["V"] },
      { name: "Cheese", description: "Two from the island, oatcakes", price: "11", marks: ["V"] },
    ],
  },
]

/**
 * A restaurant's menu: sections of dishes, each with a short line of what is in it, a price and
 * marks such as V or GF, with a note at the foot and a photo that stays beside it on wide screens.
 */
export function MenuList({
  title = "Today's menu",
  description = "Written at noon, after the boats come in. It changes daily, so this is a sample.",
  sections = SECTIONS,
  note = "V vegetarian · GF gluten free. Tell us about allergies when you book.",
  photo = { src: "/images/scenes/coastal-kitchen/grilled-fish.webp", alt: "A whole grilled fish with herbs and charred lemon, from above." },
  className,
  ...props
}: MenuListProps) {
  return (
    <section data-slot="menu-list" className={cn("py-16 sm:py-24", className)} {...props}>
      <div className={cn("mx-auto max-w-6xl px-6", photo && "lg:grid lg:grid-cols-12 lg:gap-16")}>
        <div className={cn(photo ? "lg:col-span-7" : "mx-auto max-w-3xl")}>
          {title ? <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">{title}</h2> : null}
          {description ? <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p> : null}

          <div className="mt-12 flex flex-col gap-12">
            {sections.map((section) => (
              <div key={section.title}>
                <h3 className="border-b pb-3 text-sm font-semibold tracking-wide uppercase">{section.title}</h3>
                {section.note ? <p className="mt-3 text-sm text-muted-foreground">{section.note}</p> : null}
                <ul className="mt-2">
                  {section.items.map((item) => (
                    <li key={item.name} className="flex items-baseline gap-4 border-b border-dashed py-4 last:border-b-0">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">
                          {item.name}
                          {item.marks?.map((mark) => (
                            <abbr
                              key={mark}
                              className="ms-2 align-[0.1em] text-[0.7rem] font-normal tracking-wide text-muted-foreground no-underline"
                            >
                              {mark}
                            </abbr>
                          ))}
                        </p>
                        {item.description ? <p className="mt-1 text-sm text-muted-foreground">{item.description}</p> : null}
                      </div>
                      {item.price ? <p className="shrink-0 tabular-nums">{item.price}</p> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {note ? <p className="mt-10 text-sm text-muted-foreground">{note}</p> : null}
        </div>

        {photo ? (
          <div className="hidden lg:col-span-5 lg:block">
            <Photo photo={photo} className="sticky top-24 aspect-[3/4] w-full rounded-2xl" />
          </div>
        ) : null}
      </div>
    </section>
  )
}
