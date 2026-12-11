import { vi } from "vitest"

// The tests count in dollars, write dates in English and say Halcyon, whatever the app does now.
vi.mock("@/lib/config", async (original) => ({
  ...(await original<typeof import("@/lib/config")>()),
  APP_NAME: "Halcyon",
  CURRENCY: "USD",
  LOCALE: "en-US",
  WEEK_START: 0,
}))

// Nothing is sent from here, for when the store sends what people change to your API.
vi.stubGlobal("fetch", async () => new Response())
vi.stubGlobal("location", { reload() {} })
