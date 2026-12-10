import { Amount } from "@/components/app/amount"
import { toast } from "@/components/app/toast"
import { accountName } from "@/lib/finance/balances"
import type { Occurrence, State } from "@/lib/finance/types"
import { formatMoney } from "@/lib/format"
import { payBill } from "@/lib/store"

/** Pays a bill, makes a transfer that did not go out, or takes in pay, and says so with a way back. */
export function pay(state: State, bill: Occurrence) {
  const { recurring, amount } = bill
  const called = (account: string) => accountName(state, account).toLowerCase()
  const undo = payBill(bill)
  const done = {
    bill: `Paid ${recurring.name}`,
    subscription: `Paid ${recurring.name}`,
    transfer: `${recurring.name} is made`,
    income: `${recurring.name} has arrived`,
  }
  toast(done[recurring.kind], {
    description: (
      <>
        <Amount>{formatMoney(amount)}</Amount> {recurring.kind === "income" ? "into" : "from"} {called(recurring.account)}
        {recurring.kind === "transfer" ? ` to ${called(recurring.to)}` : ""}.
      </>
    ),
    type: "success",
    action: { label: "Undo", onClick: undo },
  })
}
