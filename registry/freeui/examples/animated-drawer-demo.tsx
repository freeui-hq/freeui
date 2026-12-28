"use client"

import { AnimatedDrawer } from "@/registry/freeui/ui/animated-drawer"

const DAY = [
  { time: "8:00", what: "Check the launch page one last time", who: "Hana Kim" },
  { time: "8:30", what: "Publish the changelog", who: "Tomas Silva" },
  { time: "9:00", what: "Send the launch email", who: "Lena Okafor" },
  { time: "9:15", what: "Post it on the blog", who: "Nina Petrova" },
  { time: "9:30", what: "Pin it in the community forum", who: "Nina Petrova" },
  { time: "10:00", what: "Answer the first questions", who: "Jonas Tamm" },
  { time: "11:30", what: "Watch the error rate", who: "Mateo Ruiz" },
  { time: "12:30", what: "Compare sign-ups with the plan", who: "Amara Mensah" },
  { time: "14:00", what: "Write to the press list", who: "Lena Okafor" },
  { time: "15:30", what: "Answer the second round of questions", who: "Jonas Tamm" },
  { time: "16:30", what: "Note what to do better next time", who: "Amara Mensah" },
  { time: "17:00", what: "Call it a day", who: "Everyone" },
]

const AUDIENCE = [
  { group: "Customers", people: "1,204" },
  { group: "On a trial", people: "486" },
  { group: "Newsletter", people: "741" },
]

const TEAM = [
  { name: "Lena Okafor", role: "Founder" },
  { name: "Amara Mensah", role: "Product" },
  { name: "Hana Kim", role: "Design" },
  { name: "Mateo Ruiz", role: "Engineering" },
  { name: "Tomas Silva", role: "Engineering" },
  { name: "Nina Petrova", role: "Marketing" },
  { name: "Jonas Tamm", role: "Support" },
]

const photo = (name: string) => `url("/images/people/${name.toLowerCase().replace(" ", "-")}.webp")`

const FACTS = [
  {
    label: "Launch",
    value: "Friday, December 11",
    title: "Launch day",
    description: "Friday, December 11, in your time.",
    details: (
      <ol className="flex flex-col gap-4">
        {DAY.map(({ time, what, who }) => (
          <li key={time} className="flex gap-4">
            <span className="w-11 shrink-0 text-muted-foreground tabular-nums">{time}</span>
            <span className="min-w-0">
              <span className="block font-medium">{what}</span>
              <span className="block text-muted-foreground">{who}</span>
            </span>
          </li>
        ))}
      </ol>
    ),
  },
  {
    label: "Audience",
    value: "2,431 people",
    title: "Audience",
    description: "Who the launch email goes to.",
    details: (
      <dl className="divide-y">
        {AUDIENCE.map(({ group, people }) => (
          <div key={group} className="flex justify-between py-3 first:pt-0 last:pb-0">
            <dt className="text-muted-foreground">{group}</dt>
            <dd className="font-medium tabular-nums">{people}</dd>
          </div>
        ))}
      </dl>
    ),
  },
  {
    label: "Team",
    value: "7 people",
    title: "Team",
    description: "Everyone who works on Kite.",
    details: (
      <ul className="flex flex-col gap-4">
        {TEAM.map(({ name, role }) => (
          <li key={name} className="flex items-center gap-3">
            <span
              aria-hidden
              className="size-9 shrink-0 rounded-full bg-muted bg-cover bg-center"
              style={{ backgroundImage: photo(name) }}
            />
            <span className="min-w-0 flex-1 font-medium">{name}</span>
            <span className="text-muted-foreground">{role}</span>
          </li>
        ))}
      </ul>
    ),
  },
]

export default function AnimatedDrawerDemo() {
  return (
    <ul className="w-full max-w-sm divide-y overflow-hidden rounded-2xl border bg-card text-sm text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30">
      {FACTS.map(({ label, value, title, description, details }) => (
        <li key={label}>
          <AnimatedDrawer
            title={title}
            description={description}
            trigger={
              <button
                type="button"
                className="flex h-13 w-full items-center gap-2 px-4 text-start transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset"
              >
                <span className="text-muted-foreground">{label}</span>
                <span className="ms-auto font-medium">{value}</span>
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 text-muted-foreground rtl:-scale-x-100">
                  <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            }
            footer={(close) => (
              <button
                type="button"
                onClick={close}
                className="inline-flex h-9 items-center justify-center rounded-lg border bg-background px-3.5 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 max-sm:w-full pointer-coarse:h-11"
              >
                Done
              </button>
            )}
          >
            {details}
          </AnimatedDrawer>
        </li>
      ))}
    </ul>
  )
}
