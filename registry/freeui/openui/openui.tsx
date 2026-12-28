"use client"

/**
 * FreeUI for OpenUI (https://github.com/thesysdev/openui): the pieces a model may answer with.
 *
 * On the server, send the text in lib/openui-prompt.ts as the system prompt. On the page, give what
 * the model writes to <OpenUIAnswer>, whole or while it streams. After you change a piece here,
 * write the prompt again: openuiLibrary.prompt(promptOptions).
 */
import {
  createLibrary,
  defineComponent,
  Renderer,
  useIsStreaming,
  useTriggerAction,
  type PromptOptions,
  type RendererProps,
} from "@openuidev/react-lang"
import * as React from "react"
import { z } from "zod/v4"

import { cn } from "@/lib/utils"
import { AgentSteps as FreeAgentSteps, type AgentStep } from "@/registry/freeui/blocks/agent-steps"
import { ApprovalCard as FreeApprovalCard } from "@/registry/freeui/blocks/approval-card"
import { BudgetProgress } from "@/registry/freeui/blocks/budget-progress"
import { PlanEditor } from "@/registry/freeui/blocks/plan-editor"
import { StatCards as FreeStatCards, type StatCard } from "@/registry/freeui/blocks/stat-cards"
import {
  AnimatedAccordion,
  AnimatedAccordionContent,
  AnimatedAccordionItem,
  AnimatedAccordionTrigger,
} from "@/registry/freeui/ui/animated-accordion"
import { AnimatedCheckbox } from "@/registry/freeui/ui/animated-checkbox"
import { AnimatedCombobox } from "@/registry/freeui/ui/animated-combobox"
import { AnimatedInput } from "@/registry/freeui/ui/animated-input"
import { AnimatedSwitch } from "@/registry/freeui/ui/animated-switch"
import {
  AnimatedTabs,
  AnimatedTabsContent,
  AnimatedTabsList,
  AnimatedTabsTrigger,
} from "@/registry/freeui/ui/animated-tabs"
import { AreaChart } from "@/registry/freeui/ui/area-chart"
import { AsyncButton } from "@/registry/freeui/ui/async-button"
import { BarChart as FreeBarChart } from "@/registry/freeui/ui/bar-chart"
import { DataTable as FreeDataTable, type Column } from "@/registry/freeui/ui/data-table"
import { DonutChart as FreeDonutChart } from "@/registry/freeui/ui/donut-chart"
import { ScrollTimeline } from "@/registry/freeui/ui/scroll-timeline"
import { TextDiff as FreeTextDiff } from "@/registry/freeui/ui/text-diff"

// While the model writes, a prop can be missing, cut short or of the wrong type. These read what
// is there and leave out the rest, so a half-written line never breaks the page.
type Part = { props?: Record<string, unknown> } | null | undefined

const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])
const parts = (value: unknown) => (list(value) as Part[]).map((part) => part?.props ?? {})
const text = (value: unknown) => (typeof value === "string" || typeof value === "number" ? String(value) : undefined)
const texts = (value: unknown) => list(value).flatMap((item) => text(item) || [])
const number = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : undefined)
const oneOf = <T extends string>(value: unknown, options: readonly T[]) => options.find((option) => option === value)
/** An ISO date, or a month such as 2026-11 as its first day. */
const isoDate = (value: unknown) => {
  const date = text(value)?.match(/^\d{4}-\d{2}(-\d{2})?$/)
  if (!date) return undefined
  const day = date[1] ? date[0] : `${date[0]}-01`
  return Number.isNaN(Date.parse(day)) ? undefined : day
}

const FORMATS = ["currency", "number", "percent"] as const
type Format = (typeof FORMATS)[number]
const STEP_STATUS = ["pending", "running", "done", "failed"] as const
const RISKS = ["low", "medium", "high"] as const

/** What the figures are in. The app says so, not the model. */
const Money = React.createContext({ currency: "USD", locale: "en-US" })

function useFormat() {
  const { currency, locale } = React.use(Money)
  return (value: unknown, format?: Format) => {
    const figure = number(value)
    if (figure === undefined || !format) return text(value) ?? ""
    if (format === "percent") return figure.toLocaleString(locale, { style: "percent", maximumFractionDigits: 1 })
    if (format === "number") return figure.toLocaleString(locale)
    const cents = Number.isInteger(figure) ? 0 : 2
    return figure.toLocaleString(locale, { style: "currency", currency, minimumFractionDigits: cents, maximumFractionDigits: cents })
  }
}

/**
 * Sends what someone did back to the app, as an event of type continue_conversation: a sentence
 * for the chat, and the same as data in params.context.
 */
function useAnswer() {
  const trigger = useTriggerAction()
  return (message: string, context: Record<string, unknown>) =>
    trigger(message, undefined, { type: "continue_conversation", params: { context } })
}

function Card({ title, className, children }: { title?: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("rounded-2xl border bg-card p-5 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30", className)}>
      {title ? <h2 className="mb-4 text-sm font-medium">{title}</h2> : null}
      {children}
    </section>
  )
}

// OpenUI's prompt carries each piece's description, never the notes on its props, so what the
// model must know is said there. Props are optional where they can be: OpenUI drops the whole
// piece when a required one is wrong. A format comes before the figures it is for, or they are
// drawn one way and then the other as they stream.

const Text = defineComponent({
  name: "Text",
  description: "A short paragraph, for what no other piece shows better. Plain words, no markdown.",
  props: z.object({ text: z.string() }),
  component: ({ props }) => <p className="max-w-prose leading-7">{text(props.text)}</p>,
})

const Stat = defineComponent({
  name: "Stat",
  description:
    'One figure in StatCards. Percentages are fractions, in value and in change: 12% is 0.12, down 8% is -0.08. change is relative to the figure before, never an amount: from 3.4% to 2.1% is -0.38. changeLabel says what it compares with, such as "vs last month". trend is past values, oldest first, only when you were given them. goodWhen is "down" for costs and waiting.',
  props: z.object({
    label: z.string(),
    format: z.enum(FORMATS).optional(),
    value: z.number(),
    change: z.number().optional(),
    changeLabel: z.string().optional(),
    trend: z.array(z.number()).optional(),
    goodWhen: z.enum(["up", "down"]).optional(),
  }),
  component: () => null,
})

const StatCards = defineComponent({
  name: "StatCards",
  description: "Two to four key figures in a row.",
  props: z.object({ stats: z.array(Stat.ref) }),
  component: function StatCardsPiece({ props }) {
    const money = React.use(Money)
    const stats = parts(props.stats).flatMap((stat, index): StatCard[] => {
      const label = text(stat.label)
      const value = number(stat.value)
      if (!label || value === undefined) return []
      const trend = list(stat.trend).flatMap((point) => number(point) ?? [])
      return [
        {
          id: String(index),
          label,
          value,
          format: oneOf(stat.format, FORMATS) ?? "number",
          change: number(stat.change),
          changeLabel: text(stat.changeLabel),
          trend: trend.length > 1 ? trend : undefined,
          goodWhen: oneOf(stat.goodWhen, ["up", "down"] as const),
        },
      ]
    })
    return stats.length ? <FreeStatCards stats={stats} {...money} /> : null
  },
})

const Series = defineComponent({
  name: "Series",
  description: "One set of bars or one line, with a value for each label or date, in order.",
  props: z.object({ name: z.string(), values: z.array(z.number()) }),
  component: () => null,
})

const BarChart = defineComponent({
  name: "BarChart",
  description:
    "Compares amounts across a few categories or periods. series is always an array, even of one. Percentages are fractions.",
  props: z.object({
    title: z.string(),
    format: z.enum(FORMATS).optional(),
    labels: z.array(z.string()),
    series: z.array(Series.ref),
  }),
  component: function BarChartPiece({ props }) {
    const show = useFormat()
    const labels = texts(props.labels)
    const series = parts(props.series).filter((one) => text(one.name))
    if (!labels.length || !series.length) return null
    const format = oneOf(props.format, FORMATS) ?? "number"
    const title = text(props.title) ?? "Chart"
    return (
      <Card title={title}>
        <FreeBarChart
          label={title}
          keys={series.map((one, index) => ({ id: String(index), label: text(one.name)! }))}
          data={labels.map((label, at) => ({
            label,
            values: Object.fromEntries(series.map((one, index) => [String(index), number(list(one.values)[at]) ?? 0])),
          }))}
          formatValue={(value) => show(value, format)}
          height={220}
        />
      </Card>
    )
  },
})

const LineChart = defineComponent({
  name: "LineChart",
  description:
    "How amounts change over time, for five dates or more. dates are written 2026-11-30, or 2026-11 for a month. series is always an array, even of one. Percentages are fractions.",
  props: z.object({
    title: z.string(),
    format: z.enum(FORMATS).optional(),
    dates: z.array(z.string()),
    series: z.array(Series.ref),
  }),
  component: function LineChartPiece({ props }) {
    const show = useFormat()
    const { locale } = React.use(Money)
    const dates = list(props.dates).map(isoDate)
    const series = parts(props.series).flatMap((one, index) => {
      const label = text(one.name)
      const points = list(one.values).flatMap((point, at) => {
        const value = number(point)
        const date = dates[at]
        return value === undefined || !date ? [] : [{ date, value }]
      })
      return label && points.length > 1 ? [{ id: String(index), label, points }] : []
    })
    if (!series.length) return null
    const format = oneOf(props.format, FORMATS) ?? "number"
    const title = text(props.title) ?? "Chart"
    return (
      <Card title={title}>
        <AreaChart
          label={title}
          series={series}
          variant={series.length > 1 ? "line" : "area"}
          formatValue={(value) => show(value, format)}
          locale={locale}
          height={240}
        />
      </Card>
    )
  },
})

const Slice = defineComponent({
  name: "Slice",
  description: "One part in DonutChart.",
  props: z.object({ label: z.string(), value: z.number() }),
  component: () => null,
})

const DonutChart = defineComponent({
  name: "DonutChart",
  description: "How a total splits into two to six parts. The shares are worked out for you.",
  props: z.object({ title: z.string(), format: z.enum(FORMATS).optional(), slices: z.array(Slice.ref) }),
  component: function DonutChartPiece({ props }) {
    const show = useFormat()
    const { locale } = React.use(Money)
    const slices = parts(props.slices).flatMap((slice, index) => {
      const label = text(slice.label)
      const value = number(slice.value)
      return label && value !== undefined && value > 0 ? [{ id: String(index), label, value }] : []
    })
    if (!slices.length) return null
    const format = oneOf(props.format, FORMATS) ?? "number"
    const title = text(props.title) ?? "Chart"
    return (
      <Card title={title}>
        <FreeDonutChart label={title} data={slices} formatValue={(value) => show(value, format)} locale={locale} />
      </Card>
    )
  },
})

const Col = defineComponent({
  name: "Col",
  description:
    "A column of DataTable. Give a format to columns of numbers, and write their cells as numbers. Percentages are fractions.",
  props: z.object({ header: z.string(), format: z.enum(FORMATS).optional() }),
  component: () => null,
})

const DataTable = defineComponent({
  name: "DataTable",
  description: "Rows to compare or look up, sortable by any column. rows holds one array per row, in column order.",
  props: z.object({
    title: z.string(),
    columns: z.array(Col.ref),
    rows: z.array(z.array(z.union([z.string(), z.number()]))),
  }),
  component: function DataTablePiece({ props }) {
    const show = useFormat()
    const streaming = useIsStreaming()
    const { locale } = React.use(Money)
    type Row = { id: string; cells: unknown[] }
    const rows = list(props.rows).map((cells, index): Row => ({ id: String(index), cells: list(cells) }))
    const columns = parts(props.columns).flatMap((column, index): Column<Row>[] => {
      const header = text(column.header)
      if (!header) return []
      const format = oneOf(column.format, FORMATS)
      return [
        {
          id: String(index),
          header,
          align: format ? "end" : "start",
          cell: (row) => show(row.cells[index], format),
          sortValue: (row) => (format ? (number(row.cells[index]) ?? 0) : (text(row.cells[index]) ?? "")),
        },
      ]
    })
    // The empty table is taller than its first row, so wait for one rather than shrink.
    if (!columns.length || (streaming && !rows.length)) return null
    const title = text(props.title) ?? "Table"
    return (
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium">{title}</h2>
        <FreeDataTable
          caption={title}
          columns={columns}
          rows={rows}
          getRowId={(row) => row.id}
          empty="Nothing here yet."
          locale={locale}
        />
      </section>
    )
  },
})

const Limit = defineComponent({
  name: "Limit",
  description: "One category in Budget: what it may spend, and what it has spent.",
  props: z.object({ category: z.string(), limit: z.number(), spent: z.number() }),
  component: () => null,
})

const Budget = defineComponent({
  name: "Budget",
  description: "Money spent against a limit, by category. It adds up the total and marks what is over.",
  props: z.object({ title: z.string(), period: z.string().optional(), limits: z.array(Limit.ref) }),
  component: function BudgetPiece({ props }) {
    const money = React.use(Money)
    const seen = new Set<string>()
    const budgets = parts(props.limits).flatMap((one) => {
      const category = text(one.category)
      const limit = number(one.limit)
      const spent = number(one.spent)
      if (!category || seen.has(category) || limit === undefined || spent === undefined) return []
      seen.add(category)
      return [{ category, limit, spent }]
    })
    if (!budgets.length) return null
    return <BudgetProgress title={text(props.title)} period={text(props.period)} budgets={budgets} {...money} />
  },
})

const Step = defineComponent({
  name: "Step",
  description:
    "One step of AgentSteps. detail is what it found, or why it failed. duration only when you were given it.",
  props: z.object({
    title: z.string(),
    status: z.enum(STEP_STATUS),
    detail: z.string().optional(),
    duration: z.string().optional(),
  }),
  component: () => null,
})

const AgentSteps = defineComponent({
  name: "AgentSteps",
  description: "Work that is under way or finished, step by step, with how each step went.",
  props: z.object({ title: z.string(), steps: z.array(Step.ref) }),
  component: function AgentStepsPiece({ props }) {
    const steps = parts(props.steps).flatMap((step, index): AgentStep[] => {
      const title = text(step.title)
      const status = oneOf(step.status, STEP_STATUS)
      return title && status
        ? [{ id: String(index), title, status, detail: text(step.detail), duration: text(step.duration) }]
        : []
    })
    return steps.length ? <FreeAgentSteps title={text(props.title)} steps={steps} /> : null
  },
})

const PlanStep = defineComponent({
  name: "PlanStep",
  description: "One step of Plan.",
  props: z.object({ title: z.string(), detail: z.string().optional() }),
  component: () => null,
})

const Plan = defineComponent({
  name: "Plan",
  description: "What you propose to do, before you do it. People edit and reorder the steps, then run them.",
  props: z.object({ title: z.string(), steps: z.array(PlanStep.ref) }),
  component: function PlanPiece({ props }) {
    const answer = useAnswer()
    const streaming = useIsStreaming()
    const steps = parts(props.steps).flatMap((step, index) => {
      const title = text(step.title)
      return title ? [{ id: String(index), title, detail: text(step.detail) }] : []
    })
    if (!steps.length) return null
    const title = text(props.title) ?? "Plan"
    // Locked while it is written, then a new editor that keeps the steps itself.
    if (streaming) return <PlanEditor key="writing" title={title} steps={steps} locked />
    return (
      <PlanEditor
        key="written"
        title={title}
        defaultSteps={steps}
        onRun={(final) =>
          void answer(`Run the plan "${title}": ${final.map((step, at) => `${at + 1}. ${step.title}`).join(" ")}`, {
            kind: "plan",
            title,
            steps: final.map((step) => step.title),
          })
        }
      />
    )
  },
})

const Detail = defineComponent({
  name: "Detail",
  description: "One fact in ApprovalCard.",
  props: z.object({ label: z.string(), value: z.string() }),
  component: () => null,
})

const ApprovalCard = defineComponent({
  name: "ApprovalCard",
  description:
    'Asks the person before one thing that is hard to undo: sending, paying, deleting. title is that thing as an instruction, such as "Delete 38 projects".',
  props: z.object({
    title: z.string(),
    risk: z.enum(RISKS).optional(),
    details: z.array(Detail.ref),
    reason: z.string().optional(),
  }),
  component: function ApprovalCardPiece({ props }) {
    const answer = useAnswer()
    const streaming = useIsStreaming()
    const title = text(props.title)
    if (!title) return null
    return (
      // Nobody should approve a request that is still being written.
      <div inert={streaming}>
        <FreeApprovalCard
          title={title}
          risk={oneOf(props.risk, RISKS) ?? "high"}
          details={parts(props.details).flatMap((detail) => {
            const label = text(detail.label)
            return label ? [{ label, value: text(detail.value) ?? "" }] : []
          })}
          reason={text(props.reason)}
          // The model wrote this card, so a yes to it says nothing about what would really run.
          // The app checks the request itself before it acts.
          onApprove={() => void answer(`Approved: ${title}`, { kind: "approval", title, approved: true })}
          onDeny={(reason) =>
            void answer(`Denied: ${title}${reason ? `. ${reason}` : ""}`, {
              kind: "approval",
              title,
              approved: false,
              reason,
            })
          }
        />
      </div>
    )
  },
})

const TextDiff = defineComponent({
  name: "TextDiff",
  description: "A rewrite of someone's text, with every change marked. before is their text, word for word.",
  props: z.object({ title: z.string(), before: z.string(), after: z.string() }),
  component: function TextDiffPiece({ props }) {
    const streaming = useIsStreaming()
    const before = text(props.before)
    const after = text(props.after)
    if (!before) return null
    return (
      <Card title={text(props.title)}>
        {/* Half a rewrite would mark the rest of the text as deleted. */}
        {streaming || !after ? (
          <p className="leading-7 whitespace-pre-line">{after || before}</p>
        ) : (
          <FreeTextDiff before={before} after={after} />
        )}
      </Card>
    )
  },
})

const AccordionItem = defineComponent({
  name: "AccordionItem",
  description: "One question and its answer in Accordion.",
  props: z.object({ title: z.string(), text: z.string() }),
  component: () => null,
})

const Accordion = defineComponent({
  name: "Accordion",
  description: "Several questions with their answers, or topics people open one at a time.",
  props: z.object({ items: z.array(AccordionItem.ref) }),
  component: function AccordionPiece({ props }) {
    const items = parts(props.items).filter((item) => text(item.title))
    if (!items.length) return null
    return (
      <AnimatedAccordion defaultValue={["0"]}>
        {items.map((item, index) => (
          <AnimatedAccordionItem key={index} value={String(index)}>
            <AnimatedAccordionTrigger>{text(item.title)}</AnimatedAccordionTrigger>
            <AnimatedAccordionContent>{text(item.text)}</AnimatedAccordionContent>
          </AnimatedAccordionItem>
        ))}
      </AnimatedAccordion>
    )
  },
})

const Event = defineComponent({
  name: "Event",
  description: 'One entry in Timeline. when is a date, a time or a day as people read it, such as "Tue 3 Feb".',
  props: z.object({ when: z.string(), title: z.string(), text: z.string().optional() }),
  component: () => null,
})

const Timeline = defineComponent({
  name: "Timeline",
  description: "Dated events in order: a schedule, an itinerary, a history.",
  props: z.object({ title: z.string(), events: z.array(Event.ref) }),
  component: function TimelinePiece({ props }) {
    const steps = parts(props.events).flatMap((event) => {
      const title = text(event.title)
      return title ? [{ title, label: text(event.when), body: text(event.text) }] : []
    })
    if (!steps.length) return null
    return (
      <Card title={text(props.title)}>
        <ScrollTimeline steps={steps} />
      </Card>
    )
  },
})

const Checklist = defineComponent({
  name: "Checklist",
  description: "Things for the person to do or bring, which they tick off.",
  props: z.object({ title: z.string(), items: z.array(z.string()) }),
  component: function ChecklistPiece({ props }) {
    const items = texts(props.items)
    if (!items.length) return null
    return (
      <Card title={text(props.title)}>
        <div className="flex flex-col gap-3">
          {items.map((item, index) => (
            <AnimatedCheckbox key={index} label={item} strike />
          ))}
        </div>
      </Card>
    )
  },
})

const TextField = defineComponent({
  name: "TextField",
  description: "A field of Form to type in. Never ask for passwords, card numbers or other secrets.",
  props: z.object({
    label: z.string(),
    type: z.enum(["text", "email", "number", "date"]).optional(),
    required: z.boolean().optional(),
    hint: z.string().optional(),
  }),
  component: () => null,
})

const Select = defineComponent({
  name: "Select",
  description: "A field of Form to choose one option in.",
  props: z.object({ label: z.string(), options: z.array(z.string()), hint: z.string().optional() }),
  component: () => null,
})

const Toggle = defineComponent({
  name: "Toggle",
  description: "A field of Form that is on or off.",
  props: z.object({ label: z.string(), on: z.boolean().optional(), hint: z.string().optional() }),
  component: () => null,
})

const Form = defineComponent({
  name: "Form",
  description:
    'Asks for what you need to know, all at once, instead of question by question. submit is the button\'s words, such as "Find flights".',
  props: z.object({
    title: z.string(),
    submit: z.string(),
    fields: z.array(z.union([TextField.ref, Select.ref, Toggle.ref])),
  }),
  component: function FormPiece({ props }) {
    const answer = useAnswer()
    const streaming = useIsStreaming()
    const fields = (list(props.fields) as (Part & { typeName?: string })[]).flatMap((field, index) => {
      const label = text(field?.props?.label)
      return label ? [{ name: `field-${index}`, kind: field!.typeName, label, props: field!.props! }] : []
    })
    if (!fields.length) return null
    const title = text(props.title) ?? "Form"
    const submit = (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const values = Object.fromEntries(
        fields.map((field) => [field.label, field.kind === "Toggle" ? data.has(field.name) : String(data.get(field.name) ?? "")])
      )
      const lines = Object.entries(values).filter(([, value]) => value !== "")
      const words = lines.map(([label, value]) => `${label}: ${typeof value === "boolean" ? (value ? "yes" : "no") : value}`)
      void answer(`${title}. ${words.join("; ")}`, { kind: "form", title, values })
    }
    return (
      <Card title={title}>
        <form onSubmit={submit} inert={streaming} className="flex flex-col gap-4">
          {fields.map(({ name, kind, label, props: field }) => {
            const hint = text(field.hint)
            if (kind === "Select") {
              const options = [...new Set(texts(field.options))].map((option) => ({ value: option, label: option }))
              return <AnimatedCombobox key={name} name={name} label={label} description={hint} placeholder="Choose one" options={options} />
            }
            if (kind === "Toggle") {
              // Its first state is read once, so it waits for the whole form.
              const key = streaming ? `${name}-writing` : name
              return <AnimatedSwitch key={key} name={name} label={label} description={hint} defaultChecked={field.on === true} />
            }
            const type = oneOf(field.type, ["text", "email", "number", "date"] as const) ?? "text"
            return (
              <AnimatedInput
                key={name}
                name={name}
                label={label}
                description={hint}
                type={type}
                step={type === "number" ? "any" : undefined}
                required={field.required === true}
              />
            )
          })}
          <AsyncButton type="submit" className="self-start">
            {text(props.submit) ?? "Send"}
          </AsyncButton>
        </form>
      </Card>
    )
  },
})

const Suggestions = defineComponent({
  name: "Suggestions",
  description:
    "Two to four things the person may want to ask next, in their words, each a button that sends it. Last on the page, if at all.",
  props: z.object({ prompts: z.array(z.string()) }),
  component: function SuggestionsPiece({ props }) {
    const answer = useAnswer()
    const streaming = useIsStreaming()
    const prompts = texts(props.prompts)
    if (!prompts.length) return null
    return (
      <div inert={streaming} className="flex flex-wrap gap-2">
        {prompts.map((prompt, index) => (
          <button
            key={index}
            type="button"
            onClick={() => void answer(prompt, { kind: "suggestion" })}
            className="rounded-full border bg-background px-3.5 py-2 text-left text-sm transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {prompt}
          </button>
        ))}
      </div>
    )
  },
})

/** What a page or a tab may hold. */
const CONTENT = [
  Text,
  StatCards,
  BarChart,
  LineChart,
  DonutChart,
  DataTable,
  Budget,
  AgentSteps,
  Plan,
  ApprovalCard,
  TextDiff,
  Accordion,
  Timeline,
  Checklist,
  Form,
] as const

const content = z.union(CONTENT.map((piece) => piece.ref) as unknown as [z.ZodType, z.ZodType, ...z.ZodType[]])

const Tab = defineComponent({
  name: "Tab",
  description: "One view in Tabs.",
  props: z.object({ label: z.string(), children: z.array(content) }),
  component: () => null,
})

const Tabs = defineComponent({
  name: "Tabs",
  description: "Two to five views of one subject, when people need one at a time, such as a plan for each day.",
  props: z.object({ title: z.string(), tabs: z.array(Tab.ref) }),
  component: function TabsPiece({ props, renderNode }) {
    const tabs = parts(props.tabs).filter((tab) => text(tab.label))
    if (!tabs.length) return null
    return (
      <AnimatedTabs defaultValue="0">
        <AnimatedTabsList aria-label={text(props.title)}>
          {tabs.map((tab, index) => (
            <AnimatedTabsTrigger key={index} value={String(index)}>
              {text(tab.label)}
            </AnimatedTabsTrigger>
          ))}
        </AnimatedTabsList>
        {tabs.map((tab, index) => (
          <AnimatedTabsContent key={index} value={String(index)}>
            <div className="flex flex-col gap-6 pt-2">{renderNode(tab.children)}</div>
          </AnimatedTabsContent>
        ))}
      </AnimatedTabs>
    )
  },
})

const Page = defineComponent({
  name: "Page",
  description:
    "The whole answer: a heading, one line under it that says the answer itself, then only the pieces it needs, from top to bottom.",
  props: z.object({
    title: z.string(),
    summary: z.string(),
    children: z.array(z.union([content, Tabs.ref, Suggestions.ref])),
  }),
  component: ({ props, renderNode }) => (
    <div className="flex min-w-0 flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{text(props.title)}</h1>
        <p className="text-muted-foreground">{text(props.summary)}</p>
      </header>
      {renderNode(props.children)}
    </div>
  ),
})

const PIECES = [
  Page,
  ...CONTENT,
  Tabs,
  Suggestions,
  Stat,
  Series,
  Slice,
  Col,
  Limit,
  Step,
  PlanStep,
  Detail,
  AccordionItem,
  Event,
  TextField,
  Select,
  Toggle,
  Tab,
]

export const openuiLibrary = createLibrary({ root: "Page", components: PIECES })

/** What the prompt says besides OpenUI's syntax and the pieces. */
export const promptOptions: PromptOptions = {
  additionalRules: [
    "Use only facts and figures you were given, or can work out from them. Never invent history, trends, durations, causes or consequences. Leave the argument out, or write null.",
    "Say each thing once. Do not repeat the same figures in a second piece.",
    "Write plain lines of openui-lang. No JSON, no code fence, no name = value inside a call.",
  ],
}

/** What the model has written, made ready to draw. OpenUIAnswer does this for you. */
export function readAnswer(written: string, streaming = false) {
  // Models now and then leave out the name of the page, and OpenUI draws nothing without it.
  const named = /^\s*root\s*=/m.test(written) ? written : written.replace(/^\s*Page\((?=\s*")/m, "root = Page(")
  // A number waits until it is whole: "0." cannot be read yet, and 48210 would show as 4, 48, 482.
  return streaming ? named.replace(/-?\d[\d.]*$|-$/, "") : named
}

export interface OpenUIAnswerProps extends Pick<RendererProps, "onAction" | "onError"> {
  /** What the model has written so far. */
  response: string
  /** Whether it is still writing. Buttons and fields wait until it is done. */
  streaming?: boolean
  /** ISO 4217 currency of every amount. */
  currency?: string
  /** Locale of every number and date. */
  locale?: string
}

/** Draws an answer in FreeUI as the model writes it. */
export function OpenUIAnswer({ response, streaming = false, currency = "USD", locale = "en-US", onAction, onError }: OpenUIAnswerProps) {
  const money = React.useMemo(() => ({ currency, locale }), [currency, locale])
  return (
    <Money value={money}>
      <Renderer
        library={openuiLibrary}
        response={readAnswer(response, streaming)}
        isStreaming={streaming}
        onAction={onAction}
        onError={onError}
      />
    </Money>
  )
}
