import Link from "next/link"

import { CodeBlock } from "@/components/site/code-block"
import { CopyPromptButton } from "@/components/site/copy-prompt-button"
import { AiPanel } from "@/components/site/home/ai-panel"
import { HeroPrice } from "@/components/site/home/hero-price"
import { SceneStage } from "@/components/site/home/scene-stage"
import { showcaseSets, showcaseTemplates } from "@/components/site/home/showcase"
import { TemplateStage } from "@/components/site/home/template-stage"
import { Wall } from "@/components/site/home/wall"
import { registryItemUrl, siteConfig } from "@/config/site"
import { llmsIndex } from "@/lib/llms"
import { sitePrompt } from "@/lib/prompt"
import { cn } from "@/lib/utils"
import { heroPhotos, tilePhotos } from "@/lib/scenes/looks"
import { getEntries, getEntry } from "@/registry/catalog"
import { icons } from "@/registry/icons"
import { photoPath, photoSets } from "@/registry/photos"

const primaryButton =
  "inline-flex h-10 items-center justify-center rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"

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

const heading = "font-display font-medium tracking-[-0.045em] leading-[1.05] text-balance"

const BACKDROPS = [
  photoPath("glass-forms", "ribbon"),
  photoPath("desert-modern", "house"),
  photoPath("alpine", "peaks"),
  photoPath("paper-craft", "landscape"),
  photoPath("upland", "ridge"),
  photoPath("pine-cabins", "forest"),
]

/** The title and what follows it read as one paragraph, the second half quieter. */
function SectionHeading({ title, href, link, centered, children }: { title: string; href: string; link: string; centered?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-6", centered ? "items-center text-center" : "md:flex-row md:items-end md:justify-between")}>
      <div className={cn(heading, "text-3xl sm:text-[2.75rem]", centered ? "max-w-5xl" : "max-w-3xl")}>
        <h2>{title}</h2>
        <p className="text-muted-foreground">{children}</p>
      </div>
      <Link href={href} className={cn(textLink, "shrink-0 text-sm")}>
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
      <section>
        <div className="mx-auto flex max-w-7xl flex-col items-center px-4 pt-20 pb-14 text-center sm:px-6 sm:pt-24">
          <h1 className={cn(heading, "text-5xl sm:text-6xl")}>
            Premium UI, priced at <HeroPrice />.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-pretty text-muted-foreground">
            Animated components, page blocks and whole sites for React and Tailwind CSS. One command, and the code is yours.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <Link href="/components" className={primaryButton}>
              Browse components
            </Link>
            <CopyPromptButton prompt={sitePrompt} label="Copy prompt for your AI" className="h-10 border-transparent bg-muted px-5 hover:bg-accent" />
          </div>
        </div>
        <div className="mx-auto max-w-[92rem] px-4 sm:px-6">
          <Wall />
          <p className="mt-8 text-center text-sm text-muted-foreground">
            All of it works: drag, press, type. There are{" "}
            <Link href="/components" className={textLink}>{components.length} components</Link>,{" "}
            <Link href="/motion" className={textLink}>{motion.length} motion pieces</Link>,{" "}
            <Link href="/blocks" className={textLink}>{blocks.length} blocks</Link> and{" "}
            <Link href="/icons" className={textLink}>{icons.length} icons</Link>.
          </p>
        </div>
      </section>

      {/* ─── Templates ────────────────────────────────────────────────── */}
      <section className="mx-auto flex max-w-7xl flex-col gap-10 px-4 pt-32 sm:px-6">
        <SectionHeading centered title="Or start with the whole site." href="/templates" link={`All ${templates.length} templates`}>
          One command writes every page into your app.
        </SectionHeading>
        <TemplateStage
          templates={showcaseTemplates.map((name, i) => ({ name, title: getEntry(name)!.title, backdrop: BACKDROPS[i]! }))}
        />
      </section>

      {/* ─── Scenes ───────────────────────────────────────────────────── */}
      <section className="mx-auto flex max-w-7xl flex-col gap-10 px-4 pt-32 sm:px-6">
        <SectionHeading title="Photos that come as a set." href="/scenes/hero-builder" link="Open the Hero Builder">
          {photoSets.length} AI-made sets, free under CC0.
        </SectionHeading>
        <SceneStage
          scenes={showcaseSets.map((id) => {
            const set = photoSets.find((one) => one.id === id)!
            const first = heroPhotos(set).find((photo) => photo.night)!
            return {
              id,
              title: set.title,
              photos: set.photos.length,
              alt: first.alt,
              day: photoPath(id, first.id),
              night: photoPath(id, first.id, true),
              swatch: photoPath(id, tilePhotos(set)[0]!.id),
            }
          })}
        />
      </section>

      {/* ─── AI-native ────────────────────────────────────────────────── */}
      <section>
        <div className="mx-auto grid max-w-7xl gap-12 px-4 pt-32 sm:px-6 lg:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col gap-4">
            <h2 className={cn(heading, "max-w-xl text-3xl sm:text-[2.75rem]")}>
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
        <div className="mx-auto max-w-7xl px-4 py-32 sm:px-6">
          <h2 className={cn(heading, "text-3xl sm:text-[2.75rem]")}>
            Free is the whole plan, not the trial.
          </h2>
          <div className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((principle) => (
              <div key={principle.title} className="flex flex-col gap-2">
                <h3 className="font-medium">{principle.title}</h3>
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
            <div className="max-w-4xl">
              <h2 className={cn(heading, "text-3xl sm:text-[2.75rem]")}>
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
