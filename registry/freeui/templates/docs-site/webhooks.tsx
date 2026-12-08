export const metadata = { title: "Webhooks" }

export default function DocsWebhooks() {
  return (
    <>
      <h1>Webhooks</h1>
      <p>Kite sends an HTTPS POST to your endpoint when something you subscribed to happens in a launch.</p>
      <h2 id="events">Events</h2>
      <table>
        <thead>
          <tr>
            <th>Event</th>
            <th>Sent when</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>launch.date_changed</code>
            </td>
            <td>A launch moves, with the old and the new date.</td>
          </tr>
          <tr>
            <td>
              <code>task.completed</code>
            </td>
            <td>Someone marks a task done.</td>
          </tr>
          <tr>
            <td>
              <code>page.published</code>
            </td>
            <td>A launch page goes live.</td>
          </tr>
        </tbody>
      </table>
      <h2 id="verifying-signatures">Verifying signatures</h2>
      <p>
        Each request has a <code>Kite-Signature</code> header: an HMAC of the body with your endpoint secret. Check it
        before you trust the payload.
      </p>
      <pre>
        <code>{`import { createHmac, timingSafeEqual } from "node:crypto"

export function isFromKite(body: string, signature: string, secret: string) {
  const expected = Buffer.from(createHmac("sha256", secret).update(body).digest("hex"))
  const received = Buffer.from(signature)
  return expected.length === received.length && timingSafeEqual(expected, received)
}`}</code>
      </pre>
      <h2 id="retries">Retries</h2>
      <p>
        Answer with any 2xx status within ten seconds. Otherwise Kite tries again after one minute, ten minutes and an
        hour, then marks the delivery failed in Settings, then Webhooks.
      </p>
    </>
  )
}
