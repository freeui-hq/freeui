import { FlipCard } from "@/registry/freeui/ui/flip-card"

const face = "flex h-full min-h-56 flex-col rounded-2xl border bg-card p-6 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30"

export default function FlipCardDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-6 sm:grid-cols-2">
      <FlipCard
        front={
          <div className={face}>
            <p className="text-sm text-muted-foreground">Team plan</p>
            <p className="mt-2 text-4xl font-medium tracking-tight">$10</p>
            <p className="text-sm text-muted-foreground">per seat / month</p>
            <p className="mt-auto text-sm">Click the card to see what is included.</p>
          </div>
        }
        back={
          <div className={face}>
            <p className="font-medium">Everything in Starter, plus</p>
            <ul className="mt-3 flex flex-col gap-1.5 text-sm text-muted-foreground">
              <li>Unlimited launches</li>
              <li>Dependencies on the timeline</li>
              <li>Guest reviewers</li>
            </ul>
            <a
              href="#"
              className="mt-auto inline-flex h-9 items-center justify-center rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-4 text-sm font-medium text-primary-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              Start a trial
            </a>
          </div>
        }
      />
      <FlipCard
        flipOn="hover"
        label="Show launch progress"
        front={
          <div className={face}>
            <p className="text-sm text-muted-foreground">Spring release</p>
            <p className="mt-2 text-3xl font-medium tracking-tight">Thursday, 10:00</p>
            <p className="mt-auto text-sm">Rest the pointer here to see the progress.</p>
          </div>
        }
        back={
          <div className={face}>
            <p className="text-sm text-muted-foreground">Progress</p>
            <p className="mt-2 text-3xl font-medium tracking-tight">34 of 41 tasks</p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full w-5/6 rounded-full bg-primary" />
            </div>
            <p className="mt-auto text-sm text-muted-foreground">Seven left, all owned.</p>
          </div>
        }
      />
    </div>
  )
}
