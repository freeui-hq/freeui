import { TextReveal } from "@/registry/freeui/ui/text-reveal"

export default function TextRevealDemo() {
  return (
    <div className="flex max-w-xl flex-col gap-4 text-center">
      <TextReveal as="h2" className="text-4xl font-semibold tracking-tight text-balance">
        Ship the page you pictured, not the one you settled for.
      </TextReveal>
      <TextReveal by="character" delay={0.6} className="text-muted-foreground">
        Letter by letter works too.
      </TextReveal>
    </div>
  )
}
