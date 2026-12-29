import type { Metadata } from "next"
import Link from "next/link"

import { AppCard } from "@/components/site/app-card"
import { templateShot, templateShotSet } from "@/components/site/home/showcase"
import { cn } from "@/lib/utils"
import { apps } from "@/registry/apps"
import { getEntriesByTitle, getEntry, type RegistryEntry } from "@/registry/catalog"

export const metadata: Metadata = {
  title: "Templates",
  description:
    "Starter apps and whole websites for React and Next.js. Start a new app from a finished one, or install a site made of FreeUI blocks with one command. Free.",
}

const count = (number: number, noun: string) => `${number} ${noun}${number === 1 ? "" : "s"}`

/** What a template installs, such as "3 pages, 5 blocks". Not every file is a page, nor every part a block. */
function contents({ pages = [], uses = [] }: RegistryEntry) {
  const screens = pages.filter(({ target }) => /(^|\/)(page|not-found)\.tsx$/.test(target))
  const blocks = uses.filter((name) => getEntry(name)?.kind === "block")
  return `${count(screens.length, "page")}, ${count(blocks.length, "block")}`
}

const link =
  "rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

const heading = "font-display font-medium tracking-[-0.045em] leading-[1.05] text-balance"

/** A template in a window, in the reader's theme. */
function Shot({ name, title, eager }: { name: string; title: string; eager?: boolean }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-muted px-5 pt-5 sm:px-8 sm:pt-8">
      <div className="overflow-hidden rounded-t-lg shadow-xl ring-1 ring-black/10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1.5 dark:ring-white/10">
        {[false, true].map((dark) => (
          // eslint-disable-next-line @next/next/no-img-element -- a static export has no image optimiser
          <img
            key={String(dark)}
            src={templateShot(name, dark)} srcSet={templateShotSet(name, dark)} sizes="(min-width: 80rem) 35rem, (min-width: 48rem) 50vw, 100vw"
            alt={dark ? "" : `${title} template`}
            width={1280}
            height={720}
            loading={eager && !dark ? undefined : "lazy"}
            className={dark ? "hidden h-auto w-full dark:block" : "h-auto w-full dark:hidden"}
          />
        ))}
      </div>
    </div>
  )
}

export default function TemplatesPage() {
  const templates = getEntriesByTitle("template")

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-24 px-4 pt-20 pb-24 sm:px-6">
      <section aria-labelledby="sites" className="flex flex-col gap-14">
        <header className="flex flex-col gap-5">
          <h1 id="sites" className={cn(heading, "max-w-3xl scroll-mt-24 text-5xl sm:text-6xl")}>
            Whole sites, one command.
          </h1>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground">
            {templates.length} templates that write into the Next.js app you have, with every block they use. Then change the words. To start
            a new app instead, take{" "}
            <a href="#apps" className={link}>
              a starter app
            </a>
            .
          </p>
        </header>
        <ul className="grid gap-x-4 gap-y-12 md:grid-cols-2">
          {templates.map((entry, index) => (
            <li key={entry.name}>
              <Link
                href={`/templates/${entry.name}`}
                className="group flex flex-col gap-4 rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                <Shot name={entry.name} title={entry.title} eager={index < 2} />
                <span className="flex items-baseline justify-between gap-4">
                  <span className="font-medium">{entry.title}</span>
                  <span className="shrink-0 text-sm text-muted-foreground">{contents(entry)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="apps" className="flex flex-col gap-10">
        <div className={cn(heading, "max-w-3xl text-3xl sm:text-4xl")}>
          <h2 id="apps" className="scroll-mt-24">
            Or start a new app from a finished one.
          </h2>
          <p className="text-muted-foreground">Its data, tests and every screen included.</p>
        </div>
        {apps.map((app) => (
          <AppCard key={app.name} app={app} />
        ))}
      </section>
    </div>
  )
}
