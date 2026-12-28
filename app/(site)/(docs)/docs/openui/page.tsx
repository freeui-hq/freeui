import type { Metadata } from "next"
import Link from "next/link"

import { CodeBlock } from "@/components/site/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { OpenUIDemo } from "@/components/site/openui-demo"
import { registryItemUrl } from "@/config/site"

export const metadata: Metadata = {
  title: "FreeUI for OpenUI",
  description:
    "Let a language model answer with FreeUI components: charts, tables, forms, plans and approvals, drawn as they stream, in your theme.",
}

const PIECES: [string, string][] = [
  ["Figures", "StatCards, BarChart, LineChart, DonutChart, DataTable, Budget"],
  ["Agents", "AgentSteps, Plan, ApprovalCard, TextDiff"],
  ["Reading", "Text, Accordion, Timeline, Tabs"],
  ["Asking", "Form, Checklist, Suggestions"],
]

const PNPM = `allowBuilds:
  "@openuidev/lang-core": false`

const SERVER = `import { openuiPrompt } from "@/lib/openui-prompt"

export async function POST(request: Request) {
  const { messages } = await request.json()
  const stream = await yourModel.stream({
    system: \`\${openuiPrompt}\\n\\nYou answer questions about orders at Kite.\`,
    messages,
  })
  return new Response(stream)
}`

const PAGE = `import { OpenUIAnswer } from "@/components/openui"

<OpenUIAnswer
  response={answer}
  streaming={isLoading}
  currency="EUR"
  locale="de-DE"
  onAction={(event) => {
    // What the person did, as a sentence, and as data in event.params?.context.
    send(event.humanFriendlyMessage)
  }}
/>`

const CONTEXT = `// Approve or Deny on an ApprovalCard
{ kind: "approval", title: "Send the launch email", approved: true }

// A Form
{ kind: "form", title: "Find a hotel", values: { Nights: "2", "Breakfast included": true } }

// Run on a Plan, with the steps as the person left them
{ kind: "plan", title: "After it is sent", steps: ["Watch replies for a day"] }`

const OWN = `// components/openui.tsx
const Weather = defineComponent({
  name: "Weather",
  description: "Today's weather in one place. Degrees are Celsius.",
  props: z.object({ place: z.string(), degrees: z.number() }),
  component: ({ props }) => <WeatherCard place={props.place} degrees={props.degrees} />,
})

// Then add Weather to CONTENT, and write the prompt again:
// openuiLibrary.prompt(promptOptions)`

const inlineCode = "font-mono text-[0.9em] text-foreground"
const link = "text-foreground underline underline-offset-4"

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h2 id={id} className="font-display text-2xl font-medium tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  )
}

export default function OpenUIPage() {
  return (
    <article className="flex flex-col gap-14">
      <header className="flex flex-col gap-4">
        <h1 className="font-display text-4xl font-medium tracking-[-0.035em] sm:text-5xl">FreeUI for OpenUI</h1>
        <p className="max-w-2xl leading-7 text-muted-foreground">
          <a href="https://github.com/thesysdev/openui" className={link}>
            OpenUI
          </a>{" "}
          is an open-source language a model writes instead of Markdown, so its answer can be a chart or a form. With
          this, those pieces are FreeUI&apos;s. They draw as the model writes, in your theme, and their code is in your
          project.
        </p>
      </header>

      <Section id="try" title="Try it">
        <p className="max-w-2xl leading-7 text-muted-foreground">
          These answers are written by hand and played at the pace of a model. Nothing here calls one.
        </p>
        <OpenUIDemo />
      </Section>

      <Section id="install" title="Install">
        <InstallCommand url={registryItemUrl("openui")} />
        <p className="max-w-2xl leading-7 text-muted-foreground">
          This writes <code className={inlineCode}>components/openui.tsx</code>,{" "}
          <code className={inlineCode}>lib/openui-prompt.ts</code> and every FreeUI component they use. It needs a React
          project with Tailwind CSS v4 and shadcn/ui.
        </p>
        <p className="max-w-2xl leading-7 text-muted-foreground">
          OpenUI&apos;s own package sends pseudonymous statistics when it is installed, and works without them. With pnpm,
          say no before you install: recent versions stop at a script nobody has decided on, and nothing is written.
        </p>
        <CodeBlock code={PNPM} title="pnpm-workspace.yaml" lang="bash" />
        <p className="max-w-2xl leading-7 text-muted-foreground">
          With npm, yarn or bun, set <code className={inlineCode}>OPENUI_TELEMETRY_DISABLED=1</code> in the shell you
          install from.
        </p>
      </Section>

      <Section id="use" title="Use it">
        <p className="max-w-2xl leading-7 text-muted-foreground">
          Send the prompt from your server, with your product&apos;s own rules after it. Any model that follows a system
          prompt can write it.
        </p>
        <CodeBlock code={SERVER} title="app/api/chat/route.ts" />
        <p className="max-w-2xl leading-7 text-muted-foreground">
          Give the text to <code className={inlineCode}>OpenUIAnswer</code> as it arrives. Buttons and fields wait until
          the answer is complete.
        </p>
        <CodeBlock code={PAGE} title="components/chat.tsx" />
        <p className="max-w-2xl leading-7 text-muted-foreground">
          When someone presses a button, your app gets it as data too, in{" "}
          <code className={inlineCode}>event.params.context</code>.
        </p>
        <CodeBlock code={CONTEXT} />
      </Section>

      <Section id="pieces" title="What a model can use">
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {PIECES.map(([title, names]) => (
            <div key={title} className="flex flex-col gap-1">
              <dt className="font-medium">{title}</dt>
              <dd className="leading-7 text-muted-foreground">{names}</dd>
            </div>
          ))}
        </dl>
        <p className="max-w-2xl leading-7 text-muted-foreground">To add one of your own, define it beside the others:</p>
        <CodeBlock code={OWN} />
      </Section>

      <Section id="trust" title="Before you ship">
        <ul className="flex max-w-2xl list-disc flex-col gap-3 pl-5 leading-7 text-muted-foreground">
          <li>
            <strong className="font-medium text-foreground">Check approvals on your server.</strong> The model writes the
            card, so a yes to its words does not prove what would run. Match it to the real request before you act.
          </li>
          <li>
            <strong className="font-medium text-foreground">Give it the figures.</strong> The prompt tells the model not to
            make up numbers, and it mostly listens. It can still copy one wrong: in our tests a model once turned 31,200
            into 200. Where a figure matters, check it against your own data before you show it.
          </li>
          <li>
            <strong className="font-medium text-foreground">Watch for errors.</strong>{" "}
            <code className={inlineCode}>onError</code> lists what the model got wrong once it is done. The page leaves
            those pieces out and shows the rest.
          </li>
        </ul>
        <p className="max-w-2xl leading-7 text-muted-foreground">
          Building the chat around it? Start with{" "}
          <Link href="/blocks/chat-thread" className={link}>
            Chat Thread
          </Link>{" "}
          and{" "}
          <Link href="/blocks/prompt-composer" className={link}>
            Prompt Composer
          </Link>
          .
        </p>
      </Section>
    </article>
  )
}
