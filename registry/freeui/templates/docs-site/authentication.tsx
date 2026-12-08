export const metadata = { title: "Authentication" }

export default function DocsAuthentication() {
  return (
    <>
      <h1>Authentication</h1>
      <p>Every request carries an API key in the Authorization header. Keys belong to a workspace, not to a person.</p>
      <h2 id="api-keys">API keys</h2>
      <p>
        Send the key as a bearer token. Requests without one, or with a key that was revoked, get{" "}
        <code>401 Unauthorized</code>.
      </p>
      <pre>
        <code>{`Authorization: Bearer kite_live_...`}</code>
      </pre>
      <h2 id="scopes">Scopes</h2>
      <p>Give each key only what it needs. A key used by your CI to publish pages has no reason to delete launches.</p>
      <table>
        <thead>
          <tr>
            <th>Scope</th>
            <th>Lets the key</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>launches:read</code>
            </td>
            <td>Read launches, tasks and launch pages.</td>
          </tr>
          <tr>
            <td>
              <code>launches:write</code>
            </td>
            <td>Create and change launches and tasks.</td>
          </tr>
          <tr>
            <td>
              <code>pages:publish</code>
            </td>
            <td>Publish and schedule launch pages.</td>
          </tr>
        </tbody>
      </table>
      <h2 id="rotating-keys">Rotating keys</h2>
      <ol>
        <li>Create a new key with the same scopes.</li>
        <li>Deploy it everywhere the old one is used.</li>
        <li>Revoke the old key. Requests that still use it fail at once.</li>
      </ol>
      <h2 id="errors">Errors</h2>
      <p>
        <code>401</code> means the key is missing or revoked. <code>403</code> means the key is valid but lacks the
        scope, and the message names the scope it needs.
      </p>
    </>
  )
}
