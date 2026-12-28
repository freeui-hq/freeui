import Link from "next/link"
import { Check } from "lucide-react"

import { keyButton, quietButton } from "@/components/site/buttons"
import { CodeBlock } from "@/components/site/code-block"
import { CopyPromptButton } from "@/components/site/copy-prompt-button"
import { Command } from "@/components/site/home/command"
import { PickOne } from "@/components/site/home/pick-one"
import { PriceTag } from "@/components/site/home/price-tag"
import { Shelf } from "@/components/site/home/shelf"
import { showcasePhotos, showcasePieces, showcaseTemplates } from "@/components/site/home/showcase"
import { TemplateStage } from "@/components/site/home/template-stage"
import { Ways } from "@/components/site/home/ways"
import { registryItemUrl, siteConfig } from "@/config/site"
import { llmsIndex } from "@/lib/llms"
import { sitePrompt } from "@/lib/prompt"
import { cn } from "@/lib/utils"
import { getEntries, getEntry, kinds } from "@/registry/catalog"
import { icons } from "@/registry/icons"
import { photoPath, photoSets } from "@/registry/photos"

const textLink =
  "rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

const add = (name: string) => `npx shadcn@latest add ${registryItemUrl(name)}`

const PROMISES = [
  "Every component, motion piece, block and template",
  "MIT: use it in client work and in products you sell",
  "Your colours, radius and dark mode, from shadcn tokens",
  "Keyboard, screen reader and reduced motion handled",
  "Plain TypeScript in your repo, no package to keep up with",
  "No account, no key, no limit on agent installs",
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

const section = "mx-auto w-full max-w-[1240px] px-5 pt-32 sm:pt-48"
const heading = "text-[clamp(2rem,3.1vw,2.75rem)] leading-[1.1] font-medium tracking-[-0.035em] text-balance"
const lead = "text-[17px] leading-relaxed text-pretty text-muted-foreground"

/** A section's title with what it means under it. */
function Heading({ title, centered, children }: { title: string; centered?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-4", centered ? "mx-auto max-w-2xl items-center text-center" : "max-w-xl")}>
      <h2 className={heading}>{title}</h2>
      <p className={cn(lead, centered && "text-balance")}>{children}</p>
    </div>
  )
}

export default async function HomePage() {
  const templates = getEntries("template")
  const counts = [
    { n: getEntries("component").length, label: "components", href: "/components" },
    { n: getEntries("motion").length, label: "motion pieces", href: "/motion" },
    { n: getEntries("block").length, label: "blocks", href: "/blocks" },
    { n: templates.length, label: "whole sites", href: "/templates" },
    { n: icons.length, label: "animated icons", href: "/icons" },
    { n: photoSets.length, label: "photo sets", href: "/scenes" },
  ]

  const groups = showcasePieces.map(({ id, label, columns }) => ({
    id,
    label,
    columns: columns.map((names) =>
      names.map((name) => {
        const { title, kind } = getEntry(name)!
        return { name, title, href: `/${kinds[kind].path}/${name}` }
      })
    ),
  }))

  const code = "flex h-full flex-col *:first:shrink-0 rounded-[17px] border-foreground/8 bg-card"
  const ways = [
    {
      id: "cli",
      label: "Run the CLI",
      text: "One shadcn command writes the file into your repo.",
      code: <CodeBlock className={code} title="Terminal" lang="bash" code={`${add("approval-card")}\n${add("pricing-toggle")}\n\n# The source lands in components/, and it is yours.`} />,
    },
    {
      id: "mcp",
      label: "Ask over MCP",
      text: "Connect once. Your agent searches and installs by itself.",
      code: <CodeBlock className={code} title="Terminal" lang="bash" code={`npx shadcn@latest registry add ${siteConfig.namespace}=${siteConfig.url}/r/{name}.json\nnpx shadcn@latest mcp init --client claude\n\n# then ask: "Add a pricing section from ${siteConfig.namespace}"`} />,
    },
    {
      id: "llms",
      label: "Hand over llms.txt",
      text: "Every piece in one file: what it is and when to use it.",
      code: <CodeBlock className={code} title="llms.txt" lang="md" code={llmsIndex().split("\n").slice(0, 22).join("\n") + "\n…"} />,
    },
    {
      id: "prompt",
      label: "Paste a prompt",
      text: "No setup. Works in Claude Code, Cursor or Codex.",
      code: <CodeBlock className={code} title="Prompt" lang="md" code={sitePrompt} />,
    },
  ]

  return (
    <div className="pb-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />

      <section>
        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-5 pt-20 text-center sm:pt-24">
          <h1 className="text-[clamp(2.625rem,4.6vw,4.125rem)] leading-[1.06] font-medium tracking-[-0.042em] text-balance">
            Premium UI, priced at $0.
          </h1>
          <p className={cn(lead, "mt-5 max-w-xl")}>
            Animated components, page blocks and whole sites for React and Tailwind CSS. One command, and the code is yours.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            <Link href="/components" className={keyButton}>
              Browse components
            </Link>
            <CopyPromptButton prompt={sitePrompt} label="Copy prompt for your AI" className={quietButton} />
          </div>
          <Command code={add("approval-card")} className="mt-5 w-full max-w-[640px]" />
        </div>
        <div className="mt-14">
          <Shelf />
        </div>
        <ul className="mx-auto mt-10 grid max-w-[1080px] grid-cols-3 gap-y-8 px-5 text-center md:grid-cols-6 md:divide-x">
          {counts.map(({ n, label, href }) => (
            <li key={href}>
              <Link href={href} className="group flex flex-col gap-1 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                <span className="text-[32px] leading-tight font-medium tracking-tight">{n}</span>
                <span className="text-sm text-muted-foreground transition-colors group-hover:text-foreground">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={section}>
        <Heading centered title="Pick one up">
          Every piece here is the real one. Drag it, press it, type in it.
        </Heading>
        <div className="mt-8">
          <PickOne groups={groups} />
        </div>
      </section>

      <section className={section}>
        <Heading centered title="Or take the whole site">
          <Link href="/templates" className={textLink}>{templates.length} templates</Link> made of the same pieces. One command writes every page into your app.
        </Heading>
        <div className="mt-8">
          <TemplateStage templates={showcaseTemplates.map((name) => ({ name, title: getEntry(name)!.title, command: add(name) }))} />
        </div>
      </section>

      <section className={section}>
        <Heading title="Four ways in">
          Install it yourself, or let your agent do it. You end up with the same file. The{" "}
          <Link href="/docs#ai" className={textLink}>AI guide</Link> has the details.
        </Heading>
        <div className="mt-10">
          <Ways ways={ways} />
        </div>
      </section>

      <section className={section}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className={cn(heading, "max-w-lg")}>Photos to fill it, day and night</h2>
          <p className={cn(lead, "max-w-sm")}>
            {photoSets.length} sets made with AI, free under CC0. Open one in the{" "}
            <Link href="/scenes/hero-builder" className={textLink}>Hero Builder</Link> and leave with a finished hero.
          </p>
        </div>
        <ul className="mt-10 grid auto-rows-[150px] grid-cols-6 gap-3 md:auto-rows-[210px]">
          {showcasePhotos.map(({ set, id, night, span }) => {
            const { title, photos } = photoSets.find((one) => one.id === set)!
            return (
              <li key={set} className={span}>
                <Link href={`/scenes/${set}`} className="group relative block size-full overflow-hidden rounded-[18px] bg-muted outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photoPath(set, id, night)} alt={photos.find((photo) => photo.id === id)!.alt} loading="lazy" className="size-full object-cover" />
                  <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1.5 text-sm font-medium text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    {title}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className={section}>
        <Heading centered title="Pay never">
          Free is the whole plan, not the trial. Go on, take the old price off.
        </Heading>
        <div className="relative isolate mt-12 grid gap-4 overflow-hidden rounded-[28px] p-4 shadow-lift lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:p-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photoPath("glass-forms", "ribbon", true)} alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover object-right" />
          <PriceTag className="h-[400px] w-full" />
          <ul className="flex flex-col justify-center gap-5 rounded-[20px] bg-black/50 p-7 text-[17px] text-white inset-ring inset-ring-white/12 backdrop-blur-xl">
            {PROMISES.map((promise) => (
              <li key={promise} className="flex gap-3">
                <Check aria-hidden className="mt-1 size-5 shrink-0" strokeWidth={1.8} />
                {promise}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
