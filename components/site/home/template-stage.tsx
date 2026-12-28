"use client"

import * as React from "react"
import Link from "next/link"

import { cn } from "@/lib/utils"
import { templateShot, templateShotSet } from "@/components/site/home/showcase"

export type StageTemplate = { name: string; title: string; backdrop: string }

/** One template at a time, in a window, on a photo. */
export function TemplateStage({ templates }: { templates: StageTemplate[] }) {
  const [active, setActive] = React.useState(templates[0]!.name)
  const id = React.useId()

  return (
    <div className="flex flex-col gap-4">
      <div className="relative isolate overflow-hidden rounded-3xl bg-muted px-4 pt-8 sm:px-14 sm:pt-14 lg:px-16 lg:pt-16">
        {templates.map(({ name, backdrop }) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={name} src={backdrop} alt="" loading="lazy" className={cn("absolute inset-0 -z-10 size-full object-cover transition-opacity duration-500 motion-reduce:transition-none", name !== active && "opacity-0")} />
        ))}
        {templates.map(({ name, title }) => (
          <div key={name} id={`${id}-${name}`} role="tabpanel" aria-label={title} hidden={name !== active}>
            <Link href={`/templates/${name}`} className="block overflow-hidden rounded-t-xl shadow-2xl ring-1 ring-black/10 outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
              {[false, true].map((dark) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={String(dark)} src={templateShot(name, dark)} srcSet={templateShotSet(name, dark)} sizes="(min-width: 80rem) 69rem, 100vw" alt={dark ? "" : `${title} template`} width={1280} height={720} loading="lazy" className={dark ? "hidden h-auto w-full dark:block" : "h-auto w-full dark:hidden"} />
              ))}
            </Link>
          </div>
        ))}
      </div>
      <div role="tablist" aria-label="Templates" className="flex gap-1 overflow-x-auto [justify-content:safe_center] [scrollbar-width:none]">
        {templates.map(({ name, title }) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={name === active}
            aria-controls={`${id}-${name}`}
            onClick={() => setActive(name)}
            className="h-10 shrink-0 rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset aria-selected:bg-muted aria-selected:text-foreground"
          >
            {title}
          </button>
        ))}
      </div>
    </div>
  )
}
