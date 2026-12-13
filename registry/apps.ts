/**
 * Starter apps: projects of their own in apps/, each started with one command instead of added to a
 * project you have. The site shows them on /templates, and llms.txt and the agent skill list them.
 * `pnpm build` puts each one's live demo at /demo/<name>.
 */
export type App = {
  /** Its folder in apps/. */
  name: string
  title: string
  /** One sentence: what it is and what it does. */
  description: string
  /** A few words for the docs sidebar, where it stands out at the top. */
  pitch: string
  /** When to start from it, for people and for AI agents choosing. */
  whenToUse: string
  /** The folder that the command starts it in. */
  folder: string
  /** What else people search for when they want it. */
  tags: string[]
  /**
   * The date of its pictures, public/images/apps/<name>-<shot>-<theme>.webp. Pictures are cached for a
   * week, so a new picture gets a new date rather than replacing the file.
   */
  shot: string
}

export const apps: App[] = [
  {
    name: "finance-dashboard",
    title: "Halcyon, a finance dashboard",
    description:
      "A complete personal finance app: accounts, cards, transactions, budgets, bills, goals, investments and reports, with an assistant that answers questions about the money, over a year of sample data that adds up.",
    pitch: "A whole finance app with its data and tests. Start yours with one command.",
    whenToUse:
      "A signed-in product with many pages, such as a finance, banking, budgeting or analytics dashboard. It is a whole Next.js project with its own data layer, tests and sign-in screens, so start a new app from it. To add single dashboard sections to a project you already have, install the Dashboards blocks instead.",
    folder: "my-dashboard",
    shot: "2026-12-13",
    tags: ["dashboard", "finance", "bank", "banking", "budgeting", "investing", "money", "admin", "template", "starter", "nextjs"],
  },
]

const REPOSITORY = "https://github.com/freeui-hq/freeui"

export const appSource = (app: App) => `${REPOSITORY}/tree/main/apps/${app.name}`
export const appDemo = (app: App) => `/demo/${app.name}`
export const appCommand = (app: App) => `npx create-next-app@latest ${app.folder} --example ${appSource(app)}`
