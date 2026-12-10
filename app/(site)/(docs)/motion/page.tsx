import type { Metadata } from "next"
import Link from "next/link"

import { CodeBlock } from "@/components/site/code-block"
import { ComponentPreview } from "@/components/site/component-preview"
import {
  DurationScale,
  EaseCurve,
  MotionPlayground,
  SpringDemo,
  type Slot,
  type Snippet,
  type SnippetKey,
} from "@/components/site/motion-playground"
import { highlight } from "@/lib/highlight"
import { componentCategories, getEntries, getEntry, kinds } from "@/registry/catalog"
import PageTransitionDemo from "@/registry/freeui/examples/page-transition-demo"

export const metadata: Metadata = {
  title: "Motion",
  description:
    "Try FreeUI's Reveal presets and copy the code, see pages change, and see the motion every item shares: the entrance ease, durations, the interaction spring and reduced motion.",
}

// The playground swaps these for the chosen values. Each is a token the highlighter colours like the
// value it stands for, a string or a number, so the code is highlighted here, once, at build time.
const SLOTS: Record<Slot, string> = { preset: "PRESET", duration: "91.1", delay: "92.2", stagger: "93.3" }

/** The code for the playground's preview: one Reveal around the cards, or a RevealGroup with one Reveal each. */
function snippetCode(key: SnippetKey) {
  const delay = key.endsWith("-delay")
  if (key.startsWith("group")) {
    return [
      `import { Reveal, RevealGroup } from "@/components/ui/reveal"`,
      ``,
      `<RevealGroup`,
      `  preset="${SLOTS.preset}"`,
      ...(delay ? [`  delay={${SLOTS.delay}}`] : []),
      `  stagger={${SLOTS.stagger}}`,
      `  className="grid gap-3 sm:grid-cols-3"`,
      `>`,
      `  {launches.map((launch) => (`,
      `    <Reveal key={launch.title} duration={${SLOTS.duration}}>`,
      `      <LaunchCard {...launch} />`,
      `    </Reveal>`,
      `  ))}`,
      `</RevealGroup>`,
    ].join("\n")
  }
  return [
    `import { Reveal } from "@/components/ui/reveal"`,
    ``,
    `<Reveal preset="${SLOTS.preset}" duration={${SLOTS.duration}}${delay ? ` delay={${SLOTS.delay}}` : ""}>`,
    `  <div className="grid gap-3 sm:grid-cols-3">`,
    `    {launches.map((launch) => (`,
    `      <LaunchCard key={launch.title} {...launch} />`,
    `    ))}`,
    `  </div>`,
    `</Reveal>`,
  ].join("\n")
}

const PAGES_CODE = `// app/page.tsx
export default function Stories() {
  return (
    <PageTransition preset="rise">
      <Link href="/spring">
        <SharedElement name="spring" className="aspect-4/5 overflow-hidden rounded-xl">
          <Cover />
        </SharedElement>
        Spring release
      </Link>
    </PageTransition>
  )
}

// app/spring/page.tsx
export default function Spring() {
  return (
    <PageTransition preset="rise">
      <Link href="/" transitionTypes={["nav-back"]}>
        All stories
      </Link>
      <SharedElement name="spring" className="aspect-5/2 overflow-hidden rounded-xl">
        <Cover />
      </SharedElement>
      <h1>Spring release</h1>
    </PageTransition>
  )
}`

async function snippets() {
  const keys: SnippetKey[] = ["single", "single-delay", "group", "group-delay"]
  const entries = await Promise.all(
    keys.map(async (key) => {
      const code = snippetCode(key)
      return [key, { code, html: await highlight(code) }] as const
    })
  )
  return Object.fromEntries(entries) as Record<SnippetKey, Snippet>
}

/** The catalogue's moving parts, so items that land later show up here on their own. */
function motionItems() {
  const components = getEntries("component")
  const inCategory = (id: string) => components.filter((entry) => entry.category === id)
  const title = (id: string) => componentCategories.find((category) => category.id === id)?.title ?? id
  return [
    { title: title("motion"), entries: inCategory("motion") },
    { title: title("text"), entries: inCategory("text").filter((entry) => entry.dependencies?.includes("motion")) },
    { title: title("backgrounds"), entries: inCategory("backgrounds") },
    { title: "Blocks", entries: ["scroll-story"].flatMap((name) => getEntry(name) ?? []) },
  ].filter((group) => group.entries.length > 0)
}

function Token({
  title,
  value,
  visual,
  children,
}: {
  title: string
  value: string
  visual?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground">
      <div className="flex flex-col gap-1">
        <h3 className="font-medium">{title}</h3>
        <code className="font-mono text-xs text-muted-foreground">{value}</code>
      </div>
      {visual ? <div className="flex flex-1 flex-col *:flex-1">{visual}</div> : null}
      <p className="text-sm leading-6 text-muted-foreground">{children}</p>
    </div>
  )
}

const inlineCode = "font-mono text-[0.9em] whitespace-nowrap text-foreground"

export default async function MotionPage() {
  return (
    <article className="flex flex-col gap-14">
      <header className="flex flex-col gap-4">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Motion</h1>
        <p className="max-w-2xl leading-7 text-muted-foreground">
          FreeUI animates with one motion language: one entrance curve, one range of durations, one spring and one
          rule for reduced motion. That is why a button, a background and a page of blocks feel like one product. Try
          it on Reveal, then copy the code.
        </p>
      </header>

      <MotionPlayground snippets={await snippets()} slots={SLOTS} />

      <section aria-labelledby="tokens" className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 id="tokens" className="font-display text-2xl font-semibold tracking-tight">
            The tokens
          </h2>
          <p className="max-w-2xl leading-7 text-muted-foreground">Every FreeUI item moves by these four.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Token title="Entrance ease" value="cubic-bezier(0.22, 1, 0.36, 1)" visual={<EaseCurve />}>
            Entrances leave fast and land softly. They cover almost 90% of the distance in the first third of the
            time, then slow gently into place. In Motion it is <code className={inlineCode}>ease: [0.22, 1, 0.36, 1]</code>.
          </Token>
          <Token title="Entrance duration" value="0.4 to 0.7 s" visual={<DurationScale />}>
            Entrances take 0.4 to 0.7 seconds with that ease. Small things sit at the short end, and large ones
            that travel further sit at the long end. Reveal defaults to 0.7.
          </Token>
          <Token title="Interaction spring" value={`{ type: "spring", stiffness: 400, damping: 32 }`} visual={<SpringDemo />}>
            Anything that answers a click, a tap or a drag moves on a spring close to this one, not over a fixed
            duration. This one settles in under 0.4 seconds and overshoots by only 1.5%.
          </Token>
          <Token title="Reduced motion" value="transition={reduce ? { duration: 0 } : …}">
            With reduced motion on, every item starts from the same first frame and lands in the same place, and
            only the transition changes, to an instant cut or a short fade. The first frame has to match because
            the page is drawn before the browser reports the setting.
          </Token>
        </div>
      </section>

      <section aria-labelledby="pages" className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 id="pages" className="font-display text-2xl font-semibold tracking-tight">
            Between pages
          </h2>
          <p className="max-w-2xl leading-7 text-muted-foreground">
            <Link href="/components/page-transition" className="text-foreground underline underline-offset-4">
              Page Transition
            </Link>{" "}
            carries the same motion from one page to the next. The old page clears in 0.18 seconds and the new one
            comes to rest 0.42 seconds after the click. A picture that is on both pages grows from one place into the
            other. Open a launch to see it.
          </p>
        </div>
        <ComponentPreview preview={<PageTransitionDemo />} code={<CodeBlock code={PAGES_CODE} />} height={640} />
      </section>

      <section aria-labelledby="items" className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 id="items" className="font-display text-2xl font-semibold tracking-tight">
            Components and blocks that move
          </h2>
          <p className="max-w-2xl leading-7 text-muted-foreground">
            Movement is the main job of these items. Each one has a reduced-motion branch.
          </p>
        </div>
        {motionItems().map((group) => (
          <div key={group.title} className="flex flex-col gap-3">
            <h3 className="text-sm font-medium">{group.title}</h3>
            <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {group.entries.map((entry) => (
                <li key={entry.name}>
                  <Link
                    href={`/${kinds[entry.kind].path}/${entry.name}`}
                    className="flex h-full flex-col rounded-xl border px-4 py-3 transition-colors outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <span className="font-medium">{entry.title}</span>
                    <span className="line-clamp-2 text-sm text-muted-foreground">{entry.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </article>
  )
}
