export const metadata = { title: "Kite API" }

export default function DocsIntroduction() {
  return (
    <>
      <h1>Kite API</h1>
      <p>
        The Kite API lets you create launches, keep their checklists in step with your tools, and publish launch pages
        from your own code. It is a JSON API over HTTPS with predictable URLs and standard status codes.
      </p>
      <h2 id="what-you-can-build">What you can build</h2>
      <ul>
        <li>Create a launch whenever a release is tagged in your repository.</li>
        <li>Keep checklist tasks in step with your issue tracker, both ways.</li>
        <li>Publish the launch page the minute your deploy finishes.</li>
      </ul>
      <h2 id="concepts">How it is organised</h2>
      <p>Everything belongs to a workspace. Inside it, the API has three main resources.</p>
      <h3 id="launches">Launches</h3>
      <p>
        A launch has a name, a date and an owner. Moving its date moves every task that depends on it, so your plan
        stays honest.
      </p>
      <h3 id="tasks">Tasks</h3>
      <p>
        Tasks belong to a launch. Each has an owner, a due date and a status: <code>todo</code>, <code>doing</code> or{" "}
        <code>done</code>.
      </p>
      <h3 id="launch-pages">Launch pages</h3>
      <p>A launch page is what your customers see. You can write it with the team and schedule it to publish.</p>
      <h2 id="versions">Versions</h2>
      <p>
        Every request names a version in the <code>Kite-Version</code> header. The current version is{" "}
        <code>2026-11-01</code>. Old versions keep working for a year after a new one ships.
      </p>
      <h2 id="next-steps">Next steps</h2>
      <p>
        Make your first request in the <a href="/docs/quickstart">Quickstart</a>, then read how{" "}
        <a href="/docs/authentication">authentication</a> works before you ship.
      </p>
    </>
  )
}
