import { CopyButton } from "@/registry/freeui/ui/copy-button"
import { ShineButton } from "@/registry/freeui/ui/shine-button"
import { type App, appCommand, appDemo, appSource } from "@/registry/apps"

/** A starter app: what it looks like in this theme, how to try it and how to start from it. */
export function AppCard({ app }: { app: App }) {
  const command = appCommand(app)
  const picture = (theme: "light" | "dark") => `/images/apps/${app.name}-${app.shot}-${theme}.webp`
  return (
    <article id={app.name} className="scroll-mt-24 overflow-hidden rounded-2xl border bg-card">
      <a
        href={appDemo(app)}
        tabIndex={-1}
        aria-hidden
        className="block overflow-hidden border-b bg-muted"
      >
        {/* Plain pictures: the site is a static export, which has no image optimiser. */}
        <img src={picture("light")} alt="" width={1600} height={1000} className="block h-auto w-full dark:hidden" />
        <img src={picture("dark")} alt="" width={1600} height={1000} loading="lazy" className="hidden h-auto w-full dark:block" />
      </a>
      <div className="flex flex-col gap-5 p-5 sm:p-6">
        <div className="flex flex-col gap-1.5">
          <h3 className="text-lg font-semibold tracking-tight">{app.title}</h3>
          <p className="max-w-2xl text-sm text-pretty text-muted-foreground">{app.description}</p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border bg-muted/50 py-2 ps-4 pe-2 font-mono text-sm">
          <span aria-hidden className="text-muted-foreground select-none">
            $
          </span>
          <span className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap">{command}</span>
          <CopyButton value={command} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ShineButton asChild>
            <a href={appDemo(app)}>Open the demo</a>
          </ShineButton>
          <a
            href={appSource(app)}
            className="inline-flex h-10 items-center rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            See the source
          </a>
        </div>
      </div>
    </article>
  )
}
