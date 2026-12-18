import Link from "next/link"

import { CodeBlock } from "@/components/site/code-block"
import { CopyPromptButton } from "@/components/site/copy-prompt-button"
import { AiPanel } from "@/components/site/home/ai-panel"
import { HeroPrice } from "@/components/site/home/hero-price"
import { PageOutline } from "@/components/site/home/page-outline"
import { PriceTile } from "@/components/site/home/price-tile"
import { Tile } from "@/components/site/home/tile"
import { registryItemUrl, siteConfig } from "@/config/site"
import { llmsIndex } from "@/lib/llms"
import { sitePrompt } from "@/lib/prompt"
import { getEntries, kinds } from "@/registry/catalog"
import { icons } from "@/registry/icons"
import { CopyButton } from "@/registry/freeui/ui/copy-button"
import { GridBackground } from "@/registry/freeui/ui/grid-background"
import { HoldButton } from "@/registry/freeui/ui/hold-button"
import { Marquee } from "@/registry/freeui/ui/marquee"
import { TextShimmer } from "@/registry/freeui/ui/text-shimmer"

// The page's buttons are plain: the one decoration on it is the grid behind the hero.
const primaryButton =
  "inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium whitespace-nowrap text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"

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

export default async function HomePage() {
  const components = getEntries("component")
  const motion = getEntries("motion")
  // A chip is about 120px wide, so three seconds each keeps the marquee near 40px a second, however
  // long the catalogue grows.
  const marquee = [...components, ...motion]
  const blocks = getEntries("block")
  const templates = getEntries("template")
  const command = `npx shadcn@latest add ${registryItemUrl("hero-grid")}`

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
      <section className="relative isolate overflow-hidden border-b">
        <GridBackground fade="top" size={56} />
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-4 pt-20 pb-24 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-28">
          <div className="flex flex-col items-start">
            <h1 className="font-display text-6xl leading-none font-semibold tracking-tight sm:text-7xl">
              Premium UI,{" "}
              <br />
              priced at <HeroPrice />.
            </h1>
            <p className="mt-8 max-w-xl text-lg text-pretty text-muted-foreground">
              Animated components and whole page blocks for React, Tailwind CSS and Motion. MIT licensed,
              installed with the shadcn CLI, and documented so your AI agent can use them as well as you can.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link href="/components" className={primaryButton}>
                Browse components
              </Link>
              <CopyPromptButton prompt={sitePrompt} label="Copy prompt for your AI" className="h-11 px-5" />
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              {components.length} components, {motion.length} motion pieces, {icons.length} icons, {blocks.length}{" "}
              blocks and{" "}
              {templates.length} site {templates.length === 1 ? "template" : "templates"} so far. No account, no license key, no paid tier.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-2xl border bg-muted/40 p-3">
            <Tile label="Text Shimmer" href="/motion/text-shimmer" className="col-span-2">
              <div className="flex w-full max-w-sm flex-col gap-2">
                <p className="self-end rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-sm text-primary-foreground">
                  Build me a pricing section
                </p>
                <p className="self-start rounded-2xl rounded-bl-md border bg-background px-3.5 py-2 shadow-xs">
                  <TextShimmer className="text-sm font-medium">Installing pricing-toggle…</TextShimmer>
                </p>
              </div>
            </Tile>
            <Tile label="Segmented Control and Number Ticker" href="/motion/number-ticker">
              <PriceTile />
            </Tile>
            <Tile label="Hold Button" href="/components/hold-button">
              <HoldButton confirmedLabel="Published" duration={900}>
                Hold to publish
              </HoldButton>
            </Tile>
            <Tile label="Copy Button" href="/components/copy-button" className="col-span-2 min-h-0">
              <div className="flex w-full items-center gap-2 rounded-full border bg-background py-1 pr-1 pl-4 font-mono text-xs shadow-xs">
                <span className="text-muted-foreground select-none">$</span>
                <span className="min-w-0 flex-1 truncate">{command}</span>
                <CopyButton value={command} />
              </div>
            </Tile>
            <Tile label="Marquee" href="/motion/marquee" className="col-span-2 min-h-0">
              <Marquee duration={marquee.length * 3} gap="0.5rem" className="w-full">
                {marquee.map((entry) => (
                  <Link
                    key={entry.name}
                    href={`/${kinds[entry.kind].path}/${entry.name}`}
                    className="rounded-full border bg-background px-3 py-1 text-sm whitespace-nowrap shadow-xs transition-colors hover:bg-muted"
                  >
                    {entry.title}
                  </Link>
                ))}
              </Marquee>
            </Tile>
          </div>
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

      {/* ─── Blocks ───────────────────────────────────────────────────── */}
      <section className="border-b">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[1fr_1.3fr]">
          <div className="flex flex-col gap-4">
            <h2 className="font-display text-4xl font-semibold tracking-tight text-balance">
              Whole sections, designed to sit together.
            </h2>
            <p className="max-w-md text-lg text-muted-foreground">
              Blocks share one type scale, one motion curve and your theme. Stack them in order and you have a
              landing page; change the words and it is yours.
            </p>
            <ul className="mt-2 grid max-w-md grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {blocks.map((entry) => (
                <li key={entry.name}>
                  <Link
                    href={`/blocks/${entry.name}`}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {entry.title}
                  </Link>
                </li>
              ))}
            </ul>
            {templates[0] ? (
              <Link
                href={`/templates/${templates[0].name}`}
                className="mt-4 inline-flex w-fit items-center rounded-full border bg-background px-4 py-2 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                Or install them as one site: {templates[0].title}
              </Link>
            ) : null}
          </div>
          <PageOutline />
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
