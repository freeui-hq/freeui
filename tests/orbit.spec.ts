import { expect, test } from "@playwright/test"

// A turning layer with a size of its own swings its corners past its box, so the page grew wider than
// a phone and shrank back as the rings turned. The rings are stepped through a whole turn rather than
// watched, so the widest moment is always among the samples.
for (const width of [320, 390]) {
  test(`a turning orbit never widens a ${width}px page`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width, height: 844 }, reducedMotion: "no-preference" })
    const page = await context.newPage()
    await page.goto("/view/orbit", { waitUntil: "networkidle" })
    const { turning, overflow } = await page.evaluate(() => {
      const turns = document.getAnimations().filter((animation) => (animation as CSSAnimation).animationName === "fui-orbit")
      const turning = turns.filter((animation) => animation.playState === "running").length
      const overflow: Record<string, number> = {}
      for (let degrees = 0; degrees < 360; degrees += 5) {
        for (const turn of turns) {
          turn.pause()
          turn.currentTime = (Number(turn.effect!.getComputedTiming().duration) * degrees) / 360
        }
        const { scrollWidth, clientWidth } = document.documentElement
        if (scrollWidth > clientWidth) overflow[`${degrees}deg`] = scrollWidth - clientWidth
      }
      return { turning, overflow }
    })
    await context.close()

    expect(turning).toBeGreaterThan(0)
    expect(overflow).toEqual({})
  })
}
