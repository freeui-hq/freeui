import Link from "next/link"

import { CaseStudy, type CaseStudySection } from "@/registry/freeui/blocks/case-study"
import { Frame } from "@/registry/freeui/templates/studio/frame"
import { caseOf } from "@/registry/freeui/templates/studio/projects"

export const metadata = {
  title: "Tidewater, by North Light",
  description:
    "A sailing school put its whiteboard online, and sold 38% more lessons with the same twelve boats.",
}

const FACTS = [
  { label: "Year", value: "2026" },
  { label: "What we did", value: "Identity, website" },
  { label: "Team", value: "Three people, ten weeks" },
]

const SECTIONS: CaseStudySection[] = [
  {
    type: "text",
    paragraphs: [
      "Tidewater has taught people to sail since 1974. Until last spring, booking a lesson meant a phone call between nine and five, and a whiteboard behind the desk.",
    ],
  },
  {
    type: "text",
    title: "The problem",
    paragraphs: [
      "We spent two days in the office and listened. Every call asked the same three things. Which class am I? Is the tide right that day? Is there a seat? The answers were all on the whiteboard, where only one person could read them.",
      "Half the people who started a booking gave up before the end of it. Most had called from work, between two meetings, and were told to ring back when the new tide tables were in.",
    ],
  },
  {
    type: "pictures",
    pictures: [
      {
        src: "/images/covers/shoreline.webp",
        alt: "Gentle waves running up a sandy shore, seen from above",
        caption: "The bay at low water in April, where the palette starts.",
      },
    ],
  },
  {
    type: "text",
    title: "What we did",
    paragraphs: [
      "We put the whiteboard where everyone can read it. The home page is now the next six weeks of tides, and each lesson sits on the tide it sails with. You pick a day, see the seats that are left and pay, on a phone, in under a minute.",
      "The colour does the explaining. A first lesson is the pale blue of the shallows, and every class after it is a shade deeper. Instructors can read the week from across the yard.",
    ],
  },
  {
    type: "pictures",
    pictures: [
      {
        src: "/images/covers/ceramic-tiles.webp",
        alt: "Rows of glazed tiles graded from pale to dark blue",
        caption: "Seven blues, one for each class.",
      },
      {
        src: "/images/covers/pencils.webp",
        alt: "A wooden box of pencils graded from pale green to navy",
        caption: "The same seven, for the instructors.",
      },
    ],
  },
  {
    type: "results",
    title: "The first season",
    results: [
      {
        value: 0.38,
        format: { style: "percent" },
        label: "more lessons sold, with the same twelve boats",
      },
      { value: 52, suffix: "s", label: "to book one, where a phone call took four minutes" },
      { value: 9, label: "calls a day in August, down from 64" },
    ],
  },
  {
    type: "quote",
    quote: "The phone stopped ringing and we thought something was broken. We were full.",
    name: "Lena Brandt",
    role: "Founder, Tidewater",
    image: "/images/people/lena-brandt.webp",
  },
]

export default function Page() {
  return (
    <Frame>
      <CaseStudy
        {...caseOf("tidewater")}
        facts={FACTS}
        sections={SECTIONS}
        back={{ label: "All work", href: "/#work-tidewater" }}
        link={Link}
        morph
      />
    </Frame>
  )
}
