import { Fragment } from "react"
import type { Metadata } from "next"
import Link from "next/link"

import { CodeBlock } from "@/components/site/code-block"
import { CopyPromptButton } from "@/components/site/copy-prompt-button"
import { registryItemUrl, siteConfig } from "@/config/site"
import { agentRules, lookChecks, lookRules } from "@/lib/llms"
import { cn } from "@/lib/utils"
import { sitePrompt } from "@/lib/prompt"
import { getEntry } from "@/registry/catalog"
import { installNames, isProof, proofBlocks, recipes } from "@/registry/recipes"

export const metadata: Metadata = {
  title: "Getting started",
  description: "Install FreeUI components with the shadcn CLI, or let your AI agent do it through MCP and llms.txt.",
}

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="font-display text-2xl font-medium tracking-tight">
      {children}
    </h2>
  )
}

const prose = "max-w-2xl leading-7 text-muted-foreground"
const code = "font-mono text-sm text-foreground"

/** A rule written for agents, with the parts between backticks set as code. */
function Rule({ text }: { text: string }) {
  return text.split("`").map((part, index) =>
    index % 2 ? (
      <code key={index} className={cn(code, "[overflow-wrap:anywhere]")}>
        {part}
      </code>
    ) : (
      part
    )
  )
}

export default function DocsPage() {
  return (
    <article className="flex max-w-3xl flex-col gap-14">
      <header className="flex flex-col gap-4">
        <h1 className="font-display text-4xl font-medium tracking-[-0.035em] sm:text-5xl">Getting started</h1>
        <p className="text-lg text-muted-foreground">
          FreeUI is a library of animated React components and whole page blocks. All of it is free and MIT
          licensed: no paid tier, no license key, no account.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <H2 id="how">How it works</H2>
        <p className={prose}>
          There is no package to install. Each item is a single TypeScript file that the{" "}
          <a href="https://ui.shadcn.com/docs/cli" className="text-foreground underline underline-offset-4">
            shadcn CLI
          </a>{" "}
          writes into your project, along with any npm dependency it needs (usually just{" "}
          <code className={code}>motion</code>). After that the code is yours to read and change.
        </p>
        <p className={prose}>
          Components are styled only with shadcn/ui theme tokens such as <code className={code}>bg-primary</code>{" "}
          and <code className={code}>text-muted-foreground</code>, so they take on your colours, radius and dark
          mode without edits.
        </p>
        <p className={prose}>
          Blocks and templates that show people or photos come with sample images. They are AI-generated, so
          nobody in them is real, and they load from freeui.dev until you swap in your own.
        </p>
      </section>

      <section className="flex flex-col gap-4">
        <H2 id="install">Install</H2>
        <p className={prose}>
          You need a React project with Tailwind CSS v4 and shadcn/ui. Next.js (App Router) and Vite both work. If
          you have not set up shadcn/ui yet:
        </p>
        <CodeBlock lang="bash" code="npx shadcn@latest init" />
        <p className={prose}>
          On a new Next.js app, init can leave the page in a serif face: <code className={code}>app/globals.css</code>{" "}
          gets <code className={code}>--font-sans: var(--font-sans)</code> while{" "}
          <code className={code}>app/layout.tsx</code> still names its font{" "}
          <code className={code}>--font-geist-sans</code>. Rename that one to{" "}
          <code className={code}>--font-sans</code> and Geist comes back.
        </p>
        <p className={prose}>Then add any component or block by its URL:</p>
        <CodeBlock lang="bash" code={`npx shadcn@latest add ${registryItemUrl("shine-button")}`} />
        <p className={prose}>
          Installing many? Register the namespace once, then use short names:
        </p>
        <CodeBlock
          lang="bash"
          code={`npx shadcn@latest registry add ${siteConfig.namespace}=${siteConfig.url}/r/{name}.json\nnpx shadcn@latest add ${siteConfig.namespace}/shine-button ${siteConfig.namespace}/pricing-toggle`}
        />
      </section>

      <section className="flex flex-col gap-4">
        <H2 id="recipes">Page recipes</H2>
        <p className={prose}>
          The blocks that make a whole page, top to bottom. One command installs them; put them in your page in
          this order and change the copy through their props. The dashed ones show proof, and go in only with the
          real thing:{" "}
          {Object.entries(proofBlocks).map(([name, needs], index, all) => (
            <Fragment key={name}>
              {index ? (index === all.length - 1 ? " and " : ", ") : ""}
              {getEntry(name)?.title} with {needs}
            </Fragment>
          ))}
          .
        </p>
        <div className="flex flex-col gap-10 pt-2">
          {recipes.map((recipe) => (
            <div key={recipe.id} id={`recipe-${recipe.id}`} className="flex flex-col gap-3">
              <h3 className="font-display text-lg font-semibold tracking-tight">{recipe.title}</h3>
              <p className={prose}>
                {recipe.description} {recipe.notes}
              </p>
              <ol className="flex flex-wrap gap-2 text-sm">
                {recipe.blocks.map((name, index) => (
                  <li key={name}>
                    <Link
                      href={`/blocks/${name}`}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full border px-3 py-1 transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50",
                        isProof(name) && "border-dashed text-muted-foreground"
                      )}
                    >
                      <span className="text-muted-foreground tabular-nums">{index + 1}</span>
                      {getEntry(name)?.title ?? name}
                    </Link>
                  </li>
                ))}
              </ol>
              {recipe.props ? (
                <p className="text-sm text-muted-foreground">
                  On this page:{" "}
                  {Object.entries(recipe.props).map(([name, props], index) => (
                    <Fragment key={name}>
                      {index ? ", " : ""}
                      <code className={code}>{props}</code> on {getEntry(name)?.title}
                    </Fragment>
                  ))}
                  .
                </p>
              ) : null}
              {recipe.components ? (
                <p className="text-sm text-muted-foreground">
                  With{" "}
                  {recipe.components.map((name, index) => (
                    <Fragment key={name}>
                      {index ? ", " : ""}
                      <Link href={`/components/${name}`} className="text-foreground underline underline-offset-4">
                        {getEntry(name)?.title ?? name}
                      </Link>
                    </Fragment>
                  ))}
                  .
                </p>
              ) : null}
              {recipe.template ? (
                <p className="text-sm text-muted-foreground">
                  Or start from the{" "}
                  <Link href={`/templates/${recipe.template}`} className="text-foreground underline underline-offset-4">
                    {getEntry(recipe.template)?.title}
                  </Link>{" "}
                  template, which is this page with a sample in every block.
                </p>
              ) : null}
              <CodeBlock lang="bash" code={`npx shadcn@latest add ${installNames(recipe).map(registryItemUrl).join(" ")}`} />
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <H2 id="ai">Use with AI agents</H2>
        <p className={prose}>
          FreeUI is written to be read by agents as much as by people. Every item carries a description and a
          note on when to use it, and the whole catalogue is published in three machine-friendly forms.
        </p>
        <ul className="flex max-w-2xl flex-col gap-3 text-muted-foreground">
          <li>
            <span className="font-medium text-foreground">MCP.</span> The shadcn MCP server lets Claude Code,
            Cursor, VS Code, Codex and OpenCode search and install registry items. Register the namespace as
            above, then:
          </li>
        </ul>
        <CodeBlock lang="bash" code="npx shadcn@latest mcp init --client claude" />
        <ul className="flex max-w-2xl flex-col gap-3 text-muted-foreground">
          <li>
            <span className="font-medium text-foreground">Skill.</span> A Claude Code skill that knows every item,
            when to use it and how to combine them. It installs into <code>.claude/skills/freeui</code> in your
            project. Run the same command again to update it.
          </li>
        </ul>
        <CodeBlock lang="bash" code={`npx shadcn@latest add ${registryItemUrl("freeui-skill")}`} />
        <ul className="flex max-w-2xl flex-col gap-3 text-muted-foreground">
          <li>
            <span className="font-medium text-foreground">llms.txt.</span>{" "}
            <a href="/llms.txt" className="text-foreground underline underline-offset-4">
              /llms.txt
            </a>{" "}
            lists every item with its install command and when to use it.{" "}
            <a href="/llms-full.txt" className="text-foreground underline underline-offset-4">
              /llms-full.txt
            </a>{" "}
            adds props, examples and full source in one file.
          </li>
          <li>
            <span className="font-medium text-foreground">Prompts.</span> Every component page has a Copy prompt
            button. Paste it into your agent and it has what it needs. To start a whole site:
          </li>
        </ul>
        <div>
          <CopyPromptButton prompt={sitePrompt} label="Copy site-building prompt" />
        </div>
        <p className={prose}>The rules we give agents, which are good rules for people too:</p>
        <ul className="flex max-w-2xl list-disc flex-col gap-2 pl-5 text-muted-foreground marker:text-border">
          {agentRules().map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <p className={prose}>
          And the rules that keep a page from looking generated. Agents get the same list in llms.txt and the skill.
        </p>
        <ul className="flex max-w-2xl list-disc flex-col gap-2 pl-5 text-muted-foreground marker:text-border">
          {lookRules().map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <p className={prose}>Before they finish, they check their work:</p>
        <ol className="flex max-w-2xl list-decimal flex-col gap-2 pl-5 text-muted-foreground marker:text-muted-foreground">
          {lookChecks().map((check) => (
            <li key={check}>
              <Rule text={check} />
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-4">
        <H2 id="contributing">Contributing</H2>
        <p className={prose}>
          FreeUI is built in the open. New components, fixes and translations are welcome. Read the{" "}
          <a href={`${siteConfig.github}/blob/main/CONTRIBUTING.md`} className="text-foreground underline underline-offset-4">
            contributing guide
          </a>{" "}
          for the quality bar every item meets: theme tokens only, keyboard and screen reader support, reduced
          motion, and one self-contained file.
        </p>
      </section>
    </article>
  )
}
