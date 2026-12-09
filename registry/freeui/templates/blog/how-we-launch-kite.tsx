import { Article } from "@/registry/freeui/blocks/article"
import { BlogCards, type BlogPost } from "@/registry/freeui/blocks/blog-cards"
import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"
import { NewsletterSignup } from "@/registry/freeui/blocks/newsletter-signup"
import { ScrollProgress } from "@/registry/freeui/ui/scroll-progress"

export const metadata = {
  title: "How we launch Kite every two weeks",
  description:
    "The checklist, the timeline and the one meeting we kept. What a release looks like from the inside, with the templates we use.",
}

const NAVIGATION = [
  { label: "Features", href: "/#features" },
  { label: "Customers", href: "/#customers" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Blog", href: "/blog" },
]

// The three posts before this one. They have no pages yet, so their cards lead to the index.
const MORE: BlogPost[] = [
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
]

/**
 * One post on the blog: the article with a table of contents that follows the reader, a reading
 * progress bar, three more posts and new posts by email. It installs at
 * app/blog/how-we-launch-kite/page.tsx and shows Article's sample post. For your next post, copy this
 * folder, name it after the post, pass Article its title, author, date and cover with the body as
 * children, and add its card to POSTS in the index.
 */
export default function BlogPostPage() {
  return (
    <>
      <NavbarFloating
        brand={{ label: "Kite", href: "/" }}
        links={NAVIGATION}
        cta={{ label: "Start for free", href: "/#pricing" }}
      />
      {/* Runs along the top edge, in the gap above the navbar's pill. */}
      <ScrollProgress target="post" />
      <main>
        <Article id="post" backHref="/blog" />
        <BlogCards
          title="Keep reading"
          description="More on planning launches, writing about them and shipping our own."
          posts={MORE}
          all={{ label: "All posts", href: "/blog" }}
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
