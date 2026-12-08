import { SpotlightCard } from "@/registry/freeui/ui/spotlight-card"

const features = [
  {
    title: "Owns its code",
    body: "Every component lands in your repo as plain TypeScript. Change anything.",
    icon: "M8 6l-4 6 4 6M16 6l4 6-4 6",
  },
  {
    title: "Follows your theme",
    body: "Styled only with shadcn tokens, so your colours and radius win.",
    icon: "M12 3a9 9 0 1 0 0 18c1 0 1.5-.7 1.5-1.5 0-.4-.2-.8-.4-1.1-.3-.3-.4-.6-.4-1 0-.8.7-1.4 1.5-1.4H16a5 5 0 0 0 5-5c0-4.4-4-8-9-8Z",
  },
]

export default function SpotlightCardDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      {features.map((feature) => (
        <SpotlightCard key={feature.title} className="p-6">
          <div className="mb-8 grid size-10 place-items-center rounded-xl bg-muted text-foreground">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden>
              <path d={feature.icon} />
            </svg>
          </div>
          <h3 className="font-semibold">{feature.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{feature.body}</p>
        </SpotlightCard>
      ))}
    </div>
  )
}
