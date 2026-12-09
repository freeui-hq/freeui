import { HoldingsTable, type Holding } from "@/registry/freeui/blocks/holdings-table"

// A Halcyon brokerage account at the close on December 9: six stocks at the Watchlist's prices,
// a bond fund and a real estate fund, each with its last 30 closes. Lumio and Tidewater are below
// what they cost.
const HOLDINGS: Holding[] = [
  {
    symbol: "KITE",
    name: "Kite Labs",
    shares: 52,
    price: 182.4,
    dayChange: 0.0124,
    cost: 6240,
    history: [
      162.28, 159.96, 157.72, 153.65, 153.36, 150.85, 153.06, 152.52, 155.17, 155.61, 154.53, 157.49, 155.19, 157.33, 158.58,
      157.7, 160.22, 165.11, 167.19, 165.42, 163.18, 167.05, 170.03, 173.44, 174.82, 172.37, 170.96, 175.5, 180.17, 182.4,
    ],
  },
  {
    symbol: "FERN",
    name: "Fernhill",
    shares: 140,
    price: 64.18,
    dayChange: -0.0086,
    cost: 8100,
    history: [
      62.67, 62.82, 62.3, 62.29, 62.99, 64.25, 64.4, 64.56, 62.94, 63.95, 63.32, 63.67, 63.69, 63.64, 63.38, 62.49, 62.51,
      63.71, 63.97, 64.05, 63.24, 64.62, 63.59, 63.99, 63.42, 63.99, 64.75, 65.93, 64.74, 64.18,
    ],
  },
  {
    symbol: "LUMO",
    name: "Lumio",
    shares: 180,
    price: 27.95,
    dayChange: 0.0317,
    cost: 5760,
    history: [
      22.79, 23.64, 23.77, 23.56, 24.07, 23.32, 23.69, 23.82, 25.01, 25.4, 25.56, 25.4, 25.34, 25.51, 25.37, 24.87, 23.93,
      23.49, 23.9, 25, 24.73, 24.48, 25.18, 25.11, 25.13, 26.93, 27.02, 27.65, 27.09, 27.95,
    ],
  },
  {
    symbol: "TIDE",
    name: "Tidewater",
    shares: 45,
    price: 112.36,
    dayChange: -0.0142,
    cost: 5490,
    history: [
      113.81, 111.71, 110.36, 108.32, 106.18, 106.39, 105.64, 106.98, 107.58, 107.69, 107.22, 106.64, 106.36, 106.02,
      107.3, 108.61, 108.78, 107.74, 108.47, 106.97, 107.93, 108.09, 108.29, 108.05, 109.22, 110.42, 111.32, 112.76,
      113.98, 112.36,
    ],
  },
  {
    symbol: "NPK",
    name: "Northpeak",
    shares: 85,
    price: 48.72,
    dayChange: 0.0045,
    cost: 3570,
    history: [
      43.79, 43.89, 44.1, 43.87, 43.91, 44.6, 45.4, 45.87, 44.41, 44.58, 44.34, 44.99, 45.27, 45.1, 45.51, 45.38, 45.62,
      45.32, 46, 46.28, 44.88, 44.94, 45.29, 45.38, 45.9, 46.77, 48.06, 48.84, 48.5, 48.72,
    ],
  },
  {
    symbol: "BRL",
    name: "Brightline",
    shares: 22.5,
    price: 215.9,
    dayChange: 0.0068,
    cost: 3780,
    history: [
      192.23, 188.14, 186.36, 186.79, 185.55, 187.51, 186.5, 185.77, 185.31, 187.95, 186.87, 185.53, 185.18, 186.87,
      189.45, 192.88, 191.87, 193.3, 193.67, 195.36, 199.14, 202.72, 205.93, 208.58, 209.8, 208.95, 209.33, 211.27,
      214.44, 215.9,
    ],
  },
  {
    symbol: "HLGBX",
    name: "Global Bond Fund",
    shares: 1038.226,
    price: 10.42,
    dayChange: 0.001,
    cost: 10600,
    history: [
      10.27, 10.25, 10.26, 10.27, 10.28, 10.28, 10.29, 10.28, 10.27, 10.26, 10.27, 10.28, 10.3, 10.31, 10.33, 10.32, 10.31,
      10.33, 10.34, 10.33, 10.34, 10.36, 10.38, 10.4, 10.39, 10.4, 10.39, 10.39, 10.41, 10.42,
    ],
  },
  {
    symbol: "HLREX",
    name: "Real Estate Index Fund",
    shares: 154.12,
    price: 31.85,
    dayChange: -0.0053,
    cost: 4620,
    history: [
      31.7, 31.54, 31.69, 31.85, 31.69, 31.86, 32.03, 31.94, 31.93, 31.92, 31.79, 32.06, 31.89, 31.76, 31.73, 31.58, 31.64,
      31.74, 31.79, 31.93, 32.2, 32.2, 32.2, 32.08, 31.91, 31.94, 32.15, 32.07, 32.02, 31.85,
    ],
  },
]

export default function HoldingsTableDemo() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-8">
      <HoldingsTable holdings={HOLDINGS} description="Brokerage account, prices at the close on December 9" />
    </div>
  )
}
