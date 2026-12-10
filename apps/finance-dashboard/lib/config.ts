/** What the whole app reads: the name, the money and the address. */

export const APP_NAME = "Halcyon"

/** Every amount is shown in this currency and every number and date in this locale. */
export const CURRENCY = "USD"
export const LOCALE = "en-US"

/**
 * Where the app sits on its site, such as "/demo", when that is not the top. Next.js adds it to its
 * own links. Plain anchors and pictures add it themselves. See next.config.ts.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ""
