import type { ApprovalDetail } from "@/registry/freeui/blocks/approval-card"
import type { PlanStep } from "@/registry/freeui/blocks/plan-editor"
import type { ContextItem } from "@/registry/freeui/ui/context-meter"

/** Where a run stands. "plan" waits for someone to start it, "waiting" for a yes or a no. */
export type Phase =
  "planning" | "plan" | "running" | "waiting" | "paused" | "done" | "failed" | "stopped"

export type Note = { id: string; role: "user" | "assistant"; content: string }

export type Run = {
  id: string
  title: string
  /** What the person asked for, which opens the thread. */
  ask: string
  phase: Phase
  steps: PlanStep[]
  /** The step the run is at, and the milliseconds it has spent on it. */
  at: number
  into: number
  /** What a person decided about a high-risk step, by its id. */
  decisions: Record<string, "approved" | "denied">
  /** Steps that failed once and were tried again. */
  retried: string[]
  /** What was said after the plan. */
  notes: Note[]
  context: ContextItem[]
}

/** What a step does when it runs. Your agent answers this; here it is scripted. */
export type Work = {
  ms: number
  cost: number
  tokens: number
  model: "Kite Flash" | "Kite Pro"
  input?: unknown
  output?: unknown
  /** What the first attempt fails with. */
  error?: string
  approval?: { details: ApprovalDetail[]; reason: string; preview: string }
}

const WORK: Record<string, Work> = {
  brief: {
    ms: 2400,
    cost: 0.12,
    tokens: 9200,
    model: "Kite Flash",
    input: { query: "Kite 3.2 launch brief" },
    output: { file: "launch-brief.md", owner: "Lena", launch: "March 12, 9:00" },
  },
  calendar: {
    ms: 1800,
    cost: 0.04,
    tokens: 2100,
    model: "Kite Flash",
    input: { people: ["Lena", "Mateo", "Hana"], week: "March 9" },
    output: { out: [{ who: "Mateo", when: "Wednesday, from 14:00" }] },
  },
  draft: {
    ms: 4200,
    cost: 0.86,
    tokens: 21400,
    model: "Kite Pro",
    input: { kind: "email", audience: "Launch list" },
    output: "Draft saved as announcement-v2. 96 words.",
  },
  send: {
    ms: 1600,
    cost: 0.03,
    tokens: 900,
    model: "Kite Flash",
    input: { to: "launch-list", draft: "announcement-v2" },
    output: { accepted: 1240, bounced: 0 },
    approval: {
      details: [
        { label: "To", value: "1,240 people on the launch list" },
        { label: "Subject", value: "Plan your next launch on one timeline" },
      ],
      reason: "The draft matches the brief, and Lena set Thursday at 9:00.",
      preview:
        "Kite 3.2 puts every task, owner and date for a launch in one place, so the whole team sees what ships when.",
    },
  },
  testers: {
    ms: 2200,
    cost: 0.09,
    tokens: 6100,
    model: "Kite Flash",
    input: { plan: "team", activeWithinDays: 14, limit: 50 },
    output: { matched: 50 },
  },
  invites: {
    ms: 3200,
    cost: 0.41,
    tokens: 12800,
    model: "Kite Pro",
    input: { template: "beta-invite", count: 50 },
    output: "50 drafts saved.",
  },
  board: {
    ms: 1800,
    cost: 0.05,
    tokens: 1900,
    model: "Kite Flash",
    input: { name: "Kite 3.2 beta feedback" },
    output: { board: "Kite 3.2 beta feedback", columns: 4 },
  },
  numbers: {
    ms: 2600,
    cost: 0.18,
    tokens: 8800,
    model: "Kite Flash",
    input: { metric: "sign-ups", range: "last 7 days" },
    output: { signups: 612, trials: 148 },
    error: "The metrics service did not answer in 30 seconds. Nothing was changed.",
  },
  report: {
    ms: 3000,
    cost: 0.52,
    tokens: 14200,
    model: "Kite Pro",
    input: { format: "one page" },
    output: "Weekly report saved to the shared folder.",
  },
}

/** Steps people add to a plan have no script, so they get this. */
const ANY: Work = { ms: 2000, cost: 0.08, tokens: 3000, model: "Kite Flash", output: "Finished." }

export const workOf = (step: PlanStep) => WORK[step.id] ?? ANY

const BRIEF: PlanStep = {
  id: "brief",
  title: "Read Lena's launch brief",
  tool: "docs.search",
  risk: "low",
}
const WEEK: PlanStep = {
  id: "calendar",
  title: "Check who is in that week",
  tool: "calendar.freeBusy",
  risk: "low",
}
const DRAFT: PlanStep = {
  id: "draft",
  title: "Draft the announcement email",
  tool: "drafts.create",
  risk: "medium",
}
const SEND: PlanStep = {
  id: "send",
  title: "Send it to the launch list",
  tool: "email.send",
  risk: "high",
}

const BETA: PlanStep[] = [
  { id: "testers", title: "Pick fifty active teams", tool: "customers.query", risk: "low" },
  { id: "invites", title: "Draft an invitation for each", tool: "drafts.create", risk: "medium" },
  { id: "board", title: "Set up a feedback board", tool: "boards.create", risk: "medium" },
]

const REPORT: PlanStep[] = [
  { id: "numbers", title: "Pull last week's numbers", tool: "metrics.query", risk: "low" },
  { id: "report", title: "Write the weekly report", tool: "docs.write", risk: "medium" },
]

/** The plan for something new. Ask your agent for one here. */
export const planFor = (): PlanStep[] => [BRIEF, WEEK, DRAFT, SEND]

export const CONTEXT: ContextItem[] = [
  { id: "system", label: "Agent instructions", kind: "system", tokens: 2400 },
  { id: "tools", label: "14 tool definitions", kind: "tools", tokens: 11500 },
  { id: "brief", label: "launch-brief.md", kind: "files", tokens: 9400, removable: true },
  { id: "metrics", label: "metrics-q1.csv", kind: "files", tokens: 21300, removable: true },
]

const fresh = { into: 0, decisions: {}, retried: [], notes: [], context: CONTEXT }

export const RUNS: Run[] = [
  {
    ...fresh,
    id: "launch",
    title: "Announce Kite 3.2",
    ask: "Write the Kite 3.2 announcement from Lena's brief and send it to the launch list.",
    phase: "waiting",
    steps: [BRIEF, WEEK, DRAFT, SEND],
    at: 3,
  },
  {
    ...fresh,
    id: "beta",
    title: "Invite beta testers",
    ask: "Get fifty teams into the Kite 3.2 beta.",
    phase: "plan",
    steps: BETA,
    at: 0,
  },
  {
    ...fresh,
    id: "report",
    title: "Weekly report",
    ask: "Write this week's report for the team.",
    phase: "failed",
    steps: REPORT,
    at: 0,
    into: 2600,
  },
  {
    ...fresh,
    id: "calendar",
    title: "Find a launch week",
    ask: "When in March is everyone in?",
    phase: "done",
    steps: [BRIEF, WEEK],
    at: 2,
  },
]

export const SUGGESTIONS = [
  "Plan the launch of our mobile app",
  "Draft the changelog for Kite 3.2",
  "Find out why sign-ups dipped last week",
]
