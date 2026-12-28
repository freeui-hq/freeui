import { Float } from "@/registry/freeui/ui/float"

// Three cards from a launch plan, drifting out of step around a still headline.
const cards = [
  { title: "Brief signed off", meta: "Mon · Hana", className: "-rotate-3", delay: 0 },
  { title: "Staging rehearsal", meta: "Wed · Jonas", className: "sm:translate-y-6 rotate-2", delay: 1.7 },
  { title: "Launch at 10:00", meta: "Thu · Team", className: "-rotate-1", delay: 3.1 },
]

export default function FloatDemo() {
  return (
    <div className="flex w-full max-w-xl flex-wrap items-start justify-center gap-3 sm:gap-5">
      {cards.map((card, i) => (
        <Float key={card.title} delay={card.delay} rotate={i === 1 ? -1 : 1} distance={8}>
          <div className={`bg-card text-card-foreground w-36 rounded-xl border p-4 sm:w-40 shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 ${card.className}`}>
            <p className="text-sm font-medium">{card.title}</p>
            <p className="text-muted-foreground mt-1 text-xs">{card.meta}</p>
          </div>
        </Float>
      ))}
    </div>
  )
}
