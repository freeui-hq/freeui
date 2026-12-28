import * as React from "react"

import { cn } from "@/lib/utils"
import { NumberTicker } from "@/registry/freeui/ui/number-ticker"

export type Account = {
  id: string
  /** Such as "Everyday checking". */
  name: string
  /** Checking and savings count as cash, credit as money owed, brokerage as investments. */
  kind: "checking" | "savings" | "credit" | "brokerage"
  /** What the account holds. For credit it is what is owed, and either sign works: -1284.5 and 1284.5 both mean 1,284.50 owed. */
  balance: number
  /** The last four digits of the account number. */
  last4?: string
  /** Credit only: the credit limit, drawn as a bar of how much of it is used. */
  limit?: number
  /** The change in the balance against the previous period, as a fraction: 0.033 is up 3.3%. */
  change?: number
}

export type PaymentCard = {
  id: string
  /** The name printed on the card, such as "Halcyon Debit". */
  name: string
  last4: string
  /** The cardholder's name, as printed on the card. */
  holder: string
  /** The expiry as printed, "08/29". */
  expires: string
  kind: "debit" | "credit"
  /** The account the card draws on, named under the card. */
  accountId?: string
  /** A frozen card is drawn in grey and marked Frozen. */
  frozen?: boolean
}

export interface AccountsOverviewProps extends Omit<React.ComponentProps<"section">, "title" | "children"> {
  accounts: Account[]
  /** Payment cards, drawn beside the accounts. */
  cards?: PaymentCard[]
  /** Heading of the card, which also names the section. */
  title?: string
  /** Line under the heading, such as what the changes compare with. */
  description?: React.ReactNode
  /** Controls at the top right, such as a link to add an account. */
  actions?: React.ReactNode
  /** ISO 4217 currency of every amount. */
  currency?: string
  /** Locale of every number and date. */
  locale?: string
}

type Group = "cash" | "credit" | "investments"
type Direction = "up" | "down" | "flat"
type Tone = "good" | "bad" | "neutral"

const GROUPS: { id: Group; label: string }[] = [
  { id: "cash", label: "Cash" },
  { id: "credit", label: "Credit" },
  { id: "investments", label: "Investments" },
]

// Each kind's label, its group, and which way its balance moving is good news: owing less is.
const KINDS: Record<Account["kind"], { label: string; group: Group; goodWhen: "up" | "down" }> = {
  checking: { label: "Checking", group: "cash", goodWhen: "up" },
  savings: { label: "Savings", group: "cash", goodWhen: "up" },
  credit: { label: "Credit card", group: "credit", goodWhen: "down" },
  brokerage: { label: "Brokerage", group: "investments", goodWhen: "up" },
}

// The text takes the token that pairs with the face's colour, so it stays readable in any theme,
// and the face's own colour cuts the contacts on the chip. The flat colour stands in where a
// browser cannot read the gradient.
const SKINS: Record<PaymentCard["kind"], { label: string; text: string; ink: string; face: React.CSSProperties }> = {
  debit: {
    label: "Debit",
    text: "text-background",
    ink: "var(--foreground)",
    face: {
      backgroundColor: "var(--foreground)",
      backgroundImage:
        "linear-gradient(135deg, color-mix(in srgb, var(--foreground) 78%, var(--primary)), var(--foreground) 75%)",
    },
  },
  credit: {
    label: "Credit",
    text: "text-primary-foreground",
    ink: "var(--primary)",
    face: {
      backgroundColor: "var(--primary)",
      backgroundImage:
        "linear-gradient(135deg, oklch(from var(--primary) calc(l * 0.94) c h), oklch(from var(--primary) calc(l * 0.8) c calc(h + 24)))",
    },
  },
}

const CHANGE: Intl.NumberFormatOptions = { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }

// Good news takes the theme's --positive, or --primary where it has none. The text is mixed toward the
// foreground, so it keeps 4.5:1 on its tint in light and dark themes.
const BADGES: Record<Tone, string> = {
  good: "bg-[color-mix(in_srgb,var(--positive,var(--primary))_10%,var(--card))] text-[color-mix(in_srgb,var(--positive,var(--primary))_75%,var(--foreground))]",
  bad: "bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] text-[color-mix(in_srgb,var(--destructive)_75%,var(--foreground))]",
  neutral: "bg-muted text-muted-foreground",
}

const ARROWS: Record<Direction, string> = {
  up: "M6 9.5v-7M3 5.5l3-3 3 3",
  down: "M6 2.5v7M3 6.5l3 3 3-3",
  flat: "M2.5 6h7",
}

const WORDS: Record<Direction, string> = { up: "Up", down: "Down", flat: "No change" }

const round = (n: number) => Math.round(n * 100) / 100

/** The change as printed, and its direction from the sign Intl prints, so one that rounds to zero is flat. */
function changeOf(change: number | undefined, locale: string) {
  if (change === undefined || !Number.isFinite(change)) return null
  const parts = new Intl.NumberFormat(locale, { ...CHANGE, signDisplay: "exceptZero" }).formatToParts(change)
  const sign = parts.find((part) => part.type === "plusSign" || part.type === "minusSign")?.type
  const direction: Direction = sign === "plusSign" ? "up" : sign === "minusSign" ? "down" : "flat"
  const amount = new Intl.NumberFormat(locale, CHANGE).format(Math.abs(change))
  return {
    direction,
    // A true minus sign is as wide as the plus.
    text: parts.map((part) => part.value.replace("-", "−")).join(""),
    spoken: direction === "flat" ? WORDS.flat : `${WORDS[direction]} ${amount}`,
  }
}

/** "August 2029" from "08/29", for screen readers. Anything else is read as written. */
function expiryOf(expires: string, locale: string) {
  const match = /^(\d{1,2})\s*\/\s*(\d{2}|\d{4})$/.exec(expires.trim())
  const month = Number(match?.[1])
  if (!match || month < 1 || month > 12) return expires
  const year = match[2]!.length === 2 ? 2000 + Number(match[2]) : Number(match[2])
  return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(
    Date.UTC(year, month - 1, 1)
  )
}

function WarningIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5 shrink-0">
      <path d="M8 2.25 14.5 13.5h-13Z" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M8 6.5v3" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
      <circle cx="8" cy="11.6" r="0.85" fill="currentColor" />
    </svg>
  )
}

/**
 * The amount used against the limit. Past the limit, the overage shows in the destructive colour
 * beyond a notch. Forced colours drop backgrounds, so there the bar takes system colours instead.
 */
function UsageBar({ used, limit }: { used: number; limit: number }) {
  const over = used > limit
  const scale = Math.max(used, limit)
  const within = scale > 0 ? round((Math.min(used, limit) / scale) * 100) : 0
  const motion = "transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
  return (
    <>
      <span
        className={cn(
          "absolute inset-y-0 left-0 bg-primary forced-colors:bg-[Highlight]",
          over ? "rounded-l-full" : "rounded-full",
          motion
        )}
        style={{ width: `${within}%` }}
      />
      <span
        className={cn(
          "absolute inset-y-0 right-0 rounded-r-full bg-destructive forced-colors:bg-[CanvasText]",
          over && "border-l-2 border-card forced-colors:border-[Canvas]",
          motion
        )}
        style={{ width: over ? `${round(100 - within)}%` : "0%" }}
      />
    </>
  )
}

function ChangeBadge({ change, goodWhen, locale }: { change: number | undefined; goodWhen: "up" | "down"; locale: string }) {
  const shown = changeOf(change, locale)
  if (!shown) return null
  const tone: Tone = shown.direction === "flat" ? "neutral" : shown.direction === goodWhen ? "good" : "bad"
  return (
    <span
      data-slot="accounts-overview-change"
      data-direction={shown.direction}
      data-tone={tone}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium tabular-nums",
        BADGES[tone]
      )}
    >
      <svg viewBox="0 0 12 12" fill="none" aria-hidden className="size-3 shrink-0">
        <path
          d={ARROWS[shown.direction]}
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span aria-hidden suppressHydrationWarning>
        {shown.text}
      </span>
      <span suppressHydrationWarning className="sr-only">
        {shown.spoken}
      </span>
    </span>
  )
}

function Chip({ ink }: { ink: string }) {
  return (
    <svg viewBox="0 0 36 28" aria-hidden className="h-7 w-9 shrink-0">
      <rect width="36" height="28" rx="5" fill="currentColor" fillOpacity={0.72} />
      <path
        d="M0 9.5h11.5M0 18.5h11.5M24.5 9.5H36M24.5 18.5H36M11.5 0v28M24.5 0v28M11.5 14h13"
        fill="none"
        stroke={ink}
        strokeOpacity={0.5}
      />
    </svg>
  )
}

function CardFace({ card, account, locale }: { card: PaymentCard; account: string | undefined; locale: string }) {
  const skin = SKINS[card.kind]
  const spoken =
    `${card.name}, ${skin.label.toLowerCase()} card ending in ${card.last4}, ${card.holder}, ` +
    `expires ${expiryOf(card.expires, locale)}${card.frozen ? ", frozen" : ""}.`
  return (
    <li className="min-w-0">
      <p suppressHydrationWarning className="sr-only">
        {spoken}
      </p>
      <div
        aria-hidden
        data-slot="payment-card"
        data-kind={card.kind}
        data-frozen={card.frozen || undefined}
        className={cn(
          "@container relative isolate flex aspect-[86/54] w-full max-w-[22rem] flex-col justify-between overflow-hidden rounded-xl p-4 shadow-md shadow-black/10 ring-1 ring-black/5 ring-inset",
          skin.text,
          card.frozen && "grayscale"
        )}
        style={skin.face}
      >
        {/* Light effects: a sheen at the top right and ripples on calm water at the bottom right. */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(90%_70%_at_85%_0%,rgb(255_255_255/0.16),transparent_70%)]" />
        <svg
          viewBox="0 0 200 126"
          preserveAspectRatio="xMaxYMax slice"
          className="pointer-events-none absolute inset-0 -z-10 size-full"
        >
          <g fill="none" stroke="currentColor" strokeOpacity={0.12}>
            {[44, 72, 100, 128].map((r) => (
              <circle key={r} cx="196" cy="150" r={r} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
        </svg>
        {card.frozen ? (
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[repeating-linear-gradient(135deg,rgb(255_255_255/0.07)_0_1px,transparent_1px_7px)]" />
        ) : null}

        <div className="flex items-start justify-between gap-3">
          <p className="truncate text-sm font-semibold tracking-tight">{card.name}</p>
          {card.frozen ? (
            <p className="inline-flex shrink-0 items-center gap-1 rounded-full bg-background/90 px-2 py-0.5 text-[11px] font-medium text-foreground">
              <svg viewBox="0 0 16 16" fill="none" className="size-3">
                <path
                  d="M8 1.5v13M2.37 4.75l11.26 6.5M2.37 11.25l11.26-6.5M6 2.75l2 1.5 2-1.5M6 13.25l2-1.5 2 1.5"
                  stroke="currentColor"
                  strokeWidth={1.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Frozen
            </p>
          ) : null}
        </div>
        <Chip ink={skin.ink} />
        <p className="flex items-center gap-3 font-mono text-[15px] leading-none tracking-[0.12em]">
          {["hidden @[14rem]:block", "hidden @[14rem]:block", "block"].map((shown, i) => (
            <span key={i} className={cn(shown, "font-sans tracking-[0.04em]")}>
              ••••
            </span>
          ))}
          <span>{card.last4}</span>
        </p>
        <div className="flex items-end justify-between gap-3 text-[11px] leading-none tracking-wider uppercase">
          <span className="min-w-0 truncate">{card.holder}</span>
          <span className="ml-auto shrink-0 tabular-nums">
            <span className="opacity-70">Exp </span>
            {card.expires}
          </span>
          <span className="shrink-0 font-bold">{skin.label}</span>
        </div>
      </div>
      {account ? <p className="mt-2 text-xs text-muted-foreground">Linked to {account}</p> : null}
    </li>
  )
}

/**
 * Every account in one card: cash, credit and investments, each with its total, and the net worth
 * at the top. A credit account with a limit shows how much of it is used as a bar. Payment cards are
 * drawn beside the accounts, and a frozen card is drawn in grey and marked Frozen.
 */
export function AccountsOverview({
  accounts,
  cards = [],
  title = "Accounts",
  description,
  actions,
  currency = "USD",
  locale = "en-US",
  className,
  ...props
}: AccountsOverviewProps) {
  const id = React.useId()
  const headingId = `${id}-heading`

  const rows = accounts.map((account, i) => ({
    ...account,
    nameId: `${id}-${i}`,
    // Credit counts against the total, whichever sign it was stored with. Subtracting from 0 keeps
    // a card that owes nothing at 0: negating it would give -0, which prints as -$0.00.
    value: account.kind === "credit" ? 0 - Math.abs(account.balance) : account.balance,
  }))
  const net = rows.reduce((sum, row) => sum + row.value, 0)
  const whole = accounts.every(
    (account) => Number.isInteger(account.balance) && (account.limit === undefined || Number.isInteger(account.limit))
  )
  const money: Intl.NumberFormatOptions = {
    style: "currency",
    currency,
    ...(whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}),
  }
  const format = new Intl.NumberFormat(locale, money).format
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 })
  const names = new Map(accounts.map((account) => [account.id, account.name]))

  return (
    <section
      data-slot="accounts-overview"
      aria-labelledby={headingId}
      className={cn(
        "@container flex min-w-0 flex-col gap-6 rounded-2xl border bg-card p-5 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30",
        className
      )}
      {...props}
    >
      {/* The heading's line is 2rem tall, whatever is at its end, so that cards beside each other line up. */}
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1 basis-48">
          <h2 id={headingId} className="py-1.5 text-sm font-medium">
            {title}
          </h2>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex min-h-8 shrink-0 flex-wrap items-center gap-2 self-start">{actions}</div> : null}
      </div>

      <div className={cn("grid gap-8", cards.length > 0 && "@3xl:grid-cols-[minmax(0,1fr)_18rem]")}>
        <div className="flex min-w-0 flex-col gap-6">
          <dl>
            <dt className="text-xs text-muted-foreground">Net worth</dt>
            <dd className="mt-1 text-3xl font-medium tracking-[-0.035em]">
              <NumberTicker value={net} format={money} locales={locale} />
            </dd>
          </dl>

          {rows.length ? (
            GROUPS.map((group) => {
              const members = rows.filter((row) => KINDS[row.kind].group === group.id)
              if (!members.length) return null
              const total = members.reduce((sum, row) => sum + row.value, 0)
              return (
                <div key={group.id} data-group={group.id}>
                  <h3 className="flex items-baseline justify-between gap-4 border-b pb-2 text-xs font-medium text-muted-foreground">
                    <span className="tracking-wide uppercase">{group.label}</span>
                    <NumberTicker value={total} format={money} locales={locale} />
                  </h3>
                  <ul role="list" className="divide-y">
                    {members.map((row) => {
                      const kind = KINDS[row.kind]
                      const owed = Math.abs(row.balance)
                      const limit = row.kind === "credit" && row.limit !== undefined && row.limit > 0 ? row.limit : null
                      const share = limit === null ? 0 : owed / limit
                      const used = share > 0 && share < 0.005 ? `<${percent.format(0.01)}` : percent.format(share)
                      return (
                        <li
                          key={row.id}
                          data-slot="accounts-overview-account"
                          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2.5 py-3"
                        >
                          <div className="min-w-0">
                            <p id={row.nameId} className="truncate text-sm font-medium">
                              {row.name}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {kind.label}
                              {row.last4 ? (
                                <>
                                  <span aria-hidden className="ml-2 tracking-widest">
                                    ••••
                                  </span>
                                  <span className="sr-only">, ending in</span>{" "}
                                  <span className="tabular-nums">{row.last4}</span>
                                </>
                              ) : null}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <NumberTicker
                              value={row.value}
                              format={money}
                              locales={locale}
                              className="text-sm font-medium"
                            />
                            <ChangeBadge change={row.change} goodWhen={kind.goodWhen} locale={locale} />
                          </div>
                          {limit === null ? null : (
                            <div className="col-span-2">
                              <div
                                suppressHydrationWarning
                                role="meter"
                                aria-labelledby={row.nameId}
                                aria-valuemin={0}
                                aria-valuemax={limit}
                                aria-valuenow={Math.min(owed, limit)}
                                aria-valuetext={
                                  owed > limit
                                    ? `${format(owed)} of ${format(limit)} limit used, ${format(owed - limit)} over the limit`
                                    : `${format(owed)} of ${format(limit)} limit used, ${used}`
                                }
                                className="relative h-1.5 overflow-hidden rounded-full bg-muted forced-colors:border forced-colors:border-[CanvasText]"
                              >
                                <UsageBar used={owed} limit={limit} />
                              </div>
                              <p className="mt-1.5 flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground tabular-nums">
                                <span suppressHydrationWarning>
                                  {used} of {format(limit)} limit used
                                </span>
                                {owed > limit ? (
                                  <span
                                    suppressHydrationWarning
                                    className="inline-flex items-center gap-1 font-medium text-[color-mix(in_srgb,var(--destructive)_75%,var(--foreground))]"
                                  >
                                    <WarningIcon />
                                    {format(owed - limit)} over the limit
                                  </span>
                                ) : (
                                  <span suppressHydrationWarning>{format(limit - owed)} available</span>
                                )}
                              </p>
                            </div>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )
            })
          ) : (
            <p className="text-sm text-muted-foreground">No accounts linked yet.</p>
          )}
        </div>

        {cards.length ? (
          <div className="min-w-0">
            <h3 className="border-b pb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">Cards</h3>
            <ul
              role="list"
              className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-x-4 gap-y-5 @3xl:grid-cols-1"
            >
              {cards.map((card) => (
                <CardFace
                  key={card.id}
                  card={card}
                  account={card.accountId ? names.get(card.accountId) : undefined}
                  locale={locale}
                />
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  )
}
