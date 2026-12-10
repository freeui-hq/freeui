import Link from "next/link"

import { CaseStudy, type CaseStudySection } from "@/registry/freeui/blocks/case-study"
import { Frame } from "@/registry/freeui/templates/studio/frame"
import { caseOf } from "@/registry/freeui/templates/studio/projects"

export const metadata = {
  title: "Northpeak, by North Light",
  description:
    "Survey crews wrote their readings down and typed them in again at night. Now it takes nine seconds and one thumb.",
}

const FACTS = [
  { label: "Year", value: "2025" },
  { label: "What we did", value: "Product" },
  { label: "Team", value: "Four people, twelve weeks" },
]

const SECTIONS: CaseStudySection[] = [
  {
    type: "text",
    paragraphs: [
      "Northpeak measures mountains for the people who build on them. Its crews wrote each reading in a notebook, in the wind, and typed them all in again at night.",
    ],
  },
  {
    type: "text",
    title: "The problem",
    paragraphs: [
      "One reading in thirty was typed wrong, and nobody could say which. The company had tried three apps already. All of them needed a signal, two needed bare hands, and none could be read against snow.",
      "Three days on a ridge with a crew of two taught us more than the brief did. It is cold, everything is white, and you have one thumb.",
    ],
  },
  {
    type: "pictures",
    pictures: [
      {
        src: "/images/covers/mountain-ridge.webp",
        alt: "Snowy peaks above a sea of cloud at sunrise",
        caption: "The second morning, from the door of the hut.",
      },
    ],
  },
  {
    type: "text",
    title: "What we did",
    paragraphs: [
      "There are three buttons, each as wide as a glove: reading, photo, done. The screen is black on yellow, the one pair of colours the crew could read at noon. Everything stays on the phone and goes out when there is a signal, without asking.",
      "Before we took it back up, we tested it in the walk-in freezer of the fish market near our studio. The fish were very patient.",
    ],
  },
  {
    type: "pictures",
    pictures: [
      {
        src: "/images/covers/notebook.webp",
        alt: "An open notebook with a pencil in the fold",
        caption: "What it replaced. The pencil's speed was our target.",
      },
      {
        src: "/images/covers/paper-mountains.webp",
        alt: "Layers of torn purple paper, cut like mountains",
        caption: "An early map of the ridge, in paper.",
      },
    ],
  },
  {
    type: "results",
    title: "The first winter",
    results: [
      { value: 9, suffix: "s", label: "to log a reading, down from 50" },
      { value: 212, label: "crews, none of whom asked for the notebook back" },
      { value: 0, label: "readings typed twice" },
    ],
  },
  {
    type: "quote",
    quote: "My crews sent back the last three apps we gave them. They asked for this one.",
    name: "Jonas Tamm",
    role: "CTO, Northpeak",
    image: "/images/people/jonas-tamm.webp",
  },
]

export default function Page() {
  return (
    <Frame>
      <CaseStudy
        {...caseOf("northpeak")}
        facts={FACTS}
        sections={SECTIONS}
        back={{ label: "All work", href: "/#work-northpeak" }}
        link={Link}
        morph
      />
    </Frame>
  )
}
