import {
  AnimatedAccordion,
  AnimatedAccordionContent,
  AnimatedAccordionItem,
  AnimatedAccordionTrigger,
} from "@/registry/freeui/ui/animated-accordion"

export type FaqItem = { question: string; answer: string }

export interface FaqAccordionProps {
  title?: string
  description?: string
  items?: FaqItem[]
  /** A way to ask anything the list does not answer. Pass null to hide it. */
  contact?: { prompt: string; label: string; href: string } | null
}

const ITEMS: FaqItem[] = [
  {
    question: "Is Kite really free for small teams?",
    answer:
      "Yes. Up to three people and two active launches cost nothing, forever. You only pay when your team or your launch calendar grows.",
  },
  {
    question: "Can we bring our existing launch checklist?",
    answer:
      "Paste it from a doc or a spreadsheet and every line becomes a task. Add owners and due dates afterwards, in bulk.",
  },
  {
    question: "Which tools does Kite connect to?",
    answer:
      "Slack, GitHub, Linear, Jira, Notion and Figma. Tasks sync both ways, so nobody has to update the same thing twice.",
  },
  {
    question: "Who can see our launch page?",
    answer:
      "Only your team until you publish it. Then choose who sees it: everyone, anyone with the link, or signed-in customers.",
  },
  {
    question: "What happens to our data if we leave?",
    answer:
      "Export every launch, task and comment as CSV or JSON whenever you like. Deleting the workspace removes it from our servers within 30 days.",
  },
  {
    question: "Do you offer discounts for nonprofits and schools?",
    answer: "Half price on every paid plan. Write to us from your organisation's email address and we will set it up.",
  },
]

/**
 * Frequently asked questions in expanding cards, with the heading and a contact line
 * pinned beside them on wide screens.
 */
export function FaqAccordion({
  title = "Questions, answered",
  description = "What teams ask before their first launch with Kite.",
  items = ITEMS,
  contact = { prompt: "Still unsure?", label: "Write to the team", href: "#" },
}: FaqAccordionProps) {
  return (
    <section className="py-24">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div className="flex flex-col items-start gap-4 lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">{title}</h2>
          <p className="max-w-md text-lg text-pretty text-muted-foreground">{description}</p>
          {contact ? (
            <p className="mt-2 text-sm text-muted-foreground">
              {contact.prompt}{" "}
              <a
                href={contact.href}
                className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {contact.label}
              </a>
            </p>
          ) : null}
        </div>

        <AnimatedAccordion variant="cards" defaultValue={["faq-0"]}>
          {items.map((item, index) => (
            <AnimatedAccordionItem key={item.question} value={`faq-${index}`}>
              <AnimatedAccordionTrigger>{item.question}</AnimatedAccordionTrigger>
              <AnimatedAccordionContent>{item.answer}</AnimatedAccordionContent>
            </AnimatedAccordionItem>
          ))}
        </AnimatedAccordion>
      </div>
    </section>
  )
}
