import { Amount } from "@/components/app/amount"
import { toast } from "@/components/ui/toast-stack"
import { accountName } from "@/lib/finance/balances"
import type { Occurrence, State } from "@/lib/finance/types"
import { formatMoney } from "@/lib/format"
import { payBill } from "@/lib/store"

/** Pays a bill, or makes a transfer that did not go out, and says so with a way back. */
export function pay(state: State, bill: Occurrence) {
  const { recurring, amount } = bill
  const called = (account: string) => accountName(state, account).toLowerCase()
  const undo = payBill(bill)
  toast(recurring.kind === "transfer" ? `${recurring.name} is made` : `Paid ${recurring.name}`, {
    description: (
      <>
        <Amount>{formatMoney(amount)}</Amount> from {called(recurring.account)}
        {recurring.kind === "transfer" ? ` to ${called(recurring.to)}` : ""}.
      </>
    ),
    type: "success",
    action: { label: "Undo", onClick: undo },
  })
}
