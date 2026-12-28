"use client"

import * as React from "react"
import Link from "next/link"

import { Command } from "@/components/site/home/command"
import { templateShot, templateShotSet } from "@/components/site/home/showcase"
import { Tabs } from "@/components/site/home/tabs"

export type StageTemplate = { name: string; title: string; command: string }

/** One template at a time, framed, with the command that installs it. */
export function TemplateStage({ templates }: { templates: StageTemplate[] }) {
  const [active, setActive] = React.useState(templates[0]!.name)
  const { name, title, command } = templates.find((one) => one.name === active)!

  return (
    <div className="flex flex-col items-center gap-10">
      <Tabs label="Templates" items={templates.map((one) => ({ id: one.name, label: one.title }))} value={active} onChange={setActive} />
      <Link href={`/templates/${name}`} className="block w-full rounded-[26px] bg-tray p-[9px] shadow-lift outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
        {[false, true].map((dark) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={`${name}-${dark}`} src={templateShot(name, dark)} srcSet={templateShotSet(name, dark)} sizes="(min-width: 80rem) 75rem, 100vw" alt={`${title} template`} width={1280} height={720} loading="lazy" className={dark ? "hidden h-auto w-full rounded-[17px] ring-1 ring-white/10 dark:block" : "h-auto w-full rounded-[17px] ring-1 ring-black/10 dark:hidden"} />
        ))}
      </Link>
      <Command code={command} className="-mt-4 w-full max-w-[640px]" />
    </div>
  )
}
