import { Marquee } from "@/registry/freeui/ui/marquee"
import { NumberTicker } from "@/registry/freeui/ui/number-ticker"
import { SpotlightCard } from "@/registry/freeui/ui/spotlight-card"
import { TextShimmer } from "@/registry/freeui/ui/text-shimmer"

export interface FeaturesBentoProps {
  title?: string
  description?: string
}

const TASKS = [
  { label: "Final copy review", owner: "AM", done: true },
  { label: "Pricing page goes live", owner: "JT", done: true },
  { label: "Send the announcement email", owner: "RS", done: false },
]

const INTEGRATIONS = ["Slack", "GitHub", "Linear", "Notion", "Figma", "Stripe", "Intercom", "Vercel", "Zendesk", "HubSpot"]

function CardText({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col gap-1 p-6 pt-0">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{body}</p>
    </div>
  )
}

function Check({ done }: { done: boolean }) {
  return done ? (
    <span className="grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-3">
        <path d="m4 8.5 2.5 2.5L12 5.5" />
      </svg>
    </span>
  ) : (
    <span className="size-5 rounded-full border-2 border-dashed border-border" />
  )
}

/**
 * A bento grid of four features, each with a small live illustration built from FreeUI components.
 */
export function FeaturesBento({
  title = "Everything a launch needs, nothing it doesn't",
  description = "Kite keeps the plan, the people and the announcement in one place, so launch day is the quiet part.",
}: FeaturesBentoProps) {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">{title}</h2>
          <p className="mt-4 text-lg text-muted-foreground">{description}</p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <SpotlightCard className="flex flex-col justify-between gap-8 md:col-span-2">
            <div className="flex flex-col gap-2 p-6 pb-0">
              {TASKS.map((task) => (
                <div key={task.label} className="flex items-center gap-3 rounded-xl border bg-background px-3 py-2.5 shadow-xs">
                  <Check done={task.done} />
                  <span className={task.done ? "flex-1 text-sm text-muted-foreground line-through" : "flex-1 text-sm font-medium"}>
                    {task.label}
                  </span>
                  <span className="grid size-6 place-items-center rounded-full bg-muted text-[0.625rem] font-semibold">
                    {task.owner}
                  </span>
                </div>
              ))}
            </div>
            <CardText
              title="Checklists that assign themselves"
              body="Start from a launch template. Every task lands with an owner and a due date, and nudges them when it slips."
            />
          </SpotlightCard>

          <SpotlightCard className="flex flex-col justify-between gap-8">
            <div className="flex flex-col p-6 pb-0">
              <NumberTicker
                value={98}
                from={0}
                delay={0.2}
                format={{ style: "unit", unit: "percent" }}
                className="text-6xl font-medium tracking-[-0.035em]"
              />
              <span className="mt-1 text-sm text-muted-foreground">of launches ship on the planned day</span>
            </div>
            <CardText title="Dates you can trust" body="The timeline moves when the work does, so nobody plans around a date that already slipped." />
          </SpotlightCard>

          <SpotlightCard className="flex flex-col justify-between gap-8">
            <div className="flex flex-col gap-3 p-6 pb-0">
              <div className="self-start rounded-2xl rounded-bl-md border bg-background px-4 py-3 shadow-xs">
                <TextShimmer className="text-sm font-medium">Drafting the launch note…</TextShimmer>
              </div>
              <div className="flex flex-col gap-2 pl-1" aria-hidden>
                <span className="h-2 w-4/5 rounded-full bg-muted" />
                <span className="h-2 w-3/5 rounded-full bg-muted" />
              </div>
            </div>
            <CardText title="Updates that write themselves" body="Kite drafts the changelog and the customer email from what actually shipped." />
          </SpotlightCard>

          <SpotlightCard className="flex flex-col justify-between gap-8 md:col-span-2">
            <div className="flex flex-col gap-3 pt-6">
              {[false, true].map((reverse) => (
                <Marquee key={String(reverse)} reverse={reverse} duration={reverse ? 32 : 28} gap="0.75rem">
                  {INTEGRATIONS.map((name) => (
                    <span key={name} className="rounded-full border bg-background px-3.5 py-1.5 text-sm font-medium whitespace-nowrap shadow-xs">
                      {name}
                    </span>
                  ))}
                </Marquee>
              ))}
            </div>
            <CardText title="Works with the tools you already use" body="Tasks sync both ways with your tracker, and launch updates post themselves to the right channels." />
          </SpotlightCard>
        </div>
      </div>
    </section>
  )
}
