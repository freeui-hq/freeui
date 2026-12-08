import { Reveal } from "@/registry/freeui/ui/reveal"

const stats = [
  { value: "48 ms", label: "Median response" },
  { value: "99.98%", label: "Uptime this year" },
  { value: "2.1k", label: "Teams shipping" },
]

export default function RevealDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-3 sm:grid-cols-3">
      {stats.map((stat, i) => (
        <Reveal key={stat.label} delay={i * 0.12}>
          <div className="rounded-2xl border bg-background p-5">
            <p className="text-3xl font-semibold tracking-tight">{stat.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
          </div>
        </Reveal>
      ))}
    </div>
  )
}
