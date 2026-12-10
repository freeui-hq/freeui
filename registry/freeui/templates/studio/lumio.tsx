import Link from "next/link"

import { CaseStudy, type CaseStudySection } from "@/registry/freeui/blocks/case-study"
import { Frame } from "@/registry/freeui/templates/studio/frame"
import { caseOf } from "@/registry/freeui/templates/studio/projects"

export const metadata = {
  title: "Lumio, by North Light",
  description:
    "One lamp in five came back to the shop. A box without a manual brought that down to one in twenty-five.",
}

const FACTS = [
  { label: "Year", value: "2026" },
  { label: "What we did", value: "Packaging, print" },
  { label: "Team", value: "Two people, eight weeks" },
]

const SECTIONS: CaseStudySection[] = [
  {
    type: "text",
    paragraphs: [
      "One in five Lumio lamps came back to the shop. Nothing was wrong with them. People had given up before the light came on.",
    ],
  },
  {
    type: "text",
    title: "The problem",
    paragraphs: [
      "The manual ran to 48 pages in nine languages, and the first twelve were about safety. We watched ten people unpack a lamp at their own kitchen tables. Seven never opened the manual, and four never got the lamp to light.",
      "Lumio had spent two years writing a better one. We thought the lamp should not need one at all.",
    ],
  },
  {
    type: "pictures",
    pictures: [
      {
        src: "/images/covers/light-lines.webp",
        alt: "Stripes of sunlight through a blind, on a plaster wall",
        caption: "What the lamp copies: an afternoon in the hall of Lumio's first workshop.",
      },
    ],
  },
  {
    type: "text",
    title: "What we did",
    paragraphs: [
      "The box now opens one layer at a time, and each layer is one step. Lift the lid and there is the plug. Lift the tray and there is the lamp, already the right way up. The last card shows a hand on the dial, and that is the end of the instructions.",
      "There are no words on any of it. Nine languages became one set of drawings, so nine boxes became one.",
    ],
  },
  {
    type: "pictures",
    pictures: [
      {
        src: "/images/covers/glass-bars.webp",
        alt: "Five bars of frosted glass, each taller than the one before",
        caption: "Five settings, from candle to noon.",
      },
      {
        src: "/images/covers/index-cards.webp",
        alt: "A stack of blank pale pink cards in a clip",
        caption: "The cards, before the drawings went on.",
      },
    ],
  },
  {
    type: "results",
    title: "Six months later",
    results: [
      { value: 0.04, format: { style: "percent" }, label: "of lamps come back, down from 19%" },
      { value: 90, suffix: "s", label: "from the doorstep to a lit room" },
      { value: 1, label: "box for every country, where there were nine" },
    ],
  },
  {
    type: "quote",
    quote: "We kept writing better manuals. They asked why a lamp would need one.",
    name: "Rhea Sato",
    role: "COO, Lumio",
    image: "/images/people/rhea-sato.webp",
  },
]

export default function Page() {
  return (
    <Frame>
      <CaseStudy
        {...caseOf("lumio")}
        facts={FACTS}
        sections={SECTIONS}
        back={{ label: "All work", href: "/#work-lumio" }}
        link={Link}
        morph
      />
    </Frame>
  )
}
