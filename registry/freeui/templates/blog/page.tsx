import { BlogCards, type BlogPost } from "@/registry/freeui/blocks/blog-cards"
import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"
import { NewsletterSignup } from "@/registry/freeui/blocks/newsletter-signup"

export const metadata = {
  title: "Kite blog",
  description: "How we plan launches, write about them and ship our own, from the people who build Kite.",
}

const NAVIGATION = [
  { label: "Features", href: "/#features" },
  { label: "Customers", href: "/#customers" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Blog", href: "/blog" },
]

// Newest first. Only the first post has a page so far, so the other cards lead back here.
const POSTS: BlogPost[] = [
  {
    title: "How we launch Kite every two weeks",
    excerpt:
      "The checklist, the timeline and the one meeting we kept. What a release looks like from the inside, with the templates we use.",
    category: "Inside Kite",
    date: "Dec 1, 2026",
    dateTime: "2026-12-01",
    readingTime: "6 min read",
    author: "Nina Petrova",
    authorImage: "/images/people/nina-petrova.webp",
    href: "/blog/how-we-launch-kite",
    cover: "/images/covers/kite-fabric.webp",
  },
  {
    title: "The launch checklist we wish we had in 2019",
    excerpt:
      "Forty-one tasks, grouped by week, with the reason each one exists. Copy it, cut what you do not need, and keep the dates honest.",
    category: "Guides",
    date: "Nov 20, 2026",
    dateTime: "2026-11-20",
    readingTime: "9 min read",
    author: "Lena Okafor",
    authorImage: "/images/people/lena-okafor.webp",
    href: "/blog",
    cover: "/images/covers/index-cards.webp",
  },
  {
    title: "Writing a changelog people actually read",
    excerpt:
      "Lead with what changed for the reader, not what changed in the code. Six patterns from the changelogs we admire most.",
    category: "Writing",
    date: "Nov 12, 2026",
    dateTime: "2026-11-12",
    readingTime: "5 min read",
    author: "Hana Kim",
    authorImage: "/images/people/hana-kim.webp",
    href: "/blog",
    cover: "/images/covers/notebook.webp",
  },
  {
    title: "What 400 launches taught us about picking a date",
    excerpt:
      "Tuesdays beat Fridays, and a launch that moved once usually moved again. What our customers' launch history says, and what it does not.",
    category: "Research",
    date: "Oct 29, 2026",
    dateTime: "2026-10-29",
    readingTime: "7 min read",
    author: "Mateo Ruiz",
    authorImage: "/images/people/mateo-ruiz.webp",
    href: "/blog",
    cover: "/images/covers/glass-bars.webp",
  },
  {
    title: "Feature flags for people who do not write code",
    excerpt:
      "A flag lets a finished feature wait for launch day. How marketing, support and sales can use them without asking an engineer.",
    category: "Guides",
    date: "Oct 15, 2026",
    dateTime: "2026-10-15",
    readingTime: "4 min read",
    author: "Tomas Silva",
    authorImage: "/images/people/tomas-silva.webp",
    href: "/blog",
    cover: "/images/covers/stepping-stones.webp",
  },
  {
    title: "Our first launch, and the eleven things that went wrong",
    excerpt:
      "The pricing page went live a day early and the email went out a day late. Every mistake from our first launch, and the checklist item it became.",
    category: "Inside Kite",
    date: "Oct 1, 2026",
    dateTime: "2026-10-01",
    readingTime: "8 min read",
    author: "Freya Holm",
    authorImage: "/images/people/freya-holm.webp",
    href: "/blog",
    cover: "/images/covers/seedling.webp",
  },
]

/**
 * The index of a product blog: a short header, every post as a card, newest first, and new posts by
 * email. It installs at app/blog/page.tsx, with one post at app/blog/how-we-launch-kite.
 */
export default function BlogPage() {
  return (
    <>
      <NavbarFloating
        brand={{ label: "Kite", href: "/" }}
        links={NAVIGATION}
        cta={{ label: "Start for free", href: "/#pricing" }}
      />
      <main>
        <header className="mx-auto max-w-6xl px-6 pt-16 sm:pt-24">
          <h1 className="text-4xl font-medium tracking-[-0.035em] text-balance sm:text-5xl">The Kite blog</h1>
          <p className="mt-4 max-w-2xl text-lg text-pretty text-muted-foreground">
            How we plan launches, write about them and ship our own, from the people who build Kite.
          </p>
        </header>
        <BlogCards
          title="All posts"
          description="Guides, research and stories from inside Kite, newest first."
          posts={POSTS}
          all={null}
        />
        <NewsletterSignup
          title="New posts by email"
          description="One short email when a post goes up, about twice a month. No sales pitch, just the writing."
          successDescription="The next post arrives the day it goes up."
          note="About two emails a month. Unsubscribe in one click."
          issues={null}
          className="border-t bg-muted/40"
        />
      </main>
      <FooterColumns />
    </>
  )
}
