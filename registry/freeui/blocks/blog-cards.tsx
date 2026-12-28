export type BlogPost = {
  title: string
  excerpt: string
  category: string
  /** As people read it, e.g. "Dec 1, 2026". */
  date: string
  /** Machine-readable, e.g. "2026-12-01". */
  dateTime: string
  readingTime: string
  author: string
  /** Photo of the author. Without one, or while it loads, the initials are shown. */
  authorImage?: string
  href: string
  /** Cover image URL. Without one, or while it loads, a cover is drawn from the theme colour. */
  cover?: string
}

export interface BlogCardsProps {
  title?: string
  description?: string
  posts?: BlogPost[]
  /** Link to every post. Pass null to hide it. */
  all?: { label: string; href: string } | null
}

const POSTS: BlogPost[] = [
  {
    title: "How we launch Kite every two weeks",
    excerpt: "The checklist, the timeline and the one meeting we kept. What a release looks like from the inside, with the templates we use.",
    category: "Inside Kite",
    date: "Dec 1, 2026",
    dateTime: "2026-12-01",
    readingTime: "6 min read",
    author: "Nina Petrova",
    authorImage: "/images/people/nina-petrova.webp",
    href: "#",
    cover: "/images/covers/kite-fabric.webp",
  },
  {
    title: "The launch checklist we wish we had in 2019",
    excerpt: "Forty-one tasks, grouped by week, with the reason each one exists. Copy it, cut what you do not need, and keep the dates honest.",
    category: "Guides",
    date: "Nov 20, 2026",
    dateTime: "2026-11-20",
    readingTime: "9 min read",
    author: "Lena Okafor",
    authorImage: "/images/people/lena-okafor.webp",
    href: "#",
    cover: "/images/covers/index-cards.webp",
  },
  {
    title: "Writing a changelog people actually read",
    excerpt: "Lead with what changed for the reader, not what changed in the code. Six patterns from the changelogs we admire most.",
    category: "Writing",
    date: "Nov 12, 2026",
    dateTime: "2026-11-12",
    readingTime: "5 min read",
    author: "Hana Kim",
    authorImage: "/images/people/hana-kim.webp",
    href: "#",
    cover: "/images/covers/notebook.webp",
  },
]

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

/** A cover drawn from the theme colour: a soft gradient, a grid and one large shape. */
function DrawnCover({ index }: { index: number }) {
  const shift = (index * 70) % 360
  return (
    <div
      className="absolute inset-0"
      style={{
        background: `linear-gradient(140deg, oklch(from var(--primary) calc(l + 0.33) calc(c * 0.32) calc(h + ${shift})), oklch(from var(--primary) calc(l + 0.16) calc(c * 0.62) calc(h + ${shift + 35})))`,
      }}
    >
      <div className="absolute inset-0 [background-image:linear-gradient(to_right,color-mix(in_oklch,var(--background)_45%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklch,var(--background)_45%,transparent)_1px,transparent_1px)] [background-size:28px_28px]" />
      <div
        className={
          index % 3 === 0
            ? "absolute -right-10 -bottom-14 size-48 rounded-full bg-background/35"
            : index % 3 === 1
              ? "absolute right-8 -bottom-10 size-40 rotate-45 rounded-3xl bg-background/35"
              : "absolute -right-6 top-6 h-24 w-48 rounded-full bg-background/35"
        }
      />
    </div>
  )
}

/**
 * The latest posts from a blog as cards: a cover, the category, the date and reading time,
 * the title, a short excerpt and the author.
 */
export function BlogCards({
  title = "From the Kite blog",
  description = "Notes on planning launches, writing about them and what we learn shipping our own.",
  posts = POSTS,
  all = { label: "All posts", href: "#" },
}: BlogCardsProps) {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">{title}</h2>
            <p className="mt-3 text-lg text-pretty text-muted-foreground">{description}</p>
          </div>
          {all ? (
            <a
              href={all.href}
              className="inline-flex h-9 w-fit shrink-0 items-center rounded-full border bg-background px-4 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {all.label}
            </a>
          ) : null}
        </div>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {posts.map((post, index) => (
            <li key={post.href + post.title}>
              <a
                href={post.href}
                className="group flex h-full flex-col rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border">
                  <div className="absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transition-none">
                    <DrawnCover index={index} />
                    {post.cover ? (
                      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${post.cover}")` }} />
                    ) : null}
                  </div>
                  <span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium shadow-xs backdrop-blur">
                    {post.category}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                  <time dateTime={post.dateTime}>{post.date}</time>
                  <span>{post.readingTime}</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold tracking-tight text-balance underline-offset-4 group-hover:underline">
                  {post.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-pretty text-muted-foreground">{post.excerpt}</p>
                <div className="mt-auto flex items-center gap-2 pt-5 text-sm">
                  <span
                    aria-hidden
                    className="relative grid size-7 place-items-center overflow-hidden rounded-full text-[0.625rem] font-semibold text-black/80"
                    style={{ background: `oklch(from var(--primary) 0.83 calc(c * 0.4) calc(h + ${(index * 70) % 360}))` }}
                  >
                    {initials(post.author)}
                    {post.authorImage ? (
                      <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${post.authorImage}")` }} />
                    ) : null}
                  </span>
                  {post.author}
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
