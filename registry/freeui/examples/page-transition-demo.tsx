"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  PageTransition,
  SharedElement,
  type PageTransitionPreset,
} from "@/registry/freeui/ui/page-transition"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

const presets: Record<PageTransitionPreset, string> = {
  rise: "Rises as it fades in. The default.",
  fade: "Fades in where it is.",
  slide: "Slides in from the right, or from the left on the way back.",
  scale: "Grows a little as it fades in.",
  wipe: "Wipes across the screen, the other way on the way back.",
}

const stories = [
  {
    slug: "spring",
    title: "Spring release",
    by: "Amara Mensah",
    role: "Head of product",
    photo: "amara-mensah",
    cover: "kite-sky",
    text: "Amara moved one date and the whole plan moved with it. Nobody had to ask what came next, and the team shipped on the first dry Thursday in March.",
  },
  {
    slug: "atlas",
    title: "Atlas maps",
    by: "Mateo Ruiz",
    role: "Design lead",
    photo: "mateo-ruiz",
    cover: "paper-mountains",
    text: "Mateo drew every screen on paper first. By the time anyone opened an editor, the hard questions were on the timeline with a name and a date.",
  },
  {
    slug: "harbour",
    title: "Harbour beta",
    by: "Hana Kim",
    role: "Head of launches",
    photo: "hana-kim",
    cover: "shoreline",
    text: "Hana let forty people in on Monday and fixed what they found by Friday. The launch itself took eleven minutes, coffee included.",
  },
]

type Story = (typeof stories)[number]

const link =
  "rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-[current]:bg-muted aria-[current]:text-foreground"

/** A story's cover. The name pairs it with the same cover on the other page, so one grows into the other. */
function Cover({ story, className }: { story: Story; className?: string }) {
  return (
    <SharedElement
      name={`story-${story.slug}`}
      className={cn(
        "from-primary/40 via-accent to-muted relative overflow-hidden rounded-xl bg-linear-to-br",
        className
      )}
    >
      {/* The photo sits above the gradient, so a missing photo leaves the gradient. */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url("/images/covers/${story.cover}.webp")` }}
      />
    </SharedElement>
  )
}

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h3
      tabIndex={-1}
      className="focus-visible:ring-ring/50 w-fit rounded-sm text-xl font-semibold tracking-tight outline-none focus-visible:ring-[3px]"
    >
      {children}
    </h3>
  )
}

export default function PageTransitionDemo() {
  const [preset, setPreset] = React.useState<PageTransitionPreset>("rise")
  const [page, setPage] = React.useState("stories")
  const site = React.useRef<HTMLDivElement>(null)
  const moved = React.useRef(false)
  const story = stories.find((item) => item.slug === page)

  // What a router does for an app: it changes pages in a transition, and a link back says so with a
  // transition type. In Next.js that is <Link href="/" transitionTypes={["nav-back"]}>.
  function go(to: string, back = false) {
    moved.current = true
    React.startTransition(() => {
      if (back) React.addTransitionType("nav-back")
      setPage(to)
    })
  }

  // And what a browser does: a new page starts at its top. The link that was pressed may have left
  // with the old page, and then the new page's heading takes the focus.
  React.useLayoutEffect(() => {
    if (!moved.current || !site.current) return
    site.current.scrollTop = 0
    if (document.activeElement === document.body)
      site.current.querySelector("h3")?.focus({ preventScroll: true })
  }, [page])

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="min-w-0 self-start overflow-x-auto rounded-full">
        <SegmentedControl
          aria-label="Preset"
          size="sm"
          value={preset}
          onValueChange={(value) => setPreset(value as PageTransitionPreset)}
          options={Object.keys(presets).map((value) => ({ value, label: value }))}
        />
      </div>
      <p className="text-muted-foreground text-sm">
        <code className="text-foreground font-mono">preset=&quot;{preset}&quot;</code>{" "}
        {presets[preset]}
      </p>

      <section
        ref={site}
        aria-label="A sample site with three pages"
        className="bg-card text-card-foreground h-[30rem] overflow-y-auto overscroll-contain rounded-2xl border shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 sm:h-[33rem]"
      >
        <header className="bg-card sticky top-0 z-10 flex h-14 items-center gap-1 border-b pr-3 pl-5 sm:pl-6">
          <span className="mr-auto font-semibold tracking-tight">Kite stories</span>
          <button
            type="button"
            aria-current={page === "stories" ? "page" : story ? "true" : undefined}
            onClick={() => go("stories", page !== "stories")}
            className={link}
          >
            Stories
          </button>
          <button
            type="button"
            aria-current={page === "people" ? "page" : undefined}
            onClick={() => go("people")}
            className={link}
          >
            People
          </button>
        </header>

        <PageTransition key={page} preset={preset} className="p-5 sm:p-6">
          {story ? (
            <>
              <button
                type="button"
                onClick={() => go("stories", true)}
                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 inline-flex items-center gap-1 rounded-sm text-sm transition-colors outline-none focus-visible:ring-[3px]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                  className="size-3.5"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
                All stories
              </button>
              <Cover story={story} className="mt-3 aspect-2/1 sm:aspect-5/2" />
              <div className="mt-5">
                <Heading>{story.title}</Heading>
                <p className="text-muted-foreground mt-0.5 text-sm">{story.by}</p>
                <p className="mt-3 max-w-prose text-sm leading-6 text-pretty">{story.text}</p>
              </div>
            </>
          ) : page === "people" ? (
            <>
              <Heading>The people behind them</Heading>
              <p className="text-muted-foreground mt-1 text-sm">Each launch has one name on it.</p>
              <ul className="mt-5 flex flex-col divide-y">
                {stories.map((item) => (
                  <li key={item.slug} className="flex items-center gap-3 py-4">
                    {/* The photo sits above the initials, so a missing photo leaves the initials. */}
                    <span
                      aria-hidden
                      className="bg-muted text-muted-foreground relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full text-sm font-semibold"
                    >
                      {item.by.replace(/[^A-Z]/g, "")}
                      <span
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url("/images/people/${item.photo}.webp")` }}
                      />
                    </span>
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="block font-medium">{item.by}</span>
                      <span className="text-muted-foreground block">{item.role}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => go(item.slug)}
                      className={cn(link, "shrink-0 px-0 hover:underline")}
                    >
                      {item.title}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <Heading>Three launches, start to finish</Heading>
              <p className="text-muted-foreground mt-1 text-sm">
                What the plan looked like, and what the day did to it.
              </p>
              <ul className="mt-5 grid grid-cols-3 gap-3 sm:gap-4">
                {stories.map((item) => (
                  <li key={item.slug} className="relative">
                    <Cover story={item} className="aspect-3/4 sm:aspect-4/5" />
                    <button
                      type="button"
                      onClick={() => go(item.slug)}
                      className="focus-visible:after:ring-ring/50 mt-2.5 block text-left text-xs font-medium outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-[3px] sm:text-sm"
                    >
                      {item.title}
                    </button>
                    <p className="text-muted-foreground text-xs">{item.by}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </PageTransition>
      </section>
    </div>
  )
}
