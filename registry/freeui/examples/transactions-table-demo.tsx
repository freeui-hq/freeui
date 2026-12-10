import { TransactionsTable, type Transaction } from "@/registry/freeui/blocks/transactions-table"

const CHECKING = "Everyday checking"
const CARD = "Halcyon card"
const SAVINGS = "Rainy day savings"

// Three months of one Halcyon customer, newest first: pay on the 1st and the 15th (the Friday
// before when that is a weekend), rent, a monthly move to savings, the card paid off, and the
// everyday spending in between, with a returned jacket and three charges still pending. Moves to
// savings and card payments are transfers, so they count as neither money in nor money out.
const TRANSACTIONS: Transaction[] = [
  { id: "txn-0060", date: "2026-12-09", description: "Saffron House", category: "Dining", account: CARD, amount: -27.6, status: "pending" },
  { id: "txn-0059", date: "2026-12-09", description: "Lantern Coffee", category: "Dining", account: CARD, amount: -6.5, status: "pending" },
  { id: "txn-0058", date: "2026-12-08", description: "Pinewood Books", category: "Shopping", account: CARD, amount: -23.99, status: "pending", note: "A birthday present for Lena." },
  { id: "txn-0057", date: "2026-12-07", description: "Northline Transit", category: "Transport", account: CARD, amount: -2.75, status: "posted" },
  { id: "txn-0056", date: "2026-12-06", description: "Juniper Market", category: "Groceries", account: CARD, amount: -84.12, status: "posted" },
  { id: "txn-0055", date: "2026-12-05", description: "Maple & Rye", category: "Dining", account: CARD, amount: -52.7, status: "posted", note: "Team dinner, claimed back on the expense report." },
  { id: "txn-0054", date: "2026-12-04", description: "Kestrel Fitness", category: "Health", account: CARD, amount: -39, status: "posted" },
  { id: "txn-0053", date: "2026-12-03", description: "Brightwater Utilities", category: "Bills", account: CHECKING, amount: -96.4, status: "posted" },
  { id: "txn-0052", date: "2026-12-02", description: "Transfer from checking", category: "Transfers", account: SAVINGS, amount: 500, status: "posted", transfer: true },
  { id: "txn-0051", date: "2026-12-02", description: "Transfer to savings", category: "Transfers", account: CHECKING, amount: -500, status: "posted", transfer: true },
  { id: "txn-0050", date: "2026-12-01", description: "Rent", merchant: "Cedar Lane Apartments", category: "Housing", account: CHECKING, amount: -2150, status: "posted" },
  { id: "txn-0049", date: "2026-12-01", description: "Salary", merchant: "Fernhill", category: "Income", account: CHECKING, amount: 3500, status: "posted" },
  { id: "txn-0048", date: "2026-11-30", description: "Savings interest", category: "Income", account: SAVINGS, amount: 12.84, status: "posted" },
  { id: "txn-0047", date: "2026-11-28", description: "Orbit Mobile", category: "Bills", account: CHECKING, amount: -45, status: "posted" },
  { id: "txn-0046", date: "2026-11-27", description: "Harbor Pharmacy", category: "Health", account: CARD, amount: -14.25, status: "posted" },
  { id: "txn-0045", date: "2026-11-25", description: "Juniper Market", category: "Groceries", account: CARD, amount: -131.09, status: "posted", note: "Thanksgiving groceries. Split with Hana, she owes $65." },
  { id: "txn-0044", date: "2026-11-24", description: "Cadence Music", category: "Subscriptions", account: CARD, amount: -10.99, status: "posted" },
  { id: "txn-0043", date: "2026-11-21", description: "Rain jacket refund", merchant: "Northpeak Outfitters", category: "Shopping", account: CARD, amount: 148, status: "posted", note: "Returned it, too small. Ordering a medium instead." },
  { id: "txn-0042", date: "2026-11-20", description: "Payment received", category: "Transfers", account: CARD, amount: 1512.64, status: "posted", transfer: true },
  { id: "txn-0041", date: "2026-11-20", description: "Halcyon card payment", category: "Transfers", account: CHECKING, amount: -1512.64, status: "posted", transfer: true },
  { id: "txn-0040", date: "2026-11-18", description: "Lumio TV", category: "Subscriptions", account: CARD, amount: -15.99, status: "posted" },
  { id: "txn-0039", date: "2026-11-15", description: "Café Mirabel", category: "Dining", account: CARD, amount: -18.4, status: "posted" },
  { id: "txn-0038", date: "2026-11-14", description: "Northpeak Outfitters", category: "Shopping", account: CARD, amount: -148, status: "posted" },
  { id: "txn-0037", date: "2026-11-13", description: "Salary", merchant: "Fernhill", category: "Income", account: CHECKING, amount: 3500, status: "posted" },
  { id: "txn-0036", date: "2026-11-10", description: "Northline Transit", category: "Transport", account: CARD, amount: -98, status: "posted", note: "Monthly pass." },
  { id: "txn-0035", date: "2026-11-09", description: "Lantern Coffee", category: "Dining", account: CARD, amount: -6.25, status: "posted" },
  { id: "txn-0034", date: "2026-11-07", description: "Juniper Market", category: "Groceries", account: CARD, amount: -94.12, status: "posted" },
  { id: "txn-0033", date: "2026-11-04", description: "Kestrel Fitness", category: "Health", account: CARD, amount: -39, status: "posted" },
  { id: "txn-0032", date: "2026-11-03", description: "Brightwater Utilities", category: "Bills", account: CHECKING, amount: -88.12, status: "posted" },
  { id: "txn-0031", date: "2026-11-02", description: "Transfer from checking", category: "Transfers", account: SAVINGS, amount: 500, status: "posted", transfer: true },
  { id: "txn-0030", date: "2026-11-02", description: "Transfer to savings", category: "Transfers", account: CHECKING, amount: -500, status: "posted", transfer: true },
  { id: "txn-0029", date: "2026-11-02", description: "Rent", merchant: "Cedar Lane Apartments", category: "Housing", account: CHECKING, amount: -2150, status: "posted" },
  { id: "txn-0028", date: "2026-10-31", description: "Savings interest", category: "Income", account: SAVINGS, amount: 12.58, status: "posted" },
  { id: "txn-0027", date: "2026-10-30", description: "Salary", merchant: "Fernhill", category: "Income", account: CHECKING, amount: 3500, status: "posted" },
  { id: "txn-0026", date: "2026-10-28", description: "Orbit Mobile", category: "Bills", account: CHECKING, amount: -45, status: "posted" },
  { id: "txn-0025", date: "2026-10-24", description: "Juniper Market", category: "Groceries", account: CARD, amount: -102.33, status: "posted" },
  { id: "txn-0024", date: "2026-10-24", description: "Cadence Music", category: "Subscriptions", account: CARD, amount: -10.99, status: "posted" },
  { id: "txn-0023", date: "2026-10-22", description: "Café Mirabel", category: "Dining", account: CARD, amount: -14.8, status: "posted" },
  { id: "txn-0022", date: "2026-10-20", description: "Payment received", category: "Transfers", account: CARD, amount: 1284.37, status: "posted", transfer: true },
  { id: "txn-0021", date: "2026-10-20", description: "Halcyon card payment", category: "Transfers", account: CHECKING, amount: -1284.37, status: "posted", transfer: true },
  { id: "txn-0020", date: "2026-10-18", description: "Lumio TV", category: "Subscriptions", account: CARD, amount: -15.99, status: "posted" },
  { id: "txn-0019", date: "2026-10-17", description: "Ridgeway Fuel", category: "Transport", account: CARD, amount: -46.2, status: "posted" },
  { id: "txn-0018", date: "2026-10-15", description: "Salary", merchant: "Fernhill", category: "Income", account: CHECKING, amount: 3500, status: "posted" },
  { id: "txn-0017", date: "2026-10-10", description: "Juniper Market", category: "Groceries", account: CARD, amount: -71.06, status: "posted" },
  { id: "txn-0016", date: "2026-10-09", description: "Saffron House", category: "Dining", account: CARD, amount: -31.4, status: "posted" },
  { id: "txn-0015", date: "2026-10-05", description: "Brightwater Utilities", category: "Bills", account: CHECKING, amount: -79.65, status: "posted" },
  { id: "txn-0014", date: "2026-10-04", description: "Kestrel Fitness", category: "Health", account: CARD, amount: -39, status: "posted" },
  { id: "txn-0013", date: "2026-10-02", description: "Transfer from checking", category: "Transfers", account: SAVINGS, amount: 500, status: "posted", transfer: true },
  { id: "txn-0012", date: "2026-10-02", description: "Transfer to savings", category: "Transfers", account: CHECKING, amount: -500, status: "posted", transfer: true },
  { id: "txn-0011", date: "2026-10-01", description: "Rent", merchant: "Cedar Lane Apartments", category: "Housing", account: CHECKING, amount: -2150, status: "posted" },
  { id: "txn-0010", date: "2026-10-01", description: "Salary", merchant: "Fernhill", category: "Income", account: CHECKING, amount: 3500, status: "posted" },
  { id: "txn-0009", date: "2026-09-30", description: "Savings interest", category: "Income", account: SAVINGS, amount: 12.31, status: "posted" },
  { id: "txn-0008", date: "2026-09-28", description: "Orbit Mobile", category: "Bills", account: CHECKING, amount: -45, status: "posted" },
  { id: "txn-0007", date: "2026-09-26", description: "Juniper Market", category: "Groceries", account: CARD, amount: -112.18, status: "posted" },
  { id: "txn-0006", date: "2026-09-19", description: "Maple & Rye", category: "Dining", account: CARD, amount: -48.3, status: "posted", note: "Dinner for Mateo's birthday." },
  { id: "txn-0005", date: "2026-09-18", description: "Lumio TV", category: "Subscriptions", account: CARD, amount: -15.99, status: "posted" },
  { id: "txn-0004", date: "2026-09-15", description: "Salary", merchant: "Fernhill", category: "Income", account: CHECKING, amount: 3500, status: "posted" },
  { id: "txn-0003", date: "2026-09-14", description: "Northline Transit", category: "Transport", account: CARD, amount: -98, status: "posted", note: "Monthly pass." },
  { id: "txn-0002", date: "2026-09-11", description: "Lantern Coffee", category: "Dining", account: CARD, amount: -5.25, status: "posted" },
  { id: "txn-0001", date: "2026-09-10", description: "Juniper Market", category: "Groceries", account: CARD, amount: -86.4, status: "posted" },
]

export default function TransactionsTableDemo() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-8">
      <TransactionsTable
        transactions={TRANSACTIONS}
        description="Everyday checking, Halcyon card and Rainy day savings"
        today="2026-12-09"
      />
    </div>
  )
}
