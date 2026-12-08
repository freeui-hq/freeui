import Link from "next/link"

import { BlockFrame } from "@/components/site/block-frame"
import { CodeBlock } from "@/components/site/code-block"
import { ComponentPreview } from "@/components/site/component-preview"
import { CopyPromptButton } from "@/components/site/copy-prompt-button"
import { InstallCommand } from "@/components/site/install-command"
import { PropsTable } from "@/components/site/props-table"
import { registryItemUrl } from "@/config/site"
import { promptFor } from "@/lib/prompt"
import { installedPath, readSource, toInstalledPaths } from "@/lib/source"
import { demos } from "@/__registry__/demos"
import { blockCategories, componentCategories, getEntries, type RegistryEntry } from "@/registry/catalog"

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="flex flex-col gap-4">
      <h2 className="font-display text-2xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  )
}

export async function ItemPage({ entry }: { entry: RegistryEntry }) {
  const Demo = demos[entry.name]
  const [example, source] = await Promise.all([readSource(entry.example), readSource(entry.file)])
  const isBlock = entry.kind === "block"
  const categories = isBlock ? blockCategories : componentCategories
  const category = categories.find((c) => c.id === entry.category)?.title ?? entry.category
  const siblings = getEntries(entry.kind)
  const index = siblings.findIndex((e) => e.name === entry.name)
  const prev = siblings[index - 1]
  const next = siblings[index + 1]
  const base = isBlock ? "/blocks" : "/components"

  const code = <CodeBlock code={toInstalledPaths(example)} />

  return (
    <article className="flex max-w-4xl flex-col gap-14">
      <header className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          <Link href={base} className="transition-colors hover:text-foreground">
            {isBlock ? "Blocks" : "Components"}
          </Link>
          <span className="px-2" aria-hidden>
            /
          </span>
          {category}
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{entry.title}</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">{entry.description}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <CopyPromptButton prompt={promptFor(entry)} />
        </div>
      </header>

      {isBlock ? (
        <BlockFrame name={entry.name} title={entry.title} code={code} />
      ) : (
        <ComponentPreview preview={Demo ? <Demo /> : null} code={code} height={entry.previewHeight} />
      )}

      <Section id="installation" title="Installation">
        <InstallCommand url={registryItemUrl(entry.name)} />
        <p className="text-sm text-muted-foreground">
          Needs a React project with Tailwind CSS v4 and shadcn/ui set up (
          <code className="font-mono text-foreground">npx shadcn@latest init</code>). The file lands in{" "}
          <code className="font-mono text-foreground">{installedPath(entry.file, entry.kind)}</code>
          {entry.dependencies?.length ? (
            <>
              {" "}and installs{" "}
              {entry.dependencies.map((dep, i) => (
                <span key={dep}>
                  {i > 0 ? ", " : null}
                  <code className="font-mono text-foreground">{dep}</code>
                </span>
              ))}
            </>
          ) : null}
          {entry.uses?.length ? <> along with the FreeUI pieces it uses</> : null}.
        </p>
      </Section>

      <Section id="when-to-use" title="When to use it">
        <p className="max-w-2xl leading-7 text-muted-foreground">{entry.whenToUse}</p>
      </Section>

      {entry.props?.length ? (
        <Section id="props" title="Props">
          <PropsTable props={entry.props} />
        </Section>
      ) : null}

      <Section id="source" title="Source">
        <p className="text-sm text-muted-foreground">
          Prefer copy and paste? This is the whole file, with imports already pointing where the CLI would
          put things.
        </p>
        <CodeBlock code={toInstalledPaths(source)} title={installedPath(entry.file, entry.kind)} />
      </Section>

      <nav className="grid gap-3 border-t pt-8 sm:grid-cols-2" aria-label="More items">
        {prev ? (
          <Link
            href={`${base}/${prev.name}`}
            className="flex flex-col rounded-2xl border p-4 transition-colors hover:bg-muted/50"
          >
            <span className="text-sm text-muted-foreground">Previous</span>
            <span className="font-medium">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`${base}/${next.name}`}
            className="flex flex-col rounded-2xl border p-4 text-right transition-colors hover:bg-muted/50"
          >
            <span className="text-sm text-muted-foreground">Next</span>
            <span className="font-medium">{next.title}</span>
          </Link>
        ) : null}
      </nav>
    </article>
  )
}
