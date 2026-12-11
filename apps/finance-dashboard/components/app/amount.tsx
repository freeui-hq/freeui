/** An amount of money in running text. Tabular figures line up, and are what Hide amounts blurs. */
export function Amount({ children }: { children: React.ReactNode }) {
  return <span className="tabular-nums">{children}</span>
}
