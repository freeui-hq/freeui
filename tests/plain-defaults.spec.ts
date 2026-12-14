import { expect, test } from "@playwright/test"

// What a block shows without props is what an agent ships, so the defaults claim nothing a site
// would have to back up: no sample faces vouching for it, no made-up customers, no rating and no
// count. These changes are too small for the screenshots to catch.
test("blocks claim no proof by default", async ({ page }) => {
  const faces: string[] = []
  page.on("request", (request) => {
    if (request.url().includes("/images/people/")) faces.push(`${page.url()} ${new URL(request.url()).pathname}`)
  })
  for (const name of ["hero-grid", "testimonials-wall", "testimonial-quote", "team-grid", "waitlist-signup"]) {
    await page.goto(`/view/${name}`, { waitUntil: "networkidle" })
  }
  expect(faces).toEqual([])

  await page.goto("/view/hero-grid", { waitUntil: "networkidle" })
  await expect(page.getByText(/\d[\d,]*\+/)).toHaveCount(0)

  await page.goto("/view/app-showcase", { waitUntil: "networkidle" })
  await expect(page.getByText(/\d[\d,]* reviews/)).toHaveCount(0)

  await page.goto("/view/waitlist-signup", { waitUntil: "networkidle" })
  await expect(page.getByText(/waiting/)).toHaveCount(0)

  await page.goto("/view/logo-marquee", { waitUntil: "networkidle" })
  const strip = page.getByLabel("Customer logos")
  await expect(strip).toContainText("Customer logo")
  await expect(strip).not.toContainText(/Fernhill|Northpeak|Lumio|Kestrel|Brightline|Monolith|Parallax|Tidewater/)

  // The sentence that names customers in words says what goes there, too. The demo's first one is the default.
  await page.goto("/view/customers-sentence", { waitUntil: "networkidle" })
  const sentence = page.locator('[data-slot="customers-sentence"]').first()
  await expect(sentence).toContainText("Customer name")
  await expect(sentence).not.toContainText(/Fernhill|Northpeak|Lumio|Kestrel|Brightline|Monolith|Parallax|Tidewater/)
})

// A shine across a button is decoration a site has in one place at most, so the blocks that have a
// main button leave it plain until they are given shine, and templates built on them stay plain.
// At rest a Shine Button looks almost like a plain one, so the screenshots cannot tell them apart.
test("blocks shine only when asked", async ({ page }) => {
  const shine = page.locator('[data-slot="shine-button"]')
  for (const name of [
    "navbar-floating",
    "hero-grid",
    "hero-showcase",
    "pricing-toggle",
    "not-found-scramble",
    "saas-landing",
    "mobile-app",
  ]) {
    await page.goto(`/view/${name}`, { waitUntil: "networkidle" })
    await expect(shine, name).toHaveCount(0)
  }

  // The demo gives its first panel shine and leaves the second plain.
  await page.goto("/view/cta-aurora", { waitUntil: "networkidle" })
  await expect(shine).toHaveCount(1)
  await expect(shine).toHaveText("Start for free")
})
