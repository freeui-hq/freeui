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

/** A project cover drawn from the theme colour, turned by `hue` so each project has its own. */
function Cover({ hue, shape }: { hue: number; shape: "rings" | "bars" | "grid" | "wave" | "tiles" | "orbit" }) {
  const tint = (l: number, c: number) => `oklch(from var(--primary) ${l} calc(c * ${c}) calc(h + ${hue}))`
  return (
    <div
      className="relative size-full overflow-hidden"
      style={{ background: `linear-gradient(135deg, ${tint(0.92, 0.35)}, ${tint(0.72, 0.9)})` }}
    >
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden className="absolute inset-0 size-full">
        {shape === "rings" &&
          [60, 100, 140].map((r) => (
            <circle key={r} cx="280" cy="190" r={r} fill="none" stroke="white" strokeOpacity="0.45" strokeWidth="2" />
          ))}
        {shape === "bars" &&
          [40, 90, 60, 130, 100, 160].map((h, i) => (
            <rect key={i} x={70 + i * 46} y={250 - h} width="28" height={h} rx="6" fill="white" fillOpacity="0.55" />
          ))}
        {shape === "grid" &&
          Array.from({ length: 24 }, (_, i) => (
            <rect key={i} x={60 + (i % 6) * 48} y={60 + Math.floor(i / 6) * 48} width="36" height="36" rx="8" fill="white" fillOpacity={i % 5 === 0 ? 0.85 : 0.35} />
          ))}
        {shape === "wave" && (
          <path d="M0 200 C 80 140, 160 260, 240 200 S 360 140, 400 190 V300 H0 Z" fill="white" fillOpacity="0.45" />
        )}
        {shape === "tiles" && (
          <g fill="white" fillOpacity="0.6">
            <rect x="90" y="70" width="220" height="150" rx="16" />
            <rect x="110" y="95" width="90" height="12" rx="6" fill={tint(0.6, 1)} />
            <rect x="110" y="120" width="160" height="10" rx="5" fillOpacity="0.9" />
          </g>
        )}
        {shape === "orbit" && (
          <g>
            <circle cx="200" cy="150" r="46" fill="white" fillOpacity="0.7" />
            <ellipse cx="200" cy="150" rx="140" ry="48" fill="none" stroke="white" strokeOpacity="0.6" strokeWidth="2" />
            <circle cx="330" cy="140" r="10" fill="white" />
          </g>
        )}
      </svg>
    </div>
  )
}

// In this order the spans fill four columns, and two, with no gaps.
const PROJECTS = [
  {
    id: "kite-timeline",
    title: "Kite: one timeline for every launch",
    description: "Lead designer for Kite 3. Every launch in a workspace on one timeline, from first sketch to the release in six months.",
    media: <Cover hue={0} shape="bars" />,
    span: "large" as const,
  },
  {
    id: "lumio-system",
    title: "Lumio design system",
    description: "Tokens, 60 components and the docs that keep four product teams consistent.",
    media: <Cover hue={-60} shape="grid" />,
    span: "tall" as const,
  },
  {
    id: "northpeak-mobile",
    title: "Northpeak mobile",
    description: "The field app for crews without signal: offline first, readable in sunlight.",
    media: <Cover hue={60} shape="tiles" />,
  },
  {
    id: "kestrel-analytics",
    title: "Kestrel analytics",
    description: "Dashboards that answer one question each, instead of forty charts nobody reads.",
    media: <Cover hue={-120} shape="rings" />,
  },
  {
    id: "fernhill-onboarding",
    title: "Fernhill onboarding",
    description: "A first week that teaches by doing. Activation went from 31% to 54% in two quarters.",
    media: <Cover hue={140} shape="wave" />,
    span: "wide" as const,
  },
  {
    id: "tidewater-brand",
    title: "Tidewater brand refresh",
    description: "A calmer identity for a sailing school: type, colour and a website that books lessons.",
    media: <Cover hue={180} shape="orbit" />,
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
  { quote: "Mara found the one screen that was confusing everyone and fixed the product around it.", name: "Amara Mensah", role: "Head of Product, Fernhill" },
  { quote: "Engineers asked to keep working with her. That has never happened with a designer before.", name: "Jonas Tamm", role: "CTO, Northpeak" },
  { quote: "The design system she left us is still the first thing new hires read.", name: "Rhea Sato", role: "COO, Lumio" },
  { quote: "Clear about trade-offs, quick to prototype, and calm when the deadline moved twice.", name: "Kofi Larbi", role: "Engineering Manager, Kestrel" },
  { quote: "She asked better questions in the first week than we had in a year.", name: "Lena Brandt", role: "Founder, Tidewater" },
  { quote: "Our support tickets about the dashboard dropped by half the month after her redesign shipped.", name: "Tomás Rivera", role: "VP Product, Brightline" },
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
    href: "#",
  },
  {
    title: "What a design system is for",
    excerpt: "Not consistency for its own sake: fewer decisions per screen, so teams spend them where it matters.",
    category: "Systems",
    date: "Oct 3, 2026",
    dateTime: "2026-10-03",
    readingTime: "8 min read",
    author: "Mara Okafor",
    href: "#",
  },
  {
    title: "Calm software",
    excerpt: "Interfaces that wait for you, say less, and never make you feel behind.",
    category: "Essay",
    date: "Aug 21, 2026",
    dateTime: "2026-08-21",
    readingTime: "5 min read",
    author: "Mara Okafor",
    href: "#",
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
