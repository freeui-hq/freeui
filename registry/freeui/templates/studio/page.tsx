import Link from "next/link"

import { HeroStatement } from "@/registry/freeui/blocks/hero-statement"
import { ServicesList, type Service } from "@/registry/freeui/blocks/services-list"
import { WorkGrid } from "@/registry/freeui/blocks/work-grid"
import { EMAIL, Frame } from "@/registry/freeui/templates/studio/frame"
import { PROJECTS } from "@/registry/freeui/templates/studio/projects"

export const metadata = {
  title: "North Light, a design studio in Lisbon",
  description: "Six people who design brands, websites and products that hold up in daylight.",
}

const FACTS = [
  { label: "Studio", value: "Lisbon" },
  { label: "Team", value: "Six people" },
  { label: "Next opening", value: "March" },
]

const SERVICES: Service[] = [
  {
    id: "identity",
    name: "Identity",
    description:
      "A name, a mark and a way of writing that your team can use without asking us first.",
    includes: [
      "Name and logo",
      "Type and colour",
      "Voice and writing guide",
      "Templates for slides and posts",
    ],
    note: "Six weeks, from €18,000",
    image: "/images/covers/pencils.webp",
  },
  {
    id: "websites",
    name: "Websites",
    description:
      "A site that says what you do in one screen, loads quickly on an old phone and is yours to edit.",
    includes: [
      "Structure and copy",
      "Design for every screen",
      "Build and launch",
      "A morning of training",
    ],
    note: "Ten weeks, from €32,000",
    image: "/images/covers/paper-mountains.webp",
  },
  {
    id: "products",
    name: "Products",
    description:
      "We sit with your engineers until the screen people use every day needs no explaining.",
    includes: [
      "Interviews with the people who use it",
      "A prototype to click through",
      "Every screen and state",
      "Design review while you build",
    ],
    note: "Twelve weeks, or two days a week",
    image: "/images/covers/glass-bars.webp",
  },
  {
    id: "print",
    name: "Print",
    description: "Books, packaging and the sign over the door, followed all the way to the press.",
    includes: [
      "Packaging and labels",
      "Books and reports",
      "Signs and exhibitions",
      "Proofs checked at the printer",
    ],
    note: "Four to ten weeks, priced by the piece",
    image: "/images/covers/notebook.webp",
  },
]

/** How a project goes, and which of its ten weeks each part takes. */
const PHASES: { name: string; weeks: [first: number, last: number]; text: string }[] = [
  {
    name: "Listen",
    weeks: [1, 1],
    text: "Two days where the work happens: behind the desk, in the boat, up the hill. We mostly keep quiet.",
  },
  {
    name: "Agree",
    weeks: [2, 2],
    text: "What the work is for, on one page that we both sign. If we cannot write that page, we stop, and you owe us nothing.",
  },
  {
    name: "Try",
    weeks: [3, 5],
    text: "Everything goes up on the wall, the bad ones too. You come by on Fridays and take things down.",
  },
  {
    name: "Make",
    weeks: [5, 9],
    text: "What is left gets drawn, written and built, and put in front of people who have never heard of you.",
  },
  {
    name: "Hand over",
    weeks: [10, 10],
    text: "The files, the code and a morning with your team. A month later we ring to hear how it is holding up.",
  },
]
const WEEKS = 10

const PEOPLE = [
  { name: "Inês Duarte", role: "Founder, design", photo: "/images/people/ines-duarte.webp" },
  { name: "Tomás Silva", role: "Engineering", photo: "/images/people/tomas-silva.webp" },
  { name: "Freya Holm", role: "Writing", photo: "/images/people/freya-holm.webp" },
  { name: "Wen Hao", role: "Product design", photo: "/images/people/wen-hao.webp" },
  { name: "Sara Lindqvist", role: "Type and print", photo: "/images/people/sara-lindqvist.webp" },
  { name: "Yusuf Demir", role: "Projects", photo: "/images/people/yusuf-demir.webp" },
]

const section = "mx-auto max-w-6xl scroll-mt-8 px-6 py-24 sm:py-32"

const heading =
  "text-[clamp(2.75rem,7vw,5rem)] leading-none font-medium tracking-[-0.045em] text-balance"

function Process() {
  return (
    <section id="studio" aria-labelledby="process" className={section}>
      <h2 id="process" className={heading}>
        Ten weeks, start to finish
      </h2>
      <ol className="mt-12 sm:mt-16">
        {PHASES.map(({ name, weeks: [first, last], text }) => (
          <li
            key={name}
            className="relative grid gap-x-6 gap-y-2 border-t py-6 md:grid-cols-12 md:items-baseline"
          >
            {/* The rule stands for all ten weeks, and is inked over the ones this part takes. */}
            <span
              aria-hidden
              className="bg-foreground absolute -top-px h-[3px]"
              style={{
                insetInlineStart: `${((first - 1) / WEEKS) * 100}%`,
                width: `${((last - first + 1) / WEEKS) * 100}%`,
              }}
            />
            <h3 className="text-2xl font-medium tracking-[-0.03em] md:col-span-3 lg:text-3xl">
              {name}
            </h3>
            <p className="text-muted-foreground max-md:order-first md:col-span-3">
              {first === last ? `Week ${first}` : `Weeks ${first} to ${last}`}
            </p>
            <p className="max-w-[33em] text-lg text-pretty md:col-span-6">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function People() {
  return (
    <section aria-labelledby="people" className={`${section} pt-0 sm:pt-0`}>
      <h2 id="people" className="text-muted-foreground mb-6">
        Who you will work with
      </h2>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-10 border-t pt-6 sm:grid-cols-3 md:grid-cols-6 md:gap-x-4 lg:gap-x-6">
        {PEOPLE.map(({ name, role, photo }) => (
          <li key={name}>
            <div
              aria-hidden
              className="bg-muted aspect-square bg-cover bg-center"
              style={{ backgroundImage: `url("${photo}")` }}
            />
            <p className="mt-3 font-medium">{name}</p>
            <p className="text-muted-foreground">{role}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className={section}>
      <h2 id="contact-title" className={heading}>
        Tell us what you are making
      </h2>
      <p className="text-muted-foreground mt-6 max-w-md text-lg text-pretty">
        One of the six of us writes back, usually the same day. Our next project starts in March.
      </p>
      <a
        href={`mailto:${EMAIL}`}
        className="focus-visible:ring-ring/50 mt-10 inline-block rounded-sm text-[clamp(1.5rem,4vw,2.5rem)] font-medium tracking-[-0.03em] underline decoration-1 underline-offset-[0.2em] outline-none hover:decoration-2 focus-visible:ring-[3px]"
      >
        {EMAIL}
      </a>
    </section>
  )
}

/** The site of a design studio: what it says, what it has made, what it does, how and with whom. */
export default function Page() {
  return (
    <Frame>
      <HeroStatement
        statement="We design brands and products that hold up in daylight."
        facts={FACTS}
        action={{ label: "See the work", href: "/#work" }}
        link={Link}
      />
      <WorkGrid
        id="work"
        title="Selected work"
        description="Three projects, and what changed after each one."
        projects={PROJECTS}
        action={null}
        link={Link}
        morph
      />
      <ServicesList id="services" services={SERVICES} />
      <Process />
      <People />
      <Contact />
    </Frame>
  )
}
