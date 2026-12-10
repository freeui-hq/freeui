import { expect, test } from "./helpers"

/* The keyboard's place on a page, when what had the focus goes. */

test("after paying and unfreezing it is on what comes next", async ({ page }) => {
  await page.goto("/")
  const attention = page.getByRole("region", { name: "Needs your attention" })
  await attention.getByRole("button", { name: "Unfreeze card" }).press("Enter")
  const pay = attention.getByRole("button", { name: "Pay $39.00" })
  await expect(pay).toBeFocused()
  await pay.press("Enter")
  await expect(attention.getByText("Choose a goal")).toBeFocused()
})

test("after paying a bill, and after stopping one, it is on the next one", async ({ page }) => {
  await page.goto("/bills")
  await page.getByRole("button", { name: "Pay now for Kestrel Fitness" }).press("Enter")
  const next = page.getByRole("button", { name: "Change Northline Transit" })
  await expect(next).toBeFocused()
  await next.press("Enter")
  await page.getByRole("dialog").getByRole("button", { name: "Stop it" }).press("Enter")
  await expect(next).toBeHidden()
  await expect(page.getByRole("region", { name: "All of December" }).getByRole("button", { name: /^Change/ }).first()).toBeFocused()
})

test("after the last of a list it is on what it is part of", async ({ page }) => {
  await page.goto("/settings")
  const signOut = page.getByRole("button", { name: /^Sign out / })
  await signOut.first().press("Enter")
  await expect(signOut).toHaveCount(1)
  await expect(signOut).toBeFocused()
  await signOut.press("Enter")
  await expect(page.getByRole("heading", { name: "Security" })).toBeFocused()
})

test("after deleting, and after Undo, it is on the next one", async ({ page, isMobile }) => {
  await page.goto("/accounts/checking")
  const rows = page.getByRole("region", { name: "Transactions" }).getByRole("listitem").getByRole("button")
  const next = (await rows.nth(2).textContent()) ?? ""
  await rows.nth(1).press("Enter")
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).press("Enter")
  await expect(rows.nth(1)).toHaveText(next)
  await expect(rows.nth(1)).toBeFocused()
  // Those who only hear the toast are told how to get to it. A phone has no such keys.
  if (!isMobile) {
    await expect(page.getByRole("status").filter({ hasText: /Press (Alt|Option)\+T, then Tab, for Undo/ })).toHaveCount(1)
  }
  await page.keyboard.press("Alt+t")
  await expect(page.getByRole("listitem").filter({ hasText: "Deleted" })).toBeFocused()
  await page.getByRole("button", { name: "Undo" }).press("Enter")
  await expect(rows.nth(2)).toHaveText(next)
  await expect(rows.nth(2)).toBeFocused()
})

test("after deleting a goal it is on the next one", async ({ page }) => {
  await page.goto("/goals")
  await page.getByRole("button", { name: "Add money to A bike for the commute" }).press("Enter")
  const dialog = page.getByRole("dialog")
  await dialog.getByRole("radio", { name: "Change" }).click()
  await dialog.getByRole("button", { name: "Delete" }).press("Enter")
  await expect(page.getByRole("button", { name: "Add money to A place of our own" })).toBeFocused()
})
