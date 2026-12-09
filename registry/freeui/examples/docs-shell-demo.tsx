import { DocsShell } from "@/registry/freeui/blocks/docs-shell"

/**
 * A scrolling frame, so the header and sidebars stay put while the page moves under them. Its
 * scroll-pt-20 does for the frame what the header does for html, so headings land below the header.
 */
export default function DocsShellDemo() {
  return (
    <div className="h-[760px] scroll-pt-20 overflow-y-auto bg-background">
      <DocsShell
        current="#quickstart"
        search={
          <button
            type="button"
            aria-label="Search docs"
            className="flex h-9 items-center gap-2 rounded-lg border bg-muted/40 px-2.5 text-sm text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:w-56 sm:px-3"
          >
            <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 shrink-0">
              <circle cx="7" cy="7" r="4.25" stroke="currentColor" strokeWidth={1.5} />
              <path d="m10.25 10.25 3.25 3.25" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
            </svg>
            <span className="hidden sm:inline">Search docs…</span>
          </button>
        }
        prev={{ label: "Introduction", href: "#introduction" }}
        next={{ label: "Authentication", href: "#authentication" }}
      >
        <h1>Quickstart</h1>
        <p>
          Install the Kite CLI, connect it to your workspace and send your first launch from the terminal. It takes
          about five minutes.
        </p>

        <h2 id="install-the-cli">Install the CLI</h2>
        <p>The CLI needs Node.js 20 or later. Install it globally with npm, then check that it runs.</p>
        <pre>
          <code>{"npm install --global @kite/cli\nkite --version"}</code>
        </pre>

        <h2 id="create-a-project">Create a project</h2>
        <p>
          A project holds the launches, checklists and people for one product. Run <code>kite init</code> in an
          empty folder and answer the prompts.
        </p>
        <h3 id="choose-a-template">Choose a template</h3>
        <p>Each template starts the project with a checklist. You can change every task later.</p>
        <table>
          <thead>
            <tr>
              <th>Template</th>
              <th>Starts with</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>blank</code>
              </td>
              <td>An empty checklist</td>
            </tr>
            <tr>
              <td>
                <code>saas</code>
              </td>
              <td>Pricing page, changelog and launch email tasks</td>
            </tr>
            <tr>
              <td>
                <code>mobile</code>
              </td>
              <td>App review and staged rollout tasks</td>
            </tr>
          </tbody>
        </table>
        <h3 id="set-your-api-key">Set your API key</h3>
        <p>
          Create a key under Settings, then API keys. The CLI reads it from the <code>KITE_API_KEY</code> environment
          variable, so the key never ends up in your project files.
        </p>

        <h2 id="send-your-first-launch">Send your first launch</h2>
        <p>
          Give the launch a name and a date. Kite copies the template&apos;s checklist into it and assigns each task
          to the person who owns it.
        </p>
        <pre>
          <code>{'kite launch create "Spring release" --date 2027-03-18\nkite launch open "Spring release"'}</code>
        </pre>
        <p>The second command opens the launch in your browser, where the whole team can follow the timeline.</p>

        <h2 id="next-steps">Next steps</h2>
        <p>
          Your project is set up and the first launch is on the calendar. These pages pick up where this one ends.
        </p>
        <ul>
          <li>
            <a href="#authentication">Authentication</a> explains scopes and how to rotate a key.
          </li>
          <li>
            <a href="#webhooks">Webhooks</a> send launch events to Slack or to your own services.
          </li>
          <li>
            The <a href="#cli">CLI reference</a> lists every command and flag.
          </li>
        </ul>
      </DocsShell>
    </div>
  )
}
