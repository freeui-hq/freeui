import * as React from "react"

import { cn } from "@/lib/utils"
import { Parallax } from "@/registry/freeui/ui/parallax"

export type HeroStatementFact = { label: string; value: string }

export interface HeroStatementProps extends React.ComponentProps<"section"> {
  /** One sentence, set very large. */
  statement?: string
  /** Two to four short facts under it. */
  facts?: HeroStatementFact[]
  /** The one link, at the end of the facts. null hides it. */
  action?: { label: string; href: string } | null
  /** The light of a tall window on the wall behind the words. */
  light?: boolean
  /** The component the link renders as, such as next/link. */
  link?: React.ElementType
}

// The words arrive in CSS, which starts with the first paint: a large page's JavaScript may be
// seconds behind it on a phone, and the sentence should not wait.
const css = "@keyframes fui-statement{from{opacity:0;translate:0 0.35em;filter:blur(8px)}}"

const FACTS: HeroStatementFact[] = [
  { label: "Studio", value: "Lisbon" },
  { label: "Team", value: "Six people" },
  { label: "Next opening", value: "March" },
]

/** A longer statement is set smaller, so it still fits a screen. */
function sizeOf(statement: string) {
  if (statement.length > 180) return "text-[clamp(1.875rem,5vw,3.5rem)] leading-[1.05]"
  if (statement.length > 90) return "text-[clamp(2.25rem,7vw,5rem)] leading-none"
  return "text-[clamp(2.75rem,9.6vw,7rem)] leading-[0.95]"
}

/**
 * One sentence set very large on the page's grid, arriving word by word, with a ruled row of facts
 * and one link under it. Behind it, the light of a tall window falls across the wall and shifts a
 * little as the page scrolls.
 */
export function HeroStatement({
  statement = "We design brands and products that hold up in daylight.",
  facts = FACTS,
  action = { label: "See the work", href: "#" },
  light = true,
  link: Link = "a",
  className,
  ...props
}: HeroStatementProps) {
  const words = statement.trim().split(/\s+/)
  // However long the sentence, its last word sets off within a second of the first.
  const stagger = Math.min(0.06, 1 / words.length)

  return (
    <section
      data-slot="hero-statement"
      className={cn(
        "relative isolate flex min-h-[min(88svh,60rem)] flex-col justify-end",
        className
      )}
      {...props}
    >
      {light ? <WindowLight /> : null}

      <style href="fui-hero-statement" precedence="default">
        {css}
      </style>

      <div className="mx-auto w-full max-w-6xl px-6 pt-[min(10rem,22svh)] pb-10 sm:pt-[min(11rem,22svh)] sm:pb-14">
        <h1
          className={cn(
            // Letters carry space on their left. At this size it shows, so the margin takes it back.
            "-ms-[0.045em] font-medium tracking-[-0.045em] text-balance [overflow-wrap:anywhere]",
            sizeOf(statement)
          )}
        >
          {words.map((word, index) => (
            <React.Fragment key={index}>
              {index > 0 ? " " : null}
              <span
                className="inline-block animate-[fui-statement_0.65s_cubic-bezier(0.22,1,0.36,1)_backwards] motion-reduce:animate-none"
                style={{ animationDelay: `${(0.1 + index * stagger).toFixed(3)}s` }}
              >
                {word}
              </span>
            </React.Fragment>
          ))}
        </h1>

        {facts.length || action ? (
          <div className="mt-14 border-t sm:mt-20 sm:flex sm:items-end sm:gap-6 sm:pt-5">
            {facts.length ? (
              <dl
                className="sm:grid sm:flex-[var(--facts)] sm:auto-cols-fr sm:grid-flow-col sm:gap-6"
                style={{ "--facts": facts.length } as React.CSSProperties}
              >
                {facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="flex justify-between gap-6 border-b py-3 sm:block sm:border-b-0 sm:py-0"
                  >
                    <dt className="text-muted-foreground">{fact.label}</dt>
                    <dd className="text-end font-medium sm:mt-1 sm:text-start">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {action ? (
              <p className="flex pt-6 sm:flex-1 sm:justify-end sm:pt-0 sm:first:justify-start">
                <Link
                  href={action.href}
                  className="group focus-visible:ring-ring/50 inline-flex items-center gap-2 rounded-sm font-medium whitespace-nowrap outline-none focus-visible:ring-[3px]"
                >
                  <span className="-mb-1 bg-[linear-gradient(currentColor,currentColor),linear-gradient(var(--line),var(--line))] bg-[length:0_1px,100%_1px] bg-[position:0_100%] bg-no-repeat pb-1 transition-[background-size] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [--line:color-mix(in_oklab,currentColor_30%,transparent)] group-hover:bg-[length:100%_1px] group-focus-visible:bg-[length:100%_1px] motion-reduce:transition-none">
                    {action.label}
                  </span>
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                    className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-x-1 rtl:-scale-x-100 motion-safe:rtl:group-hover:-translate-x-1"
                  >
                    <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
                  </svg>
                </Link>
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}

/**
 * The light of a tall window, three panes wide. Nothing can be brighter than a white page, so in a
 * light theme the wall is what gets painted, a shade under the background, and the panes let the
 * background through. In a dark theme the panes are painted instead.
 */
function WindowLight() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(transparent,black_26%_56%,transparent_94%)] [--lit:var(--background)] [--wall:color-mix(in_oklab,oklch(from_var(--primary)_0.6_c_h)_9%,var(--background))] dark:[--lit:color-mix(in_oklab,oklch(from_var(--primary)_0.8_calc(c*0.6)_h)_14%,transparent)] dark:[--wall:transparent]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(86%_110%_at_66%_42%,var(--wall)_34%,transparent)]" />
      <Parallax speed={0.25} className="absolute inset-0 mx-auto max-w-6xl">
        <div className="absolute -top-[10%] -right-[14%] h-4/5 w-[92%] origin-top -skew-x-18 skew-y-7 sm:-top-[18%] sm:right-[1%] sm:h-[108%] sm:w-[51%]">
          {/* Sharper near the window and softer as it falls, with a glow around it in the dark. */}
          <Panes className="hidden opacity-45 blur-[64px] dark:grid" />
          <Panes className="[mask-image:linear-gradient(black_40%,transparent_72%)] blur-[9px]" />
          <Panes className="[mask-image:linear-gradient(transparent_36%,black_70%)] blur-[26px]" />
        </div>
      </Parallax>
    </div>
  )
}

/** Three panes of uneven width and brightness with a bar across. The padding is room for the blur. */
function Panes({ className }: { className: string }) {
  return (
    <div
      className={cn(
        "absolute -inset-x-[12%] -inset-y-[6%] grid grid-cols-[1fr_1.05fr_1.1fr] gap-x-[5.2%] px-[12%] py-[6%]",
        className
      )}
    >
      {["opacity-70", "opacity-100", "opacity-90"].map((brightness) => (
        <span
          key={brightness}
          className={cn(
            "bg-linear-to-b from-(--lit) from-55% to-[color-mix(in_oklab,var(--lit),transparent_55%)] [mask-image:linear-gradient(black_37%,transparent_38.2%_40.8%,black_42%)]",
            brightness
          )}
        />
      ))}
    </div>
  )
}
