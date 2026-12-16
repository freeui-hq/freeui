// Pages made of blocks, top to bottom. Rendered into llms.txt, the agent skill and /docs#recipes.
// The registry build fails if a recipe names a block or template the catalogue does not have.

export type PageRecipe = {
  /** kebab-case; the anchor on /docs is recipe-<id>. */
  id: string
  title: string
  /** What the page is for, in one sentence. */
  description: string
  /** Blocks by install name, top to bottom. Proof blocks keep their place but go in only with the real thing. */
  blocks: string[]
  /** Props a block needs on this page, written as JSX, where its defaults do not suit it. */
  props?: Record<string, string>
  /** Components that go with them, by install name. */
  components?: string[]
  /** A template that already is this page, when there is one. */
  template?: string
  /** What to change first. */
  notes: string
}

/**
 * Blocks that show proof, and what each needs before it goes on a page. Invented logos, figures and
 * quotes are what make a page read as generated, so without the real thing the block stays out.
 */
export const proofBlocks: Record<string, string> = {
  "customers-sentence": "customers who agreed to be named",
  "logo-marquee": "logos of customers who agreed to be named",
  "stats-row": "figures you can back up",
  "stats-ticker": "figures you can back up",
  "testimonial-quote": "a quote from a named person who agreed to be quoted",
  "testimonials-wall": "quotes from named people who agreed to be quoted",
}

export const isProof = (block: string) => Object.hasOwn(proofBlocks, block)

/** What one install command adds: every block but the proof, which waits for the real thing. */
export const installNames = (recipe: PageRecipe) => [
  ...recipe.blocks.filter((block) => !isProof(block)),
  ...(recipe.components ?? []),
]

export const recipes: PageRecipe[] = [
  {
    id: "product-landing",
    title: "Product landing page",
    description: "The home page of a software product: what it is, proof, pricing and answers.",
    blocks: [
      "navbar-floating",
      "hero-showcase",
      "customers-sentence",
      "features-list",
      "testimonial-quote",
      "pricing-toggle",
      "faq-accordion",
      "cta-plain",
      "footer-columns",
    ],
    props: { "hero-showcase": 'align="start"' },
    template: "saas-landing",
    notes:
      "Put a real screenshot of your product inside Hero Showcase (its children): the product is the argument, so it goes where a generated page puts decoration. Then replace the copy section by section. Features List says what the product does in words; once you have a screenshot for each feature, Features with Tabs can show them.",
  },
  {
    id: "ai-product",
    title: "AI product page",
    description: "The home page of an AI product, where trying a prompt is the pitch.",
    blocks: [
      "navbar-floating",
      "hero-prompt",
      "customers-sentence",
      "features-tabs",
      "testimonial-quote",
      "pricing-toggle",
      "faq-accordion",
      "cta-plain",
      "footer-columns",
    ],
    props: { "hero-prompt": 'align="start"' },
    template: "ai-product",
    notes: "Give Hero Prompt an action URL or an onSubmit handler so the prompt reaches your product, and write its examples and suggestions from what your users really ask. Keep the FAQ's questions about data and approvals.",
  },
  {
    id: "mobile-app",
    title: "Mobile app",
    description: "The site of an iPhone and Android app, where the next step is installing it.",
    blocks: [
      "navbar-floating",
      "app-showcase",
      "scroll-story",
      "features-tabs",
      "testimonials-wall",
      "faq-accordion",
      "cta-plain",
      "footer-columns",
    ],
    template: "mobile-app",
    notes:
      "Start from the template and put your store links in APP_STORE and GOOGLE_PLAY at the top of app/page.tsx; the hero and the closing call to action share them, as two equal actions. The phone screens and feature pictures are drawn in code, so swap each for a screenshot of your app. Scroll Story carries the five features with a pinned picture beside each; Features with Tabs fits three tabs on a phone, so it holds the setup steps.",
  },
  {
    id: "event",
    title: "Event or conference",
    description: "The site of a conference or launch event: who speaks, when and where, and how to get a ticket.",
    blocks: [
      "navbar-floating",
      "hero-statement",
      "team-grid",
      "event-schedule",
      "comparison-table",
      "faq-accordion",
      "cta-plain",
      "footer-columns",
    ],
    template: "event",
    notes:
      "Start from the template. Its sessions live in one list of days at the top of app/page.tsx, and the speakers and the facts under the event's name are worked out from that list, so edit the sessions first. The name is the statement, set as large as a poster, with when, where and the programme in its facts. Tickets use Comparison Table so each tier lists what it includes; point the ticket links at your checkout.",
  },
  {
    id: "ai-chat-app",
    title: "AI chat app",
    description: "The working screen of an AI assistant: past chats, the conversation and the box for the next question.",
    blocks: ["chat-thread", "prompt-composer"],
    template: "ai-chat",
    notes:
      "Start from the template, which writes app/chat/page.tsx and keeps your home page. Replace its answer() generator with a call to your model that yields text as it streams, and end thinking in the same update that adds the reply. For one answer with sources instead of a conversation, use AI Answer; for an agent's progress, Agent Steps.",
  },
  {
    id: "finance-dashboard",
    title: "Finance dashboard",
    description: "A signed-in app for one person's money: balances, cash flow, spending, budgets, bills and investments.",
    blocks: [
      "dashboard-shell",
      "stat-cards",
      "cash-flow-chart",
      "spending-breakdown",
      "transactions-table",
      "upcoming-bills",
      "budget-progress",
      "watchlist",
      "accounts-overview",
      "portfolio-performance",
      "holdings-table",
    ],
    notes:
      "For a whole app, start from Halcyon on the Templates page instead, a project of its own that is built with FreeUI. To add a dashboard to an app you have, put Dashboard Shell in a layout and the other blocks on its pages. Work every figure out from one list of transactions, so the pages agree, and pass currency and locale to the blocks for money that is not US dollars.",
  },
  {
    id: "content-workspace",
    title: "Content workspace",
    description:
      "A signed-in app where drafts, an AI's or a person's, are checked against their sources, approved and scheduled.",
    blocks: ["dashboard-shell", "review-queue", "event-calendar"],
    components: ["data-table", "filter-bar", "status-badge", "citation-editor", "text-diff", "stepper"],
    notes:
      "Put Dashboard Shell in a layout, with the project to switch in its navHeader. The approval page is Review Queue: hand it the drafts sentence by sentence, with the sources each rests on, and take one out of the list once it is approved. The schedule is Event Calendar, with onEventMove saving the new time. For the list of everything, put Filter Bar over a Data Table, with onSelectedChange to approve several at once and Status Badge in a column. A draft's own page is Citation Editor, and its history Text Diff. Stepper sets a new project up.",
  },
  {
    id: "portfolio",
    title: "Portfolio",
    description: "A personal or studio site that shows the work and starts a conversation.",
    blocks: [
      "navbar-plain",
      "hero-statement",
      "work-grid",
      "features-list",
      "testimonial-quote",
      "blog-cards",
      "contact-form",
      "footer-columns",
    ],
    template: "portfolio",
    notes:
      "The work is the proof here: put real projects in Work Grid, the best first, each linking to where its story is told. Use Features List for how you work: process, price and time zones. A quote goes in only from a client who agreed. For a studio with a page for each project, the Studio recipe below.",
  },
  {
    id: "studio",
    title: "Studio or agency",
    description: "The site of a design studio, an agency or a freelancer, where the work does the talking.",
    blocks: ["hero-statement", "work-grid", "services-list", "case-study"],
    template: "studio",
    notes:
      "Start from the template and put your projects in app/work/projects.ts. Case Study has a page of its own for each project, not a place on the home page. To have a picture grow from the grid into its case study, give Work Grid and Case Study the same ids, pass both morph and link={Link}, and wrap what each page returns in Page Transition.",
  },
  {
    id: "waitlist",
    title: "Waitlist page",
    description: "A page for a product that is not out yet: one promise and one email field.",
    blocks: ["navbar-floating", "hero-grid", "waitlist-signup", "faq-accordion", "footer-columns"],
    notes:
      "Point the hero's main action at the sign-up section and connect Waitlist Sign-up's onJoin to your mailing list. Pass the real number of people waiting as its count once there is one worth showing; until then it stays hidden. Drop navbar links to pages you do not have yet.",
  },
  {
    id: "pricing",
    title: "Pricing page",
    description: "A page that answers what it costs and what each plan includes.",
    blocks: ["navbar-floating", "pricing-toggle", "comparison-table", "customers-sentence", "faq-accordion", "cta-plain", "footer-columns"],
    notes: "Set Comparison Table's stickyTop to the navbar's height, and write the FAQ about billing: trials, refunds, seats and invoices.",
  },
  {
    id: "about",
    title: "About page",
    description: "Who is behind the product, and why they built it.",
    blocks: ["navbar-plain", "hero-statement", "stats-row", "team-grid", "testimonial-quote", "cta-plain", "footer-columns"],
    notes:
      "Say the company's reason to exist in one sentence, the statement of Hero with Statement, with facts under it such as where you are and how many. Put the real team in Team Grid: their own photos, or their initials until you have photos.",
  },
  {
    id: "sign-in",
    title: "Sign-in page",
    description: "Passwordless sign-in: an email, a one-time code, then into the product.",
    blocks: ["sign-in-card"],
    notes: "Put it at app/sign-in/page.tsx with nothing else on the page. Connect onSendCode and onVerify to your auth provider and redirect in onSignedIn.",
  },
  {
    id: "contact",
    title: "Contact page",
    description: "A form for questions, with the answers people need before they write.",
    blocks: ["navbar-floating", "contact-form", "faq-accordion", "footer-columns"],
    notes: "Connect Contact Form's onSend to your inbox or helpdesk from a client component, and use the FAQ for the questions that would otherwise arrive by email.",
  },
  {
    id: "blog",
    title: "Blog index",
    description: "A list of posts with their pictures, dates and authors.",
    blocks: ["navbar-floating", "blog-cards", "newsletter-signup", "footer-columns"],
    template: "blog",
    notes: "Map your posts to Blog Cards' posts prop, newest first, and connect Newsletter Sign-up's onSubscribe to your mailing list. The Blog template writes this page and a post page.",
  },
  {
    id: "blog-post",
    title: "Blog post",
    description: "One post with reading typography, a table of contents that follows the reader, and more posts after it.",
    blocks: ["navbar-floating", "article", "blog-cards", "newsletter-signup", "footer-columns"],
    template: "blog",
    notes:
      "Pass the post's body to Article as children, plain HTML or MDX; the contents list is built from its h2 and h3 headings. For a reading bar, also install `scroll-progress`, give Article an id and pass that id to Scroll Progress as target, so the bar fills through the article rather than the whole page. Blog Cards with the other posts goes under it.",
  },
  {
    id: "changelog",
    title: "Changelog page",
    description: "Every release in order, so customers can see the product move.",
    blocks: ["navbar-floating", "changelog-timeline", "newsletter-signup", "footer-columns"],
    template: "changelog-page",
    notes: "Write each entry for customers: what they can do now, not what the code changed.",
  },
  {
    id: "docs",
    title: "Docs",
    description: "Documentation pages with a sidebar, search and an on-this-page list.",
    blocks: ["docs-shell"],
    template: "docs-site",
    notes: "Start from the template: the shell goes in app/docs/layout.tsx with current from usePathname, and each page is plain JSX with ids on its h2 and h3 headings.",
  },
  {
    id: "not-found",
    title: "Not-found page",
    description: "The page for a missing address, with a way back.",
    blocks: ["navbar-floating", "not-found-scramble", "footer-columns"],
    notes: "In Next.js this is app/not-found.tsx. List the pages people most often look for.",
  },
  {
    id: "restaurant",
    title: "Restaurant",
    description: "The site of a restaurant, a café or a bar: the room, the food, the menu and how to come.",
    blocks: ["navbar-plain", "hero-photo", "image-split", "menu-list", "photo-band", "visit-details", "cta-photo", "footer-columns"],
    template: "restaurant",
    notes:
      "Photos carry this page, so start with yours: the room for Hero with Photo, with an evening one for dark mode, and the food and kitchen for Image Split. Without good photos of your own, the coastal-kitchen set is free to use. Then put the menu in as text and the hours as people say them.",
  },
  {
    id: "stay",
    title: "Stay",
    description: "The site of cabins, a guest house or a small hotel: the place, the rooms, what is included and booking.",
    blocks: ["navbar-plain", "hero-photo", "photo-cards", "image-split", "photo-band", "faq-accordion", "cta-photo", "footer-columns"],
    template: "stay",
    notes:
      "Use a photo of the place itself for Hero with Photo, not a room. Each room is a card with who it sleeps, its size and its price. Answer the questions guests ask by email in the FAQ. The pine-cabins set is free to use until you have your own photos.",
  },
  {
    id: "homes",
    title: "Homes for sale",
    description: "The site of a small development or a single home: the facts first, the homes, how they are built and viewings.",
    blocks: ["navbar-plain", "hero-editorial", "photo-cards", "process-tiles", "photo-band", "image-split", "visit-details", "faq-accordion", "footer-columns"],
    template: "homes",
    notes:
      "Lead with the facts buyers look for in Hero with Editorial Photo: how many homes, their size and when they are ready. Mark each home's card as for sale or sold, and never show a price you would not accept. Say in the footer what the pictures show.",
  },
  {
    id: "maker",
    title: "Maker or outdoor brand",
    description: "The home page of a small brand that makes things: the products where they are used, how they are made, and the range.",
    blocks: ["navbar-plain", "hero-photo", "photo-cards", "process-tiles", "photo-band", "image-split", "cta-plain", "footer-columns"],
    template: "outdoor-shop",
    notes:
      "Show the products where they are used in Hero with Photo, and on a plain wall in Photo Cards. Process Tiles tells how they are made in three steps. Link the cards to your shop; the checkout stays on its own platform.",
  },
]
