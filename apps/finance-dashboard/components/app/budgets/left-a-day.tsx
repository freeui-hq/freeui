import type { leftToSpend } from "@/lib/finance/planning"
import { formatMoney } from "@/lib/format"

/** What is left to spend as so much a day, and what has been set aside from it. */
export function LeftADay({ left, perDay, days, setAside }: ReturnType<typeof leftToSpend>) {
  return (
    <>
      {left > 0 ? (
        <>
          <span className="tabular-nums">{formatMoney(perDay)}</span> {days === 1 ? "today" : `a day for ${days} days`}
        </>
      ) : left < 0 ? (
        "Over what you planned for the month"
      ) : (
        "Nothing for the rest of the month"
      )}
      {setAside > 0 ? (
        <>
          , with <span className="tabular-nums">{formatMoney(setAside)}</span> set aside for bills
        </>
      ) : null}
    </>
  )
}
