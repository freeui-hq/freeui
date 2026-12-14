"use client"

import * as React from "react"

import { iconComponents } from "@/__registry__/icons"
import { InstallCommand } from "@/components/site/install-command"
import { registryItemUrl } from "@/config/site"
import { cn } from "@/lib/utils"
import { iconCategories, iconComponent, iconItemName, type IconEntry } from "@/registry/icons"
import { CopyButton } from "@/registry/freeui/ui/copy-button"

const ALL = "all"

const matches = (icon: IconEntry, query: string) => {
  const words = [icon.name, icon.title, icon.lucide, ...(icon.tags ?? [])].join(" ").toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => words.includes(word))
}

/** Every icon in a grid: hover or focus one to play it, choose one to see how to install it. */
export function IconBrowser({ icons }: { icons: IconEntry[] }) {
  const [query, setQuery] = React.useState("")
  const [category, setCategory] = React.useState<string>(ALL)
  const [selected, setSelected] = React.useState(icons[0]?.name ?? "")
  const detailsRef = React.useRef<HTMLElement>(null)

  // An address such as /icons#bell opens that icon.
  React.useEffect(() => {
    const open = () => {
      const name = decodeURIComponent(window.location.hash.slice(1))
      if (icons.some((icon) => icon.name === name)) setSelected(name)
    }
    open()
    window.addEventListener("hashchange", open)
    return () => window.removeEventListener("hashchange", open)
  }, [icons])

  const shown = icons.filter(
    (icon) => (category === ALL || icon.category === category) && matches(icon, query)
  )
  const current = icons.find((icon) => icon.name === selected) ?? icons[0]

  function choose(icon: IconEntry) {
    setSelected(icon.name)
    window.history.replaceState(null, "", `#${icon.name}`)
    // On a phone the details sit above the grid, out of sight.
    if (window.matchMedia("(max-width: 1023px)").matches)
      detailsRef.current?.scrollIntoView({ block: "start" })
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="order-2 flex flex-col gap-5 lg:order-1">
        <div className="flex flex-col gap-3">
          <label className="sr-only" htmlFor="icon-search">
            Search icons
          </label>
          <input
            id="icon-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${icons.length} icons`}
            className="bg-background placeholder:text-muted-foreground focus-visible:ring-ring/50 h-10 w-full rounded-xl border px-4 text-sm outline-none focus-visible:ring-[3px]"
          />
          <div role="group" aria-label="Categories" className="flex flex-wrap gap-2">
            {[{ id: ALL, title: "All" }, ...iconCategories].map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}
                className={cn(
                  "focus-visible:ring-ring/50 rounded-full border px-3 py-1 text-sm transition-colors outline-none focus-visible:ring-[3px]",
                  category === item.id
                    ? "border-foreground bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.title}
              </button>
            ))}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {shown.length} {shown.length === 1 ? "icon" : "icons"}
        </p>
        {shown.length ? (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6">
            {shown.map((icon) => {
              const Icon = iconComponents[icon.name]
              return (
                <li key={icon.name} id={icon.name} className="scroll-mt-28">
                  <button
                    type="button"
                    aria-pressed={icon.name === current?.name}
                    onClick={() => choose(icon)}
                    className={cn(
                      "focus-visible:ring-ring/50 flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-xl border p-2 text-xs transition-colors outline-none focus-visible:ring-[3px]",
                      icon.name === current?.name
                        ? "border-primary bg-primary/5 text-foreground"
                        : "bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    {Icon ? <Icon size={28} className="text-foreground" /> : null}
                    <span className="w-full truncate text-center">{icon.title}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="text-muted-foreground rounded-xl border border-dashed p-8 text-center text-sm">
            No icon matches “{query}”. Try another word, such as arrow, file or alert.
          </p>
        )}
      </div>

      {current ? <Details ref={detailsRef} icon={current} /> : null}
    </div>
  )
}

function Details({ icon, ref }: { icon: IconEntry; ref: React.Ref<HTMLElement> }) {
  const Icon = iconComponents[icon.name]
  const [replay, setReplay] = React.useState(0)
  const [playing, setPlaying] = React.useState(false)
  const name = iconItemName(icon)
  const component = iconComponent(icon)
  const importLine = `import { ${component} } from "@/components/ui/${name}"`

  // Play once when chosen, and again from the button.
  React.useEffect(() => {
    setPlaying(true)
    const timer = window.setTimeout(() => setPlaying(false), 1600)
    return () => window.clearTimeout(timer)
  }, [icon.name, replay])

  return (
    <section
      ref={ref}
      aria-labelledby="icon-details"
      className="bg-card order-1 flex scroll-mt-24 flex-col gap-4 rounded-2xl border p-5 lg:sticky lg:top-24 lg:order-2"
    >
      <div className="flex items-center gap-4">
        <div className="bg-background grid size-20 shrink-0 place-items-center rounded-xl border">
          {Icon ? (
            <Icon size={40} animate={playing || undefined} trigger={icon.loop ? "loop" : "none"} />
          ) : null}
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="icon-details" className="font-medium">
            {icon.title}
          </h2>
          <p className="text-muted-foreground text-sm">{icon.motion}</p>
          {icon.loop ? null : (
            <button
              type="button"
              onClick={() => setReplay((count) => count + 1)}
              className="focus-visible:ring-ring/50 self-start rounded-sm text-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-[3px]"
            >
              Play again
            </button>
          )}
        </div>
      </div>
      <InstallCommand url={registryItemUrl(name)} />
      <div className="bg-muted/50 flex items-center gap-2 rounded-xl border py-1.5 ps-3 pe-1.5 font-mono text-xs">
        <span className="min-w-0 flex-1 break-all">{importLine}</span>
        <CopyButton value={importLine} />
      </div>
      <p className="text-muted-foreground text-xs">
        From Lucide&rsquo;s <span className="font-mono">{icon.lucide}</span>.{" "}
        {icon.loop
          ? 'It plays over and over until you pass trigger="hover".'
          : "It plays when the link or button around it is hovered or focused."}
      </p>
    </section>
  )
}
