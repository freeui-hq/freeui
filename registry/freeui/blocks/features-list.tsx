import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

export type FeaturesListItem = { title: string; description: string }

export interface FeaturesListProps extends Omit<ComponentProps<"section">, "title"> {
  title?: string
  description?: string
  features?: FeaturesListItem[]
}

const FEATURES: FeaturesListItem[] = [
  {
    title: "One timeline for every launch",
    description:
      "Design, copy, engineering and the announcement on one line, so everyone sees what ships when, and what is waiting on whom.",
  },
  {
    title: "Checklists that carry over",
    description:
      "A finished launch becomes the checklist for the next one, with the steps your team added along the way.",
  },
  {
    title: "Reviews with a date on them",
    description: "Legal, brand and support sign off inside the launch, and each of them sees the day they are needed by.",
  },
  {
    title: "A page customers can follow",
    description:
      "Every launch gets a public page that fills in as tasks close. Link it from the changelog, or keep it private until the day.",
  },
  {
    title: "Where the work already is",
    description: "Tasks reach Slack, GitHub and Linear, and close themselves when the pull request merges.",
  },
  {
    title: "Every change on the record",
    description: "When a date or an owner moves, the history says who moved it and when, so nobody asks in the channel.",
  },
]

/**
 * What a product does, in words only: the heading on the left, and the features on the right in
 * ruled pairs of a short title and a sentence.
 */
export function FeaturesList({
  title = "What a launch looks like in Kite",
  description = "Six things your team stops doing by hand.",
  features = FEATURES,
  className,
  ...props
}: FeaturesListProps) {
  return (
    <section data-slot="features-list" className={cn("py-24", className)} {...props}>
      <div className="mx-auto grid max-w-6xl gap-x-6 gap-y-12 px-6 md:grid-cols-12">
        <div className="md:col-span-4">
          <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">{title}</h2>
          {description ? <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p> : null}
        </div>
        <dl className="grid gap-x-6 gap-y-10 sm:grid-cols-2 md:col-span-8">
          {features.map((feature) => (
            <div key={feature.title} className="border-t pt-5">
              <dt className="text-lg font-medium text-balance">{feature.title}</dt>
              <dd className="mt-2 text-pretty text-muted-foreground">{feature.description}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
