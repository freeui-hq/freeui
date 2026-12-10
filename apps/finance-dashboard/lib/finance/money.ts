/** Cents, not the floating point crumbs that adding dollars leaves behind. */
export const cents = (n: number) => Math.round(n * 100) / 100

export const sum = (values: number[]) => cents(values.reduce((total, value) => total + value, 0))

/** Whether a change has a percentage. One from nothing, or from one side of it to the other, has none. */
export const hasPercent = (then: number, now: number) => then * now > 0

/** The change from then to now as a fraction, to four places: 0.0142 is up 1.42%. */
export const changeBetween = (then: number, now: number) =>
  then === 0 ? 0 : Math.round(((now - then) / Math.abs(then)) * 1e4) / 1e4
