import { BentoGallery } from "@/registry/freeui/blocks/bento-gallery"
import { BlogCards } from "@/registry/freeui/blocks/blog-cards"
import { ContactForm } from "@/registry/freeui/blocks/contact-form"
import { FaqAccordion } from "@/registry/freeui/blocks/faq-accordion"
import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { HeroGrid } from "@/registry/freeui/blocks/hero-grid"
import { LogoMarquee } from "@/registry/freeui/blocks/logo-marquee"
import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"
import { StatsTicker } from "@/registry/freeui/blocks/stats-ticker"
import { TestimonialsWall } from "@/registry/freeui/blocks/testimonials-wall"

export const metadata = {
  title: "Mara Okafor, product designer",
  description:
    "Product designer in Lisbon. Ten years of turning complicated work into software people are glad to open.",
}

const NAVIGATION = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Writing", href: "#writing" },
  { label: "Contact", href: "#contact" },
]

const photo = (name: string, alt: string) => (
  <img src={`/images/covers/${name}.webp`} alt={alt} loading="lazy" decoding="async" className="block size-full object-cover" />
)

// In this order the spans fill four columns, and two, with no gaps.
const PROJECTS = [
  {
    id: "kite-timeline",
    title: "Kite: one timeline for every launch",
    description: "Lead designer for Kite 3. Every launch in a workspace on one timeline, from first sketch to the release in six months.",
    media: photo("kite-sky", "A bright kite flying in a clear blue sky"),
    span: "large" as const,
  },
  {
    id: "lumio-system",
    title: "Lumio design system",
    description: "Tokens, 60 components and the docs that keep four product teams consistent.",
    media: photo("ceramic-tiles", "Rows of matte ceramic tiles graded from light to dark"),
    span: "tall" as const,
  },
  {
    id: "northpeak-mobile",
    title: "Northpeak mobile",
    description: "The field app for crews without signal: offline first, readable in sunlight.",
    media: photo("snowy-ridge", "A survey tripod on a bright snowy ridge"),
  },
  {
    id: "kestrel-analytics",
    title: "Kestrel analytics",
    description: "Dashboards that answer one question each, instead of forty charts nobody reads.",
    media: photo("glass-bars", "Frosted glass bars of different heights on a pale table"),
  },
  {
    id: "fernhill-onboarding",
    title: "Fernhill onboarding",
    description: "A first week that teaches by doing. Activation went from 31% to 54% in two quarters.",
    media: photo("stepping-stones", "Stepping stones across a calm green pond"),
    span: "wide" as const,
  },
  {
    id: "tidewater-brand",
    title: "Tidewater brand refresh",
    description: "A calmer identity for a sailing school: type, colour and a website that books lessons.",
    media: photo("sailcloth", "A white sail against a deep blue sea"),
    span: "wide" as const,
  },
]

const STATS = [
  { value: 10, label: "years designing software" },
  { value: 40, label: "products shipped" },
  { value: 3, label: "design systems built" },
  { value: 12, label: "talks and workshops" },
]

const TESTIMONIALS = [
  { quote: "Mara found the one screen that was confusing everyone and fixed the product around it.", name: "Amara Mensah", role: "Head of Product, Fernhill", image: "/images/people/amara-mensah.webp" },
  { quote: "Engineers asked to keep working with her. That has never happened with a designer before.", name: "Jonas Tamm", role: "CTO, Northpeak", image: "/images/people/jonas-tamm.webp" },
  { quote: "The design system she left us is still the first thing new hires read.", name: "Rhea Sato", role: "COO, Lumio", image: "/images/people/rhea-sato.webp" },
  { quote: "Clear about trade-offs, quick to prototype, and calm when the deadline moved twice.", name: "Kofi Larbi", role: "Engineering Manager, Kestrel", image: "/images/people/kofi-larbi.webp" },
  { quote: "She asked better questions in the first week than we had in a year.", name: "Lena Brandt", role: "Founder, Tidewater", image: "/images/people/lena-brandt.webp" },
  { quote: "Our support tickets about the dashboard dropped by half the month after her redesign shipped.", name: "Tomás Rivera", role: "VP Product, Brightline", image: "/images/people/tomas-rivera.webp" },
]

const QUESTIONS = [
  {
    question: "How does a project start?",
    answer: "With a call about the product and where it is stuck. If I can help, you get a written proposal with scope, timeline and price within three days.",
  },
  {
    question: "What does it cost?",
    answer: "Most projects are a fixed price for a fixed scope, from four weeks up. Ongoing work is billed monthly. The proposal has the number before anything starts.",
  },
  {
    question: "Do you work with our engineers?",
    answer: "Every day. I prototype in code when it helps, review pull requests for the interface, and hand over components, not just pictures.",
  },
  {
    question: "Which time zones?",
    answer: "I work from Lisbon and overlap with teams from San Francisco to Berlin. Calls are in English or Portuguese.",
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
    author: "Mara Okafor",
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
    author: "Mara Okafor",
    authorImage: "/images/people/mara-okafor.webp",
    href: "#",
    cover: "/images/covers/pencils.webp",
  },
  {
    title: "Calm software",
    excerpt: "Interfaces that wait for you, say less, and never make you feel behind.",
    category: "Essay",
    date: "Aug 21, 2026",
    dateTime: "2026-08-21",
    readingTime: "5 min read",
    author: "Mara Okafor",
    authorImage: "/images/people/mara-okafor.webp",
    href: "#",
    cover: "/images/covers/still-water.webp",
  },
]

/**
 * A one-page portfolio for a designer, developer or studio, assembled from FreeUI blocks. Swap in
 * your own project images through the gallery's `media`, then the copy section by section.
 */
export default function Page() {
  return (
    <>
      <NavbarFloating
        brand={{ label: "Mara Okafor", href: "/" }}
        links={NAVIGATION}
        signIn={null}
        cta={{ label: "Get in touch", href: "#contact" }}
      />
      <main>
        <HeroGrid
          announcement={{ label: "Taking on two new projects from March", href: "#contact", badge: "Open" }}
          title="I design calm software for busy teams."
          description="Product designer in Lisbon. For ten years I have turned complicated work into tools people are glad to open, at startups and at teams of a few hundred."
          primaryAction={{ label: "See the work", href: "#work" }}
          secondaryAction={{ label: "How I work", href: "#about" }}
          proof="Previously design lead at Kite"
        />
        <LogoMarquee title="Teams I have designed for" />
        <div id="work" className="scroll-mt-20">
          <BentoGallery
            title="Selected work"
            description="Product design, design systems and the odd brand, from the last five years."
            items={PROJECTS}
          />
        </div>
        <div id="about" className="scroll-mt-20">
          <StatsTicker title="Ten years in numbers" description="Mostly B2B software, some consumer, all of it shipped." stats={STATS} />
          <TestimonialsWall title="Kind words" description="From the people I have worked with." testimonials={TESTIMONIALS} />
          <FaqAccordion
            title="How I work"
            description="What to expect before, during and after a project."
            items={QUESTIONS}
            contact={{ prompt: "Something else?", label: "Ask me", href: "#contact" }}
          />
        </div>
        <div id="writing" className="scroll-mt-20">
          <BlogCards title="Writing" description="Notes on product design, systems and calm software." posts={POSTS} all={null} />
        </div>
        <div id="contact" className="scroll-mt-20">
          <ContactForm
            title="Let's work together"
            description="Tell me about the product and where it is stuck. I reply within two working days."
            channels={[
              { label: "Email", value: "hello@example.com", href: "mailto:hello@example.com" },
              { label: "Based in", value: "Lisbon, working with teams in Europe and the Americas" },
            ]}
            topics={["A new product", "A redesign", "A design system", "Something else"]}
          />
        </div>
      </main>
      <FooterColumns
        brand="Mara Okafor"
        tagline="Product designer in Lisbon."
        columns={[
          { title: "Work", links: [{ label: "Selected work", href: "#work" }, { label: "How I work", href: "#about" }, { label: "Writing", href: "#writing" }] },
          { title: "Elsewhere", links: [{ label: "LinkedIn", href: "#" }, { label: "GitHub", href: "#" }, { label: "Read.cv", href: "#" }] },
          { title: "Contact", links: [{ label: "Email", href: "mailto:hello@example.com" }, { label: "Book a call", href: "#contact" }] },
        ]}
        legal="Mara Okafor. All rights reserved."
      />
    </>
  )
}
