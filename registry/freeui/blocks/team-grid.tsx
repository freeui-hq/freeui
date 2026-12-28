export type TeamMember = {
  name: string
  role: string
  bio?: string
  location?: string
  /** Photo URL. Without one, or while it loads, the initials are shown on a tint of the theme colour. */
  image?: string
  href?: string
}

export interface TeamGridProps {
  title?: string
  description?: string
  members?: TeamMember[]
  /** A last tile for open roles. Pass null to hide it. */
  hiring?: { title: string; description: string; label: string; href: string } | null
}

// A sample team for a made-up product, shown as initials: give the real team their own photos.
const MEMBERS: TeamMember[] = [
  { name: "Lena Okafor", role: "Co-founder, CEO", bio: "Ran launches at two startups before deciding there had to be a calmer way.", location: "Lagos" },
  { name: "Mateo Ruiz", role: "Co-founder, engineering", bio: "Builds the timeline, and believes every date picker can be better.", location: "Valencia" },
  { name: "Hana Kim", role: "Design", bio: "Draws the product, and most of our own launch pages.", location: "Seoul" },
  { name: "Tomás Silva", role: "Engineering", bio: "Makes the sync with GitHub, Linear and Jira feel instant.", location: "Porto" },
  { name: "Freya Holm", role: "Customer success", bio: "Talks to teams before and after every big launch.", location: "Copenhagen" },
  { name: "Yusuf Demir", role: "Engineering", bio: "Keeps Kite fast for launches with thousands of tasks.", location: "Istanbul" },
  { name: "Nina Petrova", role: "Marketing", bio: "Launches Kite with Kite, every two weeks.", location: "Sofia" },
]

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

/**
 * The people behind the product: a portrait or initials, a name, a role and a line each,
 * ending with a tile for open roles.
 */
export function TeamGrid({
  title = "The people behind Kite",
  description = "A small team across nine time zones. Most of us have planned a launch that went sideways, which is why we build this.",
  members = MEMBERS,
  hiring = {
    title: "We're hiring",
    description: "Two engineering roles and one in design, fully remote.",
    label: "See open roles",
    href: "#",
  },
}: TeamGridProps) {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">{title}</h2>
          <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p>
        </div>

        <ul className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {members.map((member, index) => (
            <li key={member.name} className="flex flex-col">
              <span
                aria-hidden
                className="relative grid size-16 place-items-center overflow-hidden rounded-full text-lg font-medium text-black/80"
                style={{
                  background: `oklch(from var(--primary) 0.83 calc(c * 0.4) calc(h + ${(index * 47) % 360}))`,
                }}
              >
                {initials(member.name)}
                {member.image ? (
                  <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${member.image}")` }} />
                ) : null}
              </span>
              <p className="mt-5 font-medium">
                {member.href ? (
                  <a
                    href={member.href}
                    className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {member.name}
                  </a>
                ) : (
                  member.name
                )}
              </p>
              <p className="text-sm text-muted-foreground">{member.role}</p>
              {member.bio ? <p className="mt-3 text-sm leading-relaxed text-pretty">{member.bio}</p> : null}
              {member.location ? <p className="mt-2 text-xs text-muted-foreground">{member.location}</p> : null}
            </li>
          ))}

          {hiring ? (
            <li className="flex flex-col justify-between gap-6 rounded-2xl border border-dashed p-5">
              <div>
                <p className="font-medium">{hiring.title}</p>
                <p className="mt-2 text-sm text-pretty text-muted-foreground">{hiring.description}</p>
              </div>
              <a
                href={hiring.href}
                className="inline-flex h-9 w-fit items-center rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-4 text-sm font-medium text-primary-foreground  transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {hiring.label}
              </a>
            </li>
          ) : null}
        </ul>
      </div>
    </section>
  )
}
