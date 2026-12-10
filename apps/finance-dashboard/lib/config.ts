/** What the whole app reads: the name, the money and the day. */

export const APP_NAME = "Halcyon"

/** Every amount is shown in this currency and every number and date in this locale. */
export const CURRENCY = "USD"
export const LOCALE = "en-US"

/**
 * The day the app takes as today. The sample data ends on it, so the pages read the same whenever
 * you open them, and the server and the browser always agree. With your own data, work out the day
 * from the request or the account's time zone and pass it down in its place.
 */
export const TODAY = "2026-12-09"

/**
 * Where the app sits on its site, such as "/demo", when that is not the top. Next.js adds it to its
 * own links. Plain anchors and pictures add it themselves. See next.config.ts.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ""
