import { expect, test } from "@playwright/test"

// The demo's first card expires after 180 seconds, and saving a denial takes it half a second.
test("an approval card does not expire while a decision is being saved", async ({ page }) => {
  await page.clock.install()
  await page.goto("/view/approval-card")
  const card = page.locator('[data-slot="approval-card"]').first()
  const time = card.getByText(/^Expires in/)
  await expect(time).toBeVisible()
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000))

  // Up to the moment the last second starts, then most of the way through it.
  await page.clock.runFor(170_000)
  for (let i = 0; i < 120 && (await time.textContent()) !== "Expires in 1s"; i++) {
    await page.clock.runFor(100)
  }
  await expect(time).toHaveText("Expires in 1s")
  await page.clock.runFor(700)

  // The save that starts now ends after the countdown would have.
  await card.getByRole("button", { name: "Deny" }).click()
  await card.locator("form button[type=submit]").click()
  await page.clock.runFor(450)
  await expect(card).toHaveAttribute("data-status", "waiting")
  await page.clock.runFor(200)
  await expect(card).toHaveAttribute("data-status", "denied")
})
