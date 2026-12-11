import { parseAmount, writeAmount } from "@/lib/format"

/** The limit someone typed: undefined when they left it empty, for none, and null when it is not an amount. */
export const limitFrom = (text: string) => (text.trim() ? parseAmount(text) : undefined)

/** A limit as it would be typed. */
export const typed = (limit: number | undefined) =>
  limit === undefined ? "" : writeAmount(limit, { trailingZeroDisplay: "stripIfInteger" })
