import { ChangelogTimeline, type ChangelogEntry } from "@/registry/freeui/blocks/changelog-timeline"
import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"
import { NewsletterSignup } from "@/registry/freeui/blocks/newsletter-signup"

export const metadata = {
  title: "Kite changelog",
  description: "Every Kite release, newest first: new features, improvements and fixes.",
}

const NAVIGATION = [
  { label: "Features", href: "/#features" },
  { label: "Customers", href: "/#customers" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Changelog", href: "/changelog" },
]

const RELEASES: ChangelogEntry[] = [
  {
    version: "3.2",
    date: "Dec 2, 2026",
    dateTime: "2026-12-02",
    title: "Launch pages you can schedule",
    summary:
      "Write the launch page with the team, then set it to publish at the minute you launch. Kite also posts the changelog entry and sends the email.",
    tags: ["new"],
    changes: [
      "Schedule a launch page, a changelog post and an email together",
      "Preview links for reviewers outside your workspace",
      "Custom domains for launch pages on the Business plan",
    ],
  },
  {
    version: "3.1",
    date: "Nov 18, 2026",
    dateTime: "2026-11-18",
    title: "Dependencies on the timeline",
    summary:
      "Tasks can now wait on other tasks. Move one and everything that depends on it moves with it, so the plan never quietly breaks.",
    tags: ["new", "improved"],
    changes: [
      "Draw a dependency by dragging from one task to another",
      "A warning when a change would push the launch date",
      "Faster timeline for launches with more than 200 tasks",
    ],
  },
  {
    version: "3.0",
    date: "Nov 4, 2026",
    dateTime: "2026-11-04",
    title: "Kite 3: one timeline for every launch",
    summary:
      "Every launch in the workspace on a single timeline, so you can see when two launches compete for the same people or the same week.",
    tags: ["new"],
    changes: ["Workspace timeline across all launches", "Filters by team, owner and status", "Keyboard shortcuts for moving tasks"],
  },
  {
    version: "2.9",
    date: "Oct 21, 2026",
    dateTime: "2026-10-21",
    title: "Faster search and twelve fixes",
    summary:
      "Search now finds tasks, comments and launch pages as you type, and a dozen small things work the way they always should have.",
    tags: ["improved", "fixed"],
  },
  {
    version: "2.8",
    date: "Oct 7, 2026",
    dateTime: "2026-10-07",
    title: "Checklist templates for your team",
    summary:
      "Save any launch as a template. The next feature release, pricing change or event starts with the steps your team already trusts.",
    tags: ["new"],
    changes: [
      "Save a launch as a template, with owners kept as roles",
      "A shared library of templates for the workspace",
      "Start a launch from a template with one date",
    ],
  },
  {
    version: "2.7",
    date: "Sep 23, 2026",
    dateTime: "2026-09-23",
    title: "Slack and GitHub, both ways",
    summary:
      "Tasks link to pull requests and close when they merge, and launch updates post to the right Slack channel without anyone copying them over.",
    tags: ["new", "improved"],
    changes: ["Close a task when its pull request merges", "Post status changes to a Slack channel per launch", "Mention a teammate in Slack from a task comment"],
  },
  {
    version: "2.6",
    date: "Sep 9, 2026",
    dateTime: "2026-09-09",
    title: "Calmer notifications",
    summary:
      "One daily summary instead of a ping for every change, and an alert only when something you own is late or blocked.",
    tags: ["improved", "fixed"],
    changes: ["A daily summary at the time you choose", "Alerts only for late or blocked work you own", "Fixed duplicate emails when a task changed owner twice"],
  },
]

/**
 * A changelog page for a product site: every release on a timeline, newest first, and release
 * notes by email at the end. It installs at app/changelog/page.tsx, so the home page stays as it is.
 */
export default function ChangelogPage() {
  return (
    <>
      <NavbarFloating links={NAVIGATION} cta={{ label: "Start for free", href: "/#pricing" }} />
      <main>
        <ChangelogTimeline
          description="New features, improvements and fixes. A release every two weeks, newest first."
          entries={RELEASES}
          subscribe={{ label: "Get release notes by email", href: "#subscribe" }}
          older={null}
        />
        <div id="subscribe" className="scroll-mt-20">
          <NewsletterSignup
            title="Release notes in your inbox"
            description="One short email when a release ships: what changed, and what it means for your next launch."
            successDescription="You will hear from us when the next release ships."
            note="One email per release. Unsubscribe in one click."
            issues={null}
          />
        </div>
      </main>
      <FooterColumns />
    </>
  )
}
