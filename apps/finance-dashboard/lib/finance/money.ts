/** Cents, not the floating point crumbs that adding dollars leaves behind. */
export const cents = (n: number) => Math.round(n * 100) / 100

export const sum = (values: number[]) => cents(values.reduce((total, value) => total + value, 0))

/** Whether a change has a percentage. One from nothing, or from one side of it to the other, has none. */
export const hasPercent = (then: number, now: number) => then * now > 0

/** The change from then to now as a fraction: 0.0142 is up 1.42%. It is rounded, but not so that it shows. */
export const changeBetween = (then: number, now: number) =>
  then === 0 ? 0 : Math.round(((now - then) / Math.abs(then)) * 1e6) / 1e6
