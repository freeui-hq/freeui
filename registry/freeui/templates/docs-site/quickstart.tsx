export const metadata = { title: "Quickstart" }

export default function DocsQuickstart() {
  return (
    <>
      <h1>Quickstart</h1>
      <p>Create your first launch and add a task to it in about five minutes, with nothing but curl.</p>
      <h2 id="get-a-key">Get an API key</h2>
      <ol>
        <li>Open Kite and go to Settings, then API keys.</li>
        <li>Create a key with the <code>launches:write</code> scope.</li>
        <li>Copy it into an environment variable. You will not see it again.</li>
      </ol>
      <pre>
        <code>{`export KITE_API_KEY="kite_live_..."`}</code>
      </pre>
      <h2 id="create-a-launch">Create a launch</h2>
      <p>Send the name and the date. Kite answers with the new launch and its id.</p>
      <pre>
        <code>{`curl https://api.kite.example/v1/launches \\
  -H "Authorization: Bearer $KITE_API_KEY" \\
  -H "Kite-Version: 2026-11-01" \\
  -d name="Spring release" \\
  -d date="2027-03-12"`}</code>
      </pre>
      <h3 id="the-response">The response</h3>
      <pre>
        <code>{`{
  "id": "lch_8Hq2",
  "name": "Spring release",
  "date": "2027-03-12",
  "status": "planning",
  "tasks": []
}`}</code>
      </pre>
      <h2 id="add-a-task">Add a task</h2>
      <p>Tasks take an owner and a due date. A due date after the launch date is refused, so plans stay possible.</p>
      <pre>
        <code>{`curl https://api.kite.example/v1/launches/lch_8Hq2/tasks \\
  -H "Authorization: Bearer $KITE_API_KEY" \\
  -d title="Write the changelog" \\
  -d owner="ines@kite.example" \\
  -d due="2027-03-10"`}</code>
      </pre>
      <h3 id="errors">When something goes wrong</h3>
      <p>
        Errors come back with a status code and a message that says what to change, for example{" "}
        <code>422 due must be on or before the launch date</code>.
      </p>
      <h2 id="next-steps">Next steps</h2>
      <p>
        Before you go live, read <a href="/docs/authentication">Authentication</a> for scopes and key rotation,
        and <a href="/docs/webhooks">Webhooks</a> to hear when tasks change.
      </p>
    </>
  )
}
