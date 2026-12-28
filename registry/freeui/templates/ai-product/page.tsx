import { CtaPlain } from "@/registry/freeui/blocks/cta-plain"
import { FaqAccordion } from "@/registry/freeui/blocks/faq-accordion"
import { FeaturesTabs } from "@/registry/freeui/blocks/features-tabs"
import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { HeroPrompt } from "@/registry/freeui/blocks/hero-prompt"
import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"
import { PricingToggle, type PricingTier } from "@/registry/freeui/blocks/pricing-toggle"

export const metadata = {
  title: "Kite Assistant: describe a launch, get the plan",
  description:
    "Kite Assistant turns one sentence into a launch checklist, a timeline and the announcement, written the way your team already works.",
}

const NAVIGATION = [
  { label: "How it works", href: "#how" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
]

const card = "w-full max-w-sm rounded-xl border bg-card p-4 text-sm text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30"

function DraftVisual() {
  const tasks = [
    { task: "Final QA pass", owner: "RS", due: "Fri" },
    { task: "Blog post draft", owner: "AM", due: "Mon" },
    { task: "Changelog entry", owner: "AM", due: "Mon" },
    { task: "Ship and announce", owner: "KL", due: "Tue" },
  ]
  return (
    <div className={card}>
      <p className="rounded-lg bg-muted px-3 py-2 text-muted-foreground">Launch dark mode next Tuesday with a blog post</p>
      <ul className="mt-2 flex flex-col divide-y">
        {tasks.map(({ task, owner, due }) => (
          <li key={task} className="flex items-center gap-3 py-2">
            <span className="size-4 shrink-0 rounded border" />
            <span className="flex-1">{task}</span>
            <span className="grid size-6 place-items-center rounded-full bg-accent text-xs font-medium text-accent-foreground">
              {owner}
            </span>
            <span className="w-8 text-right text-xs text-muted-foreground">{due}</span>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-xs text-muted-foreground">Drafted in 1.4 seconds</p>
    </div>
  )
}

function ContextVisual() {
  const launches = [
    { launch: "Spring release", habit: "Legal reviews two days before launch" },
    { launch: "Pricing change", habit: "Customers hear a week ahead, by email" },
    { launch: "Mobile beta", habit: "Rui signs off on QA" },
  ]
  return (
    <div className={card}>
      <p className="font-medium">Learned from your last launches</p>
      <ul className="mt-3 flex flex-col gap-2">
        {launches.map(({ launch, habit }) => (
          <li key={launch} className="rounded-lg border px-3 py-2">
            <p className="font-medium">{launch}</p>
            <p className="text-xs text-muted-foreground">{habit}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function WriteVisual() {
  return (
    <div className={card}>
      <div className="flex gap-1.5">
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">Changelog</span>
        <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">Blog</span>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">Email</span>
      </div>
      <p className="mt-4 font-semibold">Dark mode is here</p>
      <p className="mt-1.5 leading-6 text-muted-foreground">
        Kite now follows your system theme: every screen, every chart, and the launch pages your customers see.
      </p>
      <p className="mt-3 text-xs text-muted-foreground">Written in the tone of your last eight posts</p>
    </div>
  )
}

function ControlVisual() {
  return (
    <div className={card}>
      <p className="font-medium">Two suggested changes</p>
      <ul className="mt-3 flex flex-col gap-2">
        {["Move QA to Friday, so legal has two days", "Add Rui as a reviewer for the email"].map((change) => (
          <li key={change} className="flex items-center gap-3 rounded-lg border px-3 py-2">
            <span className="flex-1">{change}</span>
            <span className="rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-foreground">Accept</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const FEATURES = [
  {
    value: "draft",
    label: "Draft",
    title: "A plan in seconds, not meetings",
    description:
      "Describe the launch the way you would to a colleague. The assistant writes the checklist, picks owners from your team and works the dates back from launch day.",
    points: ["Tasks, owners and due dates in one pass", "Dependencies, so nothing starts too early", "Edit any line before you share it"],
    visual: <DraftVisual />,
  },
  {
    value: "context",
    label: "Context",
    title: "It knows how your team ships",
    description:
      "The assistant reads your finished launches, so a new plan follows the steps, reviewers and timing your team already uses.",
    points: ["Learns from every launch you close", "Suggests the reviewers who usually sign off", "Flags a step you skipped last time"],
    visual: <ContextVisual />,
  },
  {
    value: "write",
    label: "Write",
    title: "The announcement, in your voice",
    description:
      "Once the plan is set, the assistant drafts the changelog entry, the blog post and the customer email from the same facts.",
    points: ["Matches the tone of your past posts", "One set of facts in every channel", "Nothing goes out until a person sends it"],
    visual: <WriteVisual />,
  },
  {
    value: "control",
    label: "Control",
    title: "Nothing changes without your OK",
    description:
      "The assistant suggests and people decide. Every change shows up as a suggestion to accept, and the history shows who did what.",
    points: ["Suggestions you accept or dismiss", "A full history of every change", "Your data never trains a model"],
    visual: <ControlVisual />,
  },
]



const TIERS: PricingTier[] = [
  {
    name: "Free",
    description: "Try it on your next launch.",
    price: { monthly: 0, yearly: 0 },
    unit: "forever",
    cta: { label: "Start free", href: "#" },
    features: ["20 plans a month", "Checklists, owners and dates", "One workspace"],
  },
  {
    name: "Pro",
    description: "For product teams that launch every week.",
    price: { monthly: 24, yearly: 19 },
    unit: "per seat / month",
    cta: { label: "Try Pro free for 14 days", href: "#" },
    features: ["Unlimited plans", "Learns from your past launches", "Announcements in your voice", "Slack, GitHub and Linear"],
    highlighted: true,
    badge: "Most popular",
  },
  {
    name: "Business",
    description: "For companies with review steps to keep.",
    price: { monthly: 49, yearly: 39 },
    unit: "per seat / month",
    cta: { label: "Talk to us", href: "#" },
    features: ["Everything in Pro", "Approval rules and an audit log", "SSO and SCIM", "Data kept in your region"],
  },
]

const QUESTIONS = [
  {
    question: "Is our data used to train AI models?",
    answer: "No. Your plans and documents are used only to answer your team's requests, and never to train a model.",
  },
  {
    question: "Can it change a plan without asking?",
    answer: "No. It suggests changes that a person accepts or dismisses, and every change is kept in the history.",
  },
  {
    question: "Does it work with the tools we use?",
    answer: "It reads from and writes to Slack, GitHub, Linear and Jira, so tasks land where your team already works.",
  },
  {
    question: "What if the plan is wrong?",
    answer: "Edit it like any checklist. The assistant learns from your edits, so the next plan needs fewer of them.",
  },
  {
    question: "What happens after the beta?",
    answer: "Your plans stay yours. The Free plan keeps working, and paid plans start with a 14-day trial.",
  },
]

/**
 * A landing page for an AI product, assembled from FreeUI blocks around a prompt box. The hero
 * answers on its own until you give it an `action` URL or an `onSubmit` handler. Change the copy
 * through props here, or open a block in components/ to change its layout. There are no customers,
 * figures or quotes yet: add Customers in a Sentence or Testimonial Quote once you have real ones.
 */
export default function Page() {
  return (
    <>
      <NavbarFloating
        brand={{ label: "Kite Assistant", href: "/" }}
        links={NAVIGATION}
        cta={{ label: "Try it free", href: "#pricing" }}
      />
      <main>
        <HeroPrompt
          align="start"
          title="Describe the launch. Get the plan."
          description="Kite Assistant turns one sentence into a checklist with owners and dates, a timeline, and the announcement. It learns from the launches your team already shipped."
          note="Free while in beta. Your plans stay private to your team."
        />
        <div id="how">
          <FeaturesTabs
            title="From one sentence to a launch your team can run"
            description="The assistant drafts and your team decides. Every step stays editable."
            features={FEATURES}
          />
        </div>
        <div id="pricing">
          <PricingToggle
            title="Start free, pay when it earns its place"
            description="Every plan includes the assistant. Upgrade when your team launches every week."
            tiers={TIERS}
          />
        </div>
        <div id="faq">
          <FaqAccordion
            title="Questions about the assistant"
            description="What it does with your data, and what it never does without you."
            items={QUESTIONS}
          />
        </div>
        <CtaPlain
          title="Plan your next launch in one sentence"
          description="Free while in beta. Bring the team when you are ready."
          primaryAction={{ label: "Try Kite Assistant", href: "#pricing" }}
          secondaryAction={{ label: "See how it works", href: "#how" }}
        />
      </main>
      <FooterColumns tagline="Launch plans, written from one sentence and run by your team." />
    </>
  )
}
