import Link from "next/link"

import { BlockFrame } from "@/components/site/block-frame"
import { CodeBlock } from "@/components/site/code-block"
import { ComponentPreview } from "@/components/site/component-preview"
import { CopyPromptButton } from "@/components/site/copy-prompt-button"
import { InstallCommand } from "@/components/site/install-command"
import { GoodToKnow, WhenToUse } from "@/components/site/item-notes"
import { PropsTable } from "@/components/site/props-table"
import { registryItemUrl } from "@/config/site"
import { promptFor } from "@/lib/prompt"
import { installedPath, readSource, toInstalledPaths } from "@/lib/source"
import { demos } from "@/__registry__/demos"
import { getEntries, getEntry, kinds, type RegistryEntry } from "@/registry/catalog"

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="flex flex-col gap-4">
      <h2 className="font-display text-2xl font-medium tracking-tight">{title}</h2>
      {children}
    </section>
  )
}

const Code = ({ children }: { children: React.ReactNode }) => (
  <code className="font-mono text-foreground">{children}</code>
)

/** Template previews scroll inside the frame, so the navbar and scroll effects work as on a real page. */
const TEMPLATE_FRAME_HEIGHT = 820

/** Every FreeUI item an install writes: the parts, and through their uses everything they import. */
function installedItems(parts: RegistryEntry[]) {
  const seen = new Map<string, RegistryEntry>()
  const visit = (item: RegistryEntry) => {
    if (seen.has(item.name)) return
    seen.set(item.name, item)
    for (const name of item.uses ?? []) {
      const next = getEntry(name)
      if (next) visit(next)
    }
  }
  parts.forEach(visit)
  return [...seen.values()]
}

/** Where a template's install lands: blocks in components/, components in components/ui/. */
function installTargets(parts: RegistryEntry[]) {
  const items = installedItems(parts)
  const blocks = items.filter((item) => item.kind === "block").length
  const components = items.length - blocks
  return [
    { count: blocks, noun: blocks === 1 ? "block" : "blocks", dir: "components/" },
    { count: components, noun: components === 1 ? "component" : "components", dir: "components/ui/" },
  ].filter((target) => target.count > 0)
}

export async function ItemPage({ entry }: { entry: RegistryEntry }) {
  const Demo = demos[entry.name]
  const isTemplate = entry.kind === "template"
  const files = entry.pages ?? [{ path: entry.file, target: installedPath(entry.file, entry.kind) }]
  const [example, ...sources] = await Promise.all([
    readSource(entry.example),
    ...files.map((file) => readSource(file.path)),
  ])
  const kind = kinds[entry.kind]
  const category = kind.categories.find((c) => c.id === entry.category)?.title ?? entry.category
  const siblings = getEntries(entry.kind)
  const index = siblings.findIndex((e) => e.name === entry.name)
  const prev = siblings[index - 1]
  const next = siblings[index + 1]
  const base = `/${kind.path}`
  const parts = (entry.uses ?? []).map(getEntry).filter((part) => part !== undefined)

  const [whenToUse, ...notes] = entry.whenToUse.split("\n\n")
  // What the item exports in two words or more, such as DataTableNotice, reads as code in its notes.
  const names = [...sources.join("\n").matchAll(/export (?:function|const) ([A-Z][a-z]+[A-Z]\w*)/g)].map((m) => m[1]!)

  // Templates show the page itself in the Code tab; everything else shows its example.
  const code = <CodeBlock code={toInstalledPaths(isTemplate ? sources[0]! : example)} />

  return (
    <article className="flex max-w-4xl flex-col gap-14">
      <header className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          <Link href={base} className="transition-colors hover:text-foreground">
            {kind.label}
          </Link>
          <span className="px-2" aria-hidden>
            /
          </span>
          {category}
        </p>
        <h1 className="font-display text-4xl font-medium tracking-[-0.035em] sm:text-5xl">{entry.title}</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">{entry.description}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <CopyPromptButton prompt={promptFor(entry, sources.join("\n"))} />
        </div>
      </header>

      {entry.kind === "component" || entry.kind === "motion" ? (
        <ComponentPreview preview={Demo ? <Demo /> : null} code={code} height={entry.previewHeight} />
      ) : (
        <BlockFrame
          name={entry.name}
          title={entry.title}
          code={code}
          fixedHeight={isTemplate ? TEMPLATE_FRAME_HEIGHT : entry.previewHeight}
        />
      )}

      <Section id="installation" title="Installation">
        <InstallCommand url={registryItemUrl(entry.name)} />
        {isTemplate ? (
          <p className="text-sm text-muted-foreground">
            Needs a Next.js App Router project with Tailwind CSS v4 and shadcn/ui set up (
            <Code>npx shadcn@latest init</Code>). It writes{" "}
            {files.map((file, i) => (
              <span key={file.target}>
                {i === 0 ? null : i < files.length - 1 ? ", " : " and "}
                <Code>{file.target}</Code>
              </span>
            ))}
            , asking before it replaces a file you already have, and installs what it uses, listed below:{" "}
            {installTargets(parts).map(({ count, noun, dir }, i) => (
              <span key={dir}>
                {i > 0 ? " and " : null}
                {count} {noun} into <Code>{dir}</Code>
              </span>
            ))}
            . If the page shows in a serif face, rename <Code>--font-geist-sans</Code> to <Code>--font-sans</Code>{" "}
            in <Code>app/layout.tsx</Code>: a new app&apos;s font and the name init gives it do not match.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Needs a React project with Tailwind CSS v4 and shadcn/ui set up (<Code>npx shadcn@latest init</Code>
            ). The file lands in <Code>{installedPath(entry.file, entry.kind)}</Code>
            {entry.dependencies?.length ? (
              <>
                {" "}and installs{" "}
                {entry.dependencies.map((dep, i) => (
                  <span key={dep}>
                    {i > 0 ? ", " : null}
                    <Code>{dep}</Code>
                  </span>
                ))}
              </>
            ) : null}
            {entry.uses?.length ? <> along with the FreeUI pieces it uses</> : null}.
          </p>
        )}
      </Section>

      {entry.usage ? (
        <Section id="usage" title="How to use it">
          <CodeBlock code={entry.usage} />
        </Section>
      ) : null}

      {isTemplate ? (
        <Section id="inside" title="What's inside">
          <ul className="grid gap-2 sm:grid-cols-2">
            {parts.map((part) => (
              <li key={part.name}>
                <Link
                  href={`/${kinds[part.kind].path}/${part.name}`}
                  className="flex flex-col rounded-xl border px-4 py-3 transition-colors outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <span className="font-medium">{part.title}</span>
                  <span className="line-clamp-1 text-sm text-muted-foreground">{part.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section id="when-to-use" title="When to use it">
        <WhenToUse text={whenToUse!} names={names} />
      </Section>

      {entry.props?.length ? (
        <Section id="props" title="Props">
          <PropsTable props={entry.props} />
        </Section>
      ) : null}

      {notes.length ? (
        <Section id="good-to-know" title="Good to know">
          <GoodToKnow notes={notes} names={names} />
        </Section>
      ) : null}

      <Section id="source" title="Source">
        <p className="text-sm text-muted-foreground">
          {isTemplate
            ? "Each page as the CLI writes it, with imports pointing at the installed blocks."
            : "Prefer copy and paste? This is the whole file, with imports already pointing where the CLI would put things."}
        </p>
        {files.map((file, i) => (
          <CodeBlock key={file.target} code={toInstalledPaths(sources[i]!)} title={file.target} />
        ))}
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
