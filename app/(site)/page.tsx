import Link from "next/link"

import { CodeBlock } from "@/components/site/code-block"
import { CopyPromptButton } from "@/components/site/copy-prompt-button"
import { AiPanel } from "@/components/site/home/ai-panel"
import { HeroPrice } from "@/components/site/home/hero-price"
import { showcaseSets, showcaseTemplates, templateShot } from "@/components/site/home/showcase"
import { Wall } from "@/components/site/home/wall"
import { registryItemUrl, siteConfig } from "@/config/site"
import { llmsIndex } from "@/lib/llms"
import { sitePrompt } from "@/lib/prompt"
import { portraitOf } from "@/lib/scenes/looks"
import { getEntries, getEntry } from "@/registry/catalog"
import { icons } from "@/registry/icons"
import { photoPath, photoSets } from "@/registry/photos"
import { GridBackground } from "@/registry/freeui/ui/grid-background"

// The page's buttons are plain: the one decoration on it is the grid behind the hero.
const primaryButton =
  "inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium whitespace-nowrap text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"

const textLink =
  "rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

const PRINCIPLES = [
  {
    title: "MIT, all of it",
    body: "Components, motion, blocks and every template we add later. Use them in client work and in products you sell. No tier is held back.",
  },
  {
    title: "Your theme wins",
    body: "Every piece is styled only with shadcn/ui tokens, so it takes your colours, radius and dark mode without a single edit.",
  },
  {
    title: "Accessible by default",
    body: "Keyboard support, screen reader text and reduced-motion handling are part of the quality bar, not a later pass.",
  },
  {
    title: "One file, yours",
    body: "No runtime package and no lock-in. The CLI writes plain TypeScript into your repo, and from then on it is your code.",
  },
]

// What FreeUI is, as data for search engines and the AI answers built on them. It says nothing the
// site does not say in words.
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteConfig.url}/#organization`,
      name: siteConfig.name,
      url: siteConfig.url,
      logo: `${siteConfig.url}/icon.svg`,
      sameAs: [siteConfig.github],
    },
    {
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#website`,
      name: siteConfig.name,
      url: siteConfig.url,
      description: siteConfig.description,
      inLanguage: "en",
      publisher: { "@id": `${siteConfig.url}/#organization` },
    },
    {
      "@type": "SoftwareSourceCode",
      "@id": `${siteConfig.url}/#code`,
      name: siteConfig.name,
      url: siteConfig.url,
      description: siteConfig.description,
      codeRepository: siteConfig.github,
      license: `${siteConfig.github}/blob/main/LICENSE`,
      programmingLanguage: "TypeScript",
      runtimePlatform: "React",
      isAccessibleForFree: true,
      author: { "@id": `${siteConfig.url}/#organization` },
    },
  ],
}

function SectionHeading({ title, href, link, children }: { title: string; href: string; link: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-4">
        <h2 className="font-display text-4xl font-semibold tracking-tight text-balance">{title}</h2>
        <p className="max-w-xl text-lg text-pretty text-muted-foreground">{children}</p>
      </div>
      <Link
        href={href}
        className="inline-flex h-11 w-fit shrink-0 items-center rounded-full border bg-background px-5 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {link}
      </Link>
    </div>
  )
}

export default async function HomePage() {
  const components = getEntries("component")
  const motion = getEntries("motion")
  const blocks = getEntries("block")
  const templates = getEntries("template")

  const aiTabs = [
    {
      value: "cli",
      label: "CLI",
      caption: "Add a component or a whole section with the shadcn CLI. The source lands in your repo.",
      content: (
        <CodeBlock
          lang="bash"
          code={`npx shadcn@latest add ${registryItemUrl("hero-grid")}\nnpx shadcn@latest add ${registryItemUrl("pricing-toggle")}`}
        />
      ),
    },
    {
      value: "mcp",
      label: "MCP",
      caption: "Register the namespace and connect the shadcn MCP server. Your agent can then search and install FreeUI by itself.",
      content: (
        <CodeBlock
          lang="bash"
          code={`npx shadcn@latest registry add ${siteConfig.namespace}=${siteConfig.url}/r/{name}.json\nnpx shadcn@latest mcp init --client claude\n\n# then ask: "Add a pricing section from ${siteConfig.namespace}"`}
        />
      ),
    },
    {
      value: "llms",
      label: "llms.txt",
      caption: "One plain-text file lists every item with what it is, when to use it and how to install it.",
      content: <CodeBlock lang="md" code={llmsIndex().split("\n").slice(0, 22).join("\n") + "\n…"} />,
    },
    {
      value: "prompt",
      label: "Prompt",
      caption: "Or skip the setup: paste this into any agent and it knows where to look.",
      content: <CodeBlock lang="md" code={sitePrompt} />,
    },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />

      {/* ─── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative isolate border-b">
        <GridBackground fade="top" size={56} />
        <div className="mx-auto max-w-7xl px-4 pt-14 pb-20 sm:px-6 lg:pt-16">
          <div className="grid gap-x-16 gap-y-7 lg:grid-cols-[1.25fr_1fr] lg:items-end">
            <h1 className="font-display text-6xl leading-none font-semibold tracking-tight sm:text-7xl">
              Premium UI,{" "}
              <br />
              priced at <HeroPrice />.
            </h1>
            <div className="flex flex-col gap-6">
              <p className="max-w-lg text-lg text-pretty text-muted-foreground">
                Animated components, page blocks, whole sites and the photos to fill them, for React and Tailwind CSS.
                MIT licensed. No account, no paid tier.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/components" className={primaryButton}>
                  Browse components
                </Link>
                <CopyPromptButton prompt={sitePrompt} label="Copy prompt for your AI" className="h-11 px-5" />
              </div>
            </div>
          </div>
          <div className="mt-12 lg:mt-14">
            <Wall />
          </div>
          <p className="mt-8 text-sm text-muted-foreground">
            These are a few of them. There are{" "}
            <Link href="/components" className={textLink}>{components.length} components</Link>,{" "}
            <Link href="/motion" className={textLink}>{motion.length} motion pieces</Link>,{" "}
            <Link href="/blocks" className={textLink}>{blocks.length} blocks</Link> and{" "}
            <Link href="/icons" className={textLink}>{icons.length} icons</Link> so far.
          </p>
        </div>
      </section>

      {/* ─── Templates ────────────────────────────────────────────────── */}
      <section className="border-b">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-24 sm:px-6">
          <SectionHeading title="Or start with the whole site." href="/templates" link={`See all ${templates.length} templates`}>
            One command writes every page into your app, made of the same blocks. Then change the words.
          </SectionHeading>
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {showcaseTemplates.map((name, index) => {
              const entry = getEntry(name)!
              return (
                <li key={name} className={index > 2 ? "max-sm:hidden" : undefined}>
                  <Link href={`/templates/${name}`} className="group flex flex-col gap-3 rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                    <span className="overflow-hidden rounded-2xl border bg-card transition-shadow group-hover:shadow-md">
                      {/* The hidden one of the two is lazy, so it is never downloaded. */}
                      {[false, true].map((dark) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={String(dark)}
                          src={templateShot(name, dark)}
                          alt=""
                          width={960}
                          height={600}
                          loading="lazy"
                          className={dark ? "hidden h-auto w-full dark:block" : "h-auto w-full dark:hidden"}
                        />
                      ))}
                    </span>
                    <span className="font-medium">{entry.title}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* ─── Scenes ───────────────────────────────────────────────────── */}
      <section className="border-b">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-24 sm:px-6">
          <SectionHeading title="And photos that are not grey boxes." href="/scenes/hero-builder" link="Open the Hero Builder">
            Scenes is {photoSets.length} sets of AI-generated photos, free under CC0, for any stack. Pick one, set the type and
            copy the first screen as code.
          </SectionHeading>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {showcaseSets.map((id) => {
              const set = photoSets.find((one) => one.id === id)!
              const portrait = portraitOf(set)!
              return (
                <li key={id}>
                  <Link href={`/scenes/${id}`} className="group flex flex-col gap-2 rounded-2xl text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                    <span className="overflow-hidden rounded-2xl bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photoPath(id, portrait.id)}
                        alt={portrait.alt}
                        loading="lazy"
                        className="aspect-9/16 w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    </span>
                    <span className="font-medium">{set.title}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* ─── AI-native ────────────────────────────────────────────────── */}
      <section className="border-b">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col gap-4">
            <h2 className="font-display text-4xl font-semibold tracking-tight text-balance">
              Install it yourself, or let your agent do it.
            </h2>
            <p className="max-w-md text-lg text-muted-foreground">
              Most sites are now built with an AI in the loop. FreeUI describes every piece in words an agent can
              act on: what it is, when to use it, what it needs.
            </p>
            <Link href="/docs#ai" className="mt-2 text-sm font-medium underline underline-offset-4">
              Read the AI guide
            </Link>
          </div>
          <AiPanel tabs={aiTabs} />
        </div>
      </section>

      {/* ─── Principles ───────────────────────────────────────────────── */}
      <section>
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
          <h2 className="max-w-xl font-display text-4xl font-semibold tracking-tight text-balance">
            Free is the whole plan, not the trial.
          </h2>
          <div className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((principle) => (
              <div key={principle.title} className="flex flex-col gap-2 border-t pt-6">
                <h3 className="font-semibold">{principle.title}</h3>
                <p className="text-sm leading-6 text-muted-foreground">{principle.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Closing ──────────────────────────────────────────────────── */}
      <section>
        <div className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
          <div className="flex flex-col gap-10 border-t pt-12 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl">
              <h2 className="font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                Start with one block, or a whole site.
              </h2>
              <p className="mt-4 max-w-xl text-lg text-pretty text-muted-foreground">
                Every piece installs with one shadcn command and becomes your code. Send us the ones you build.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link href="/templates" className={primaryButton}>
                See the templates
              </Link>
              <a
                href={siteConfig.github}
                className="inline-flex h-11 items-center rounded-full px-4 text-sm font-medium text-muted-foreground underline-offset-4 transition-colors outline-none hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                Star on GitHub
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
