import { Marquee } from "@/registry/freeui/ui/marquee"

export type Testimonial = {
  quote: string
  name: string
  role: string
  /** Photo URL. Without one, or while it loads, the initials are shown. */
  image?: string
}

export interface TestimonialsWallProps {
  title?: string
  description?: string
  testimonials?: Testimonial[]
}

const TESTIMONIALS: Testimonial[] = [
  { quote: "Our last launch had zero status meetings. Everyone just looked at Kite.", name: "Amara Mensah", role: "Head of Product, Fernhill", image: "/images/people/amara-mensah.webp" },
  { quote: "The checklist template alone saved us a week of planning.", name: "Jonas Tamm", role: "PM, Northpeak", image: "/images/people/jonas-tamm.webp" },
  { quote: "It is the first tool our marketing and engineering teams both open every day.", name: "Rhea Sato", role: "COO, Lumio", image: "/images/people/rhea-sato.webp" },
  { quote: "Dates finally mean something. When the timeline moves, it is because the work moved.", name: "Kofi Larbi", role: "Engineering Manager, Kestrel", image: "/images/people/kofi-larbi.webp" },
  { quote: "The drafted changelog is better than the one I used to write at midnight.", name: "Ines Duarte", role: "Founder, Brightline", image: "/images/people/ines-duarte.webp" },
  { quote: "We ran four launches in a quarter without anyone burning out.", name: "Wen Hao", role: "Product Lead, Monolith", image: "/images/people/wen-hao.webp" },
  { quote: "Onboarding a new team took one afternoon.", name: "Sara Lindqvist", role: "Ops, Parallax", image: "/images/people/sara-lindqvist.webp" },
  { quote: "Customers follow our launch page now. Support tickets on launch day dropped by half.", name: "Daniel Okafor", role: "Head of Support, Tidewater", image: "/images/people/daniel-okafor.webp" },
  { quote: "Calm is the right word. Launch day felt like a normal Tuesday.", name: "Priya Raman", role: "CTO, Fernhill", image: "/images/people/priya-raman.webp" },
]

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
}

function Card({ testimonial }: { testimonial: Testimonial }) {
  return (
    <figure className="flex w-full flex-col gap-4 rounded-2xl border bg-card p-5 shadow-xs">
      <blockquote className="text-pretty">“{testimonial.quote}”</blockquote>
      <figcaption className="flex items-center gap-3">
        <span
          className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-xs font-semibold"
          aria-hidden
        >
          {initials(testimonial.name)}
          {testimonial.image ? (
            <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${testimonial.image}")` }} />
          ) : null}
        </span>
        <span className="flex flex-col text-sm">
          <span className="font-medium">{testimonial.name}</span>
          <span className="text-muted-foreground">{testimonial.role}</span>
        </span>
      </figcaption>
    </figure>
  )
}

/**
 * Columns of testimonials drifting at different speeds. Pauses on hover so people can read.
 */
export function TestimonialsWall({
  title = "Teams that stopped dreading launch day",
  description = "Product, marketing and support teams plan their launches in Kite.",
  testimonials = TESTIMONIALS,
}: TestimonialsWallProps) {
  const columns = [0, 1, 2].map((column) => testimonials.filter((_, i) => i % 3 === column))

  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
          <p className="mt-4 text-lg text-muted-foreground">{description}</p>
        </div>
        <div className="mt-12 grid h-144 gap-4 overflow-hidden md:grid-cols-2 lg:grid-cols-3">
          {/* Phones get one column with every testimonial. */}
          <Marquee vertical pauseOnHover repeat={2} duration={70} className="md:hidden">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.name} testimonial={testimonial} />
            ))}
          </Marquee>
          {columns.map((items, i) => (
            <Marquee
              key={i}
              vertical
              pauseOnHover
              reverse={i === 1}
              repeat={3}
              duration={40 + i * 8}
              className={i === 2 ? "hidden lg:flex" : "hidden md:flex"}
            >
              {items.map((testimonial) => (
                <Card key={testimonial.name} testimonial={testimonial} />
              ))}
            </Marquee>
          ))}
        </div>
      </div>
    </section>
  )
}
