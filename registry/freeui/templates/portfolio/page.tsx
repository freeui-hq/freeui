import { Schibsted_Grotesk } from "next/font/google"
import { BlogCards } from "@/registry/freeui/blocks/blog-cards"
import { ContactForm } from "@/registry/freeui/blocks/contact-form"
import { FeaturesList, type FeaturesListItem } from "@/registry/freeui/blocks/features-list"
import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { HeroStatement } from "@/registry/freeui/blocks/hero-statement"
import { NavbarPlain } from "@/registry/freeui/blocks/navbar-plain"
import { WorkGrid, type WorkGridProject } from "@/registry/freeui/blocks/work-grid"

/** The site's typeface. Change it here, or take it out to use your app's own. */
const sans = Schibsted_Grotesk({ subsets: ["latin"], preload: false })

export const metadata = {
  title: "Mara Okafor, product designer",
  description:
    "Product designer in Lisbon. Ten years of turning complicated work into software people are glad to open.",
}

const NAME = "Mara Okafor"

const EMAIL = "hello@example.com"

const NAVIGATION = [
  { label: "Work", href: "#work" },
  { label: "How I work", href: "#about" },
  { label: "Writing", href: "#writing" },
  { label: "Contact", href: "#contact" },
]

// The best first: it takes the full width, and the rest hang in pairs. Point each href at the
// project's story, a page of your own (the Studio template has one per project) or a write-up
// elsewhere.
const PROJECTS: WorkGridProject[] = [
  {
    id: "kite",
    client: "Kite",
    title: "One timeline for every launch",
    meta: "Product design, 2026",
    image: "/images/covers/index-cards.webp",
    href: "#",
  },
  {
    id: "lumio",
    client: "Lumio",
    title: "Sixty components, one set of rules",
    meta: "Design system, 2025",
    image: "/images/covers/ceramic-tiles.webp",
    href: "#",
  },
  {
    id: "fernhill",
    client: "Fernhill",
    title: "A first week that people finish",
    meta: "Onboarding, 2025",
    image: "/images/covers/stepping-stones.webp",
    href: "#",
  },
  {
    id: "northpeak",
    client: "Northpeak",
    title: "A field app for crews without signal",
    meta: "Product design, 2024",
    image: "/images/covers/mountain-ridge.webp",
    href: "#",
  },
  {
    id: "tidewater",
    client: "Tidewater",
    title: "Lessons booked by the tide",
    meta: "Brand and website, 2024",
    image: "/images/covers/shoreline.webp",
    href: "#",
  },
]

const HOW: FeaturesListItem[] = [
  {
    title: "A call before anything else",
    description:
      "Half an hour about the product and where it is stuck. If I can help, a written proposal with scope, time and price follows within three days.",
  },
  {
    title: "A fixed price for a fixed scope",
    description:
      "Most projects run from four weeks up, priced before they start. Ongoing work is billed by the month, and either of us can stop with a month's notice.",
  },
  {
    title: "In your tools, with your engineers",
    description:
      "I prototype in code when it helps, review pull requests for the interface, and hand over components rather than pictures of them.",
  },
  {
    title: "Lisbon hours, your overlap",
    description:
      "I work from Lisbon and overlap with teams from San Francisco to Berlin. Calls are in English or Portuguese.",
  },
]

const POSTS = [
  {
    title: "Designing for the second week",
    excerpt: "Onboarding ends on day one. Habits form in week two, and that is where most products lose people.",
    category: "Product",
    date: "Nov 12, 2026",
    dateTime: "2026-11-12",
    readingTime: "6 min read",
    author: NAME,
    authorImage: "/images/people/mara-okafor.webp",
    href: "#",
    cover: "/images/covers/seedling.webp",
  },
  {
    title: "What a design system is for",
    excerpt: "Not consistency for its own sake: fewer decisions per screen, so teams spend them where it matters.",
    category: "Systems",
    date: "Oct 3, 2026",
    dateTime: "2026-10-03",
    readingTime: "8 min read",
    author: NAME,
    authorImage: "/images/people/mara-okafor.webp",
    href: "#",
    cover: "/images/covers/pencils.webp",
  },
  {
    title: "Software that waits for you",
    excerpt: "Interfaces that say less, keep your place and never make you feel behind.",
    category: "Essay",
    date: "Aug 21, 2026",
    dateTime: "2026-08-21",
    readingTime: "5 min read",
    author: NAME,
    authorImage: "/images/people/mara-okafor.webp",
    href: "#",
    cover: "/images/covers/still-water.webp",
  },
]

/**
 * One person's portfolio on a single page: what you do in one sentence, the work as large pictures,
 * how you work, what you write and a way to get in touch. Put your projects in PROJECTS with photos
 * of the work, then change the copy section by section.
 */
export default function Page() {
  return (
    <div className={`${sans.className} contents`}>
      <NavbarPlain
        brand={{ label: NAME, href: "/" }}
        links={NAVIGATION}
        signIn={null}
        cta={{ label: "Get in touch", href: "#contact" }}
      />
      <main>
        <HeroStatement
          statement="I design the software people open first thing every morning."
          facts={[
            { label: "Based in", value: "Lisbon" },
            { label: "Designing for", value: "Ten years" },
            { label: "Available", value: "From March" },
          ]}
          action={{ label: "See the work", href: "#work" }}
        />
        <WorkGrid
          id="work"
          title="Selected work"
          description="Product design, design systems and the odd brand, from the last five years."
          projects={PROJECTS}
          action={null}
        />
        <FeaturesList
          id="about"
          title="How I work"
          description="What to expect before, during and after a project."
          features={HOW}
        />
        <div id="writing">
          <BlogCards title="Writing" description="Notes on product design and design systems." posts={POSTS} all={null} />
        </div>
        <div id="contact">
          <ContactForm
            title="Tell me what you are making"
            description="And where it is stuck. I reply within two working days."
            channels={[
              { label: "Email", value: EMAIL, href: `mailto:${EMAIL}` },
              { label: "Based in", value: "Lisbon, working with teams in Europe and the Americas" },
            ]}
            topics={["A new product", "A redesign", "A design system", "Something else"]}
          />
        </div>
      </main>
      <FooterColumns
        brand={NAME}
        tagline="Product designer in Lisbon."
        columns={[
          {
            title: "Work",
            links: [
              { label: "Selected work", href: "#work" },
              { label: "How I work", href: "#about" },
              { label: "Writing", href: "#writing" },
            ],
          },
          {
            title: "Elsewhere",
            links: [
              { label: "LinkedIn", href: "#" },
              { label: "GitHub", href: "#" },
              { label: "Read.cv", href: "#" },
            ],
          },
          {
            title: "Contact",
            links: [
              { label: "Email", href: `mailto:${EMAIL}` },
              { label: "Write to me", href: "#contact" },
            ],
          },
        ]}
        legal={`${NAME}. All rights reserved.`}
      />
    </div>
  )
}
