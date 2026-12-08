import {
  AnimatedAccordion,
  AnimatedAccordionContent,
  AnimatedAccordionItem,
  AnimatedAccordionTrigger,
} from "@/registry/freeui/ui/animated-accordion"

const ITEMS = [
  {
    value: "install",
    question: "How do I install a component?",
    answer: "Run the shadcn CLI with the component's URL. The source lands in your repo as a single file you own.",
  },
  {
    value: "theme",
    question: "Will it match my theme?",
    answer: "Yes. Every component is styled with shadcn/ui tokens, so it picks up your colours, radius and dark mode.",
  },
  {
    value: "license",
    question: "Can I use it in client work?",
    answer: "Yes. Everything is MIT licensed, including the blocks, so you can use it in products you sell.",
  },
]

export default function AnimatedAccordionDemo() {
  return (
    <AnimatedAccordion defaultValue={["install"]} className="w-full max-w-xl">
      {ITEMS.map((item) => (
        <AnimatedAccordionItem key={item.value} value={item.value}>
          <AnimatedAccordionTrigger>{item.question}</AnimatedAccordionTrigger>
          <AnimatedAccordionContent>{item.answer}</AnimatedAccordionContent>
        </AnimatedAccordionItem>
      ))}
    </AnimatedAccordion>
  )
}
