"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export type Column<Row> = {
  /** Unique among the columns. A sort names its column by this id. */
  id: string
  /** The header text. Sort announcements name the column by it too. */
  header: string
  /** What the column shows for a row. */
  cell: (row: Row) => React.ReactNode
  /** Makes the column sortable by this value: numbers by size, strings in the locale's order. */
  sortValue?: (row: Row) => string | number
  /** "end" lines the column up at the end with tabular figures, for numbers. */
  align?: "start" | "end"
  /** Classes for the column's header and body cells, such as a width. */
  className?: string
  /** Hides the column on screens narrower than this breakpoint. */
  hideBelow?: "sm" | "md" | "lg"
}

export type DataTableSort = { id: string; direction: "asc" | "desc" }

export interface DataTableProps<Row> extends Omit<React.ComponentProps<"div">, "children"> {
  columns: Column<Row>[]
  rows: Row[]
  /** A stable id for each row, used as its key. */
  getRowId: (row: Row) => string
  /** Names the table for screen readers. It is not shown, so put a visible heading near the table. */
  caption: string
  /** Controlled sort. null keeps the rows in the order given. */
  sort?: DataTableSort | null
  /** The sort to start with when uncontrolled. */
  defaultSort?: DataTableSort | null
  /** Called when a header is pressed, with the sort it asks for. */
  onSortChange?: (sort: DataTableSort) => void
  /** Rows per page. Infinity puts every row on one page. */
  pageSize?: number
  /** Shown in place of the rows when there are none. */
  empty?: React.ReactNode
  /** Placeholder rows while the data loads. */
  loading?: boolean
  /** Opens a row. A click anywhere on the row calls it, and so does Enter on the button its first cell becomes. */
  onRowClick?: (row: Row) => void
  /** The ids of the rows that are checked. */
  selected?: string[]
  /** Puts a checkbox in each row, and is called with the ids of all that are checked when one changes. */
  onSelectedChange?: (ids: string[]) => void
  /** What to do with the rows that are checked, such as a button. It shows over the header while there are any. */
  selectedActions?: React.ReactNode
  /** The id of the current row, such as the one open beside the table. It is highlighted, and kept in view when it changes. */
  activeRowId?: string
  /** What sits under a row, such as a DataTableNotice with a problem to settle. null for a row with nothing. */
  renderDetail?: (row: Row) => React.ReactNode
  /** The ids of the rows whose detail is open. Without it, every row that has a detail shows it. */
  expanded?: string[]
  /** Puts a button that opens and closes the detail in each row that has one, and is called with the ids of all that are open. */
  onExpandedChange?: (ids: string[]) => void
  /** Classes for a row, such as one that no longer counts. */
  rowClassName?: (row: Row) => string | undefined
  /** Keeps the first column in view while the table scrolls sideways. */
  pinFirstColumn?: boolean
  /** Past this height the rows scroll inside the table, under a header that stays put. */
  maxHeight?: number | string
  /** Locale for sorting text and for the row counts. */
  locale?: string
}

const HIDE_BELOW = { sm: "max-sm:hidden", md: "max-md:hidden", lg: "max-lg:hidden" } as const

const SKELETON_WIDTHS = ["w-24", "w-14", "w-20", "w-16"]

const PATHS = {
  asc: "M8 12.5v-9M4.5 7 8 3.5 11.5 7",
  desc: "M8 3.5v9M4.5 9 8 12.5 11.5 9",
  none: "M5.5 6 8 3.5 10.5 6M5.5 10 8 12.5 10.5 10",
  previous: "M10 4 6 8l4 4",
  next: "m6 4 4 4-4 4",
  clear: "m4 4 8 8M12 4l-8 8",
  expand: "m4 6 4 4 4-4",
}

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

// Rows read this colour, so the pinned cell, which must be opaque, changes with its row.
const rowSurface = cn(
  "[--row-bg:var(--card)] bg-(--row-bg) hover:[--row-bg:color-mix(in_srgb,var(--muted)_70%,var(--card))] has-[:focus-visible]:[--row-bg:color-mix(in_srgb,var(--muted)_70%,var(--card))]",
  "data-checked:[--row-bg:color-mix(in_srgb,var(--primary)_5%,var(--card))] aria-[current=true]:[--row-bg:color-mix(in_srgb,var(--primary)_8%,var(--card))]"
)

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={cn("size-3.5 shrink-0", className)}>
      <path
        d={d}
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** A real checkbox, drawn in the theme. The space around it can be pressed too. */
function Checkbox({ indeterminate = false, ...props }: React.ComponentProps<"input"> & { indeterminate?: boolean }) {
  return (
    <span className="relative grid size-4 shrink-0 place-items-center">
      <input
        type="checkbox"
        ref={(input) => {
          if (input) input.indeterminate = indeterminate
        }}
        className="peer absolute -inset-2 z-[1] size-8 cursor-pointer opacity-0 pointer-coarse:-inset-3.5 pointer-coarse:size-11"
        {...props}
      />
      <span
        aria-hidden
        className="size-4 rounded-[5px] border border-muted-foreground/60 bg-background transition-colors peer-checked:border-primary peer-checked:bg-primary peer-indeterminate:border-primary peer-indeterminate:bg-primary peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50"
      />
      <Icon
        d={indeterminate ? "M4 8h8" : "m3.75 8.25 2.75 2.75 5.75-6"}
        className="absolute text-primary-foreground opacity-0 peer-checked:opacity-100 peer-indeterminate:opacity-100"
      />
    </span>
  )
}

/**
 * Numbers by size and text in the locale's order, reversed when sign is -1. NaN, such as a
 * missing number, sorts last in both directions.
 */
function compare(a: string | number, b: string | number, collator: Intl.Collator, sign: number) {
  const aMissing = Number.isNaN(a)
  const bMissing = Number.isNaN(b)
  if (aMissing || bMissing) return Number(aMissing) - Number(bMissing)
  return (
    sign *
    (typeof a === "number" && typeof b === "number" ? a - b : collator.compare(String(a), String(b)))
  )
}

export interface DataTableNoticeProps extends Omit<React.ComponentProps<"div">, "title" | "children"> {
  /** What happened, in a few words: "Charged twice, 4 minutes apart". */
  title: React.ReactNode
  /** What it means, or what comes next. */
  description?: React.ReactNode
  /** The buttons that settle it, and Undo once it is settled. */
  actions?: React.ReactNode
  /** "success" once it is settled. */
  tone?: "default" | "success"
}

/**
 * A problem under its row, with the buttons that settle it. Change its text and buttons in place
 * when one is pressed: the new text is read out, and focus moves on to the new buttons.
 */
export function DataTableNotice({
  title,
  description,
  actions,
  tone = "default",
  className,
  onClickCapture,
  ref,
  ...props
}: DataTableNoticeProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!, [])
  const wasPressed = React.useRef(false)
  // A pressed button that its own press takes away would drop focus to the top of the page.
  React.useLayoutEffect(() => {
    if (!wasPressed.current) return
    wasPressed.current = false
    if (document.activeElement && document.activeElement !== document.body) return
    rootRef.current?.querySelector<HTMLElement>("button, a[href]")?.focus({ preventScroll: true })
  }, [tone, title])
  return (
    <div
      ref={rootRef}
      data-slot="data-table-notice"
      data-tone={tone}
      onClickCapture={(event) => {
        wasPressed.current = true
        onClickCapture?.(event)
      }}
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg p-3 transition-colors duration-300 motion-reduce:transition-none",
        tone === "success"
          ? "bg-[color-mix(in_srgb,var(--positive,oklch(from_var(--destructive)_l_calc(c*0.7)_155))_10%,var(--card))]"
          : "bg-muted/60 dark:bg-background/50",
        className
      )}
      {...props}
    >
      <div role="status" className="min-w-0 flex-1 basis-56">
        <p className="font-medium">{title}</p>
        {description ? <p className="mt-0.5 text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

const subscribeNothing = () => () => {}

/** The order of the rows in the server's HTML, read while React hydrates it. */
function servedOrder(captionId: string) {
  if (typeof document === "undefined") return ""
  return document.getElementById(captionId)?.closest("table")?.dataset.order ?? ""
}

/**
 * A data table: sortable columns, pages, loading and empty states, and rows that open and can be
 * checked. On narrow screens it scrolls sideways inside its own frame, with the header and the first
 * column in view.
 */
export function DataTable<Row>({
  columns,
  rows,
  getRowId,
  caption,
  sort: controlledSort,
  defaultSort = null,
  onSortChange,
  pageSize = 10,
  empty = "No results.",
  loading = false,
  onRowClick,
  selected = [],
  onSelectedChange,
  selectedActions,
  activeRowId,
  renderDetail,
  expanded,
  onExpandedChange,
  rowClassName,
  pinFirstColumn = false,
  maxHeight,
  locale = "en-US",
  className,
  ...props
}: DataTableProps<Row>) {
  const captionId = React.useId()
  const emptyId = React.useId()
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const tableRef = React.useRef<HTMLTableElement>(null)
  const barRef = React.useRef<HTMLDivElement>(null)
  const [uncontrolledSort, setUncontrolledSort] = React.useState(defaultSort)
  const sort = controlledSort === undefined ? uncontrolledSort : controlledSort
  const sortColumn = columns.find((column) => column.id === sort?.id && column.sortValue)
  const sortKey = sort && sortColumn ? `${sort.id} ${sort.direction}` : ""

  // The page, and what screen readers last heard. A new sort, from a header or from the sort prop,
  // returns to the first page and highlights its column once.
  const [view, setView] = React.useState({ sortKey, page: 0, highlights: 0, message: "" })
  if (view.sortKey !== sortKey) {
    setView({
      sortKey,
      page: 0,
      highlights: view.highlights + 1,
      message:
        sort && sortColumn
          ? `Sorted by ${sortColumn.header}, ${sort.direction === "asc" ? "ascending" : "descending"}`
          : "",
    })
  }

  const collator = new Intl.Collator(locale, { numeric: true })
  const count = new Intl.NumberFormat(locale)
  const sortValue = sortColumn?.sortValue
  const sign = sort?.direction === "desc" ? -1 : 1
  // Array sort is stable, so rows with equal values keep their given order, in both directions.
  const sorted = sortValue
    ? [...rows].sort((a, b) => compare(sortValue(a), sortValue(b), collator, sign))
    : rows

  const size = Math.max(1, Math.floor(pageSize))
  const pageCount = Math.max(1, Math.ceil(sorted.length / size))

  // A row that becomes the current one brings its page with it, once it is there.
  const [followed, setFollowed] = React.useState<string>()
  if (followed !== activeRowId) {
    const place = sorted.findIndex((row) => getRowId(row) === activeRowId)
    if (place !== -1 || activeRowId === undefined) setFollowed(activeRowId)
    if (place !== -1) setView((was) => ({ ...was, page: Math.floor(place / size) }))
  }

  const page = Math.min(view.page, pageCount - 1)
  // The page is always 0 when size is Infinity, and 0 * Infinity is NaN.
  const offset = page === 0 ? 0 : page * size

  // A browser may sort text another way than the server did, and React must hydrate the rows in the
  // order they have on the page. So a table sorted by text carries it, as each row's place in rows.
  const served = React.useSyncExternalStore(
    subscribeNothing,
    () => "",
    () => servedOrder(captionId)
  )
  const shown = served
    ? served
        .split(" ")
        .map((place) => rows[Number(place)])
        .filter((row) => row !== undefined)
    : sorted.slice(offset, offset + size)
  const sortsText = sortValue && rows.some((row) => typeof sortValue(row) === "string")

  const isSelectable = onSelectedChange !== undefined
  const checked = new Set(selected)
  const pageIds = shown.map(getRowId)
  const checkedHere = pageIds.filter((id) => checked.has(id)).length
  // How many the bar over the header says there are, also while it goes once there are none.
  const [tally, setTally] = React.useState(selected.length)
  if (selected.length && tally !== selected.length) setTally(selected.length)

  /** Checks rows, or clears them. */
  function check(ids: string[], isOn: boolean) {
    const next = isOn ? [...new Set([...selected, ...ids])] : selected.filter((id) => !ids.includes(id))
    onSelectedChange?.(next)
    setView((was) => ({ ...was, message: `${count.format(next.length)} selected` }))
  }

  // Shift and a click check every row from the one before.
  const lastChecked = React.useRef<string | null>(null)
  function checkRow(event: React.ChangeEvent<HTMLInputElement>, id: string) {
    const from = lastChecked.current === null ? -1 : pageIds.indexOf(lastChecked.current)
    const to = pageIds.indexOf(id)
    const isRange = (event.nativeEvent as MouseEvent).shiftKey && from !== -1
    check(isRange ? pageIds.slice(Math.min(from, to), Math.max(from, to) + 1) : [id], event.target.checked)
    lastChecked.current = id
  }

  // As the bar over the header goes, what had focus in it hands that to the box that checks all.
  const hasBar = selected.length > 0 && !loading
  React.useLayoutEffect(() => {
    if (hasBar || !barRef.current?.contains(document.activeElement)) return
    tableRef.current?.tHead?.querySelector<HTMLElement>("input")?.focus({ preventScroll: true })
  }, [hasBar])

  // The current row comes into view when it changes, and not as the page loads.
  const wasActive = React.useRef(activeRowId)
  React.useEffect(() => {
    if (wasActive.current === activeRowId) return
    wasActive.current = activeRowId
    tableRef.current?.querySelector('tr[aria-current="true"]')?.scrollIntoView({ block: "nearest" })
  }, [activeRowId])

  // Whether there is more table than fits, so keyboards need to reach the scroller.
  const [scrollable, setScrollable] = React.useState(false)
  React.useEffect(() => {
    const scroller = scrollerRef.current
    const table = tableRef.current
    if (!scroller || !table) return
    const observer = new ResizeObserver(() =>
      setScrollable(
        scroller.scrollWidth > scroller.clientWidth || scroller.scrollHeight > scroller.clientHeight
      )
    )
    observer.observe(scroller)
    observer.observe(table)
    return () => observer.disconnect()
  }, [])

  // The sorted column's cells light up and fade, so the eye finds what changed. It plays once per
  // sort. A page that Activity hides and shows again runs this effect again, and must not replay it.
  const highlighted = React.useRef(view.highlights)
  React.useLayoutEffect(() => {
    if (highlighted.current === view.highlights) return
    highlighted.current = view.highlights
    const table = tableRef.current
    const header = table?.querySelector<HTMLTableCellElement>("th[aria-sort]")
    if (!table || !header) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const style = getComputedStyle(table)
    const tint = `color-mix(in srgb, ${style.getPropertyValue("--primary")} 10%, ${style.getPropertyValue("--card")})`
    const width = header.parentElement?.children.length
    // With no closing keyframe, each cell fades back to its own background. Reading that colour
    // instead would recalculate style once per row, after each animate() call.
    for (const row of table.rows) {
      const cell = row.cells[header.cellIndex]
      if (!cell || row.cells.length !== width) continue
      cell.animate([{ backgroundColor: tint }, { backgroundColor: tint, offset: 0.2 }], {
        duration: 900,
        easing: "ease-out",
      })
    }
  }, [view.highlights])

  function sortBy(column: Column<Row>) {
    const current = sortColumn?.id === column.id ? sort?.direction : undefined
    // Numbers start high to low and text from A to Z, as in a file browser.
    const start =
      rows.length > 0 && typeof column.sortValue?.(rows[0]!) === "number" ? "desc" : "asc"
    const next: DataTableSort = {
      id: column.id,
      direction: current ? (current === "asc" ? "desc" : "asc") : start,
    }
    if (controlledSort === undefined) setUncontrolledSort(next)
    onSortChange?.(next)
    scrollerRef.current?.scrollTo({ top: 0 })
  }

  function goToPage(next: number) {
    if (next < 0 || next >= pageCount || next === page) return
    const from = next * size + 1
    const to = Math.min(next * size + size, sorted.length)
    setView({
      ...view,
      page: next,
      message: `Rows ${count.format(from)} to ${count.format(to)} of ${count.format(sorted.length)}`,
    })
    scrollerRef.current?.scrollTo({ top: 0 })
  }

  // Keyboard focus lands clear of the sticky header and the pinned column. Browsers scroll focus
  // into view without minding them, and Chromium not at all for a control inside a sticky cell.
  function keepFocusInView(event: React.FocusEvent<HTMLDivElement>) {
    const scroller = event.currentTarget
    const target = event.target
    const head = tableRef.current?.tHead
    if (target === scroller || !head || !target.matches(":focus-visible")) return
    const frame = scroller.getBoundingClientRect()
    const box = target.getBoundingClientRect()
    const left = frame.left + scroller.clientLeft
    const top = frame.top + scroller.clientTop
    const rtl = getComputedStyle(scroller).direction === "rtl"
    const inPin = pinFirstColumn && target.closest("td, th")?.matches(":first-child")
    const pin = pinFirstColumn && !inPin ? (head.rows[0]?.cells[0]?.offsetWidth ?? 0) : 0
    const start = left + (rtl ? 0 : pin)
    const end = left + scroller.clientWidth - (rtl ? pin : 0)
    const under = head.contains(target) ? top : top + head.offsetHeight
    const bottom = top + scroller.clientHeight
    const x = box.left < start ? box.left - start : box.right > end ? box.right - end : 0
    const y = box.top < under ? box.top - under : box.bottom > bottom ? box.bottom - bottom : 0
    if (x || y) scroller.scrollBy(x, y)
  }

  function openRow(event: React.MouseEvent<HTMLTableRowElement>, row: Row) {
    // Links, buttons and fields in the row handle their own clicks, the row's own button too.
    const control = (event.target as Element).closest(
      "a, button, input, select, textarea, label, summary, [tabindex]"
    )
    if (control && event.currentTarget.contains(control)) return
    // Letting go after selecting text is not a click on the row.
    if (window.getSelection()?.isCollapsed === false) return
    onRowClick?.(row)
  }

  function toggleDetail(id: string, isOpen: boolean) {
    const open = expanded ?? shown.filter((row) => renderDetail?.(row)).map(getRowId)
    onExpandedChange?.(isOpen ? open.filter((other) => other !== id) : [...open, id])
  }

  const pinned = (index: number) => pinFirstColumn && index === 0

  const cellClass = (column: Column<Row>, index: number) =>
    cn(
      "border-b px-3 whitespace-nowrap sm:px-4",
      column.align === "end" ? "text-end tabular-nums" : "text-start",
      column.hideBelow && HIDE_BELOW[column.hideBelow],
      pinned(index) &&
        "sticky start-0 after:pointer-events-none after:absolute after:inset-y-0 after:end-0 after:w-px after:bg-border after:opacity-0 group-data-[scrolled]/scroll:after:opacity-100",
      column.className
    )

  const bodyCellClass = (column: Column<Row>, index: number) =>
    cn(cellClass(column, index), "py-3", pinned(index) && "z-[1] bg-(--row-bg)")

  const body = loading
    ? Array.from({ length: Math.min(pageSize, 10) }, (_, row) => (
        <tr key={row} aria-hidden className="[--row-bg:var(--card)]">
          {columns.map((column, index) => (
            <td key={column.id} className={bodyCellClass(column, index)}>
              {/* A bar in a line of text's height, so a placeholder row is as tall as a row of text. */}
              <span className="flex h-5 items-center gap-4">
                {isSelectable && index === 0 ? (
                  <span className="size-4 shrink-0 rounded-[5px] bg-muted-foreground/15" />
                ) : null}
                <span
                  className={cn(
                    "h-3 rounded-full bg-muted-foreground/15",
                    SKELETON_WIDTHS[(row + index * 3) % SKELETON_WIDTHS.length],
                    column.align === "end" && "ms-auto"
                  )}
                />
              </span>
            </td>
          ))}
        </tr>
      ))
    : shown.map((row, place) => {
        const id = getRowId(row)
        // Its place rather than its id, which may have spaces in it.
        const domId = `${captionId}-${place}`
        const isActive = id === activeRowId
        const detail = renderDetail?.(row)
        const hasDetail = detail !== undefined && detail !== null && detail !== false
        const isOpen = hasDetail && (expanded?.includes(id) ?? true)
        const isLast = place === shown.length - 1
        return (
          <React.Fragment key={id}>
            <tr
              aria-current={isActive || undefined}
              data-checked={(isSelectable && checked.has(id)) || undefined}
              onClick={onRowClick ? (event) => openRow(event, row) : undefined}
              // Clear of the sticky header when it is brought into view.
              className={cn(
                rowSurface,
                "scroll-mt-12 scroll-mb-2",
                onRowClick && "cursor-pointer",
                // An open detail belongs to its row, so the line goes under the two of them.
                isOpen && "*:border-b-transparent",
                hasDetail && !isOpen && isLast && "*:border-b-0",
                rowClassName?.(row)
              )}
            >
              {columns.map((column, index) => {
                const content = column.cell(row)
                if (index > 0)
                  return (
                    <td key={column.id} suppressHydrationWarning className={bodyCellClass(column, index)}>
                      {content}
                    </td>
                  )
                // The first cell names the row. When rows open, it holds the row's button: one native
                // control per row that keyboards and screen readers reach, inside a real row header.
                const name = onRowClick ? (
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => onRowClick(row)}
                    className={cn("-mx-2 -my-1 cursor-pointer rounded-md px-2 py-1 text-start", focusRing)}
                  >
                    {content}
                  </button>
                ) : (
                  content
                )
                return (
                  <th
                    key={column.id}
                    scope="row"
                    suppressHydrationWarning
                    className={cn(
                      bodyCellClass(column, index),
                      "font-normal",
                      isActive &&
                        "before:absolute before:inset-y-0 before:start-0 before:w-0.5 before:bg-primary not-[.sticky]:relative"
                    )}
                  >
                    {isSelectable || onExpandedChange ? (
                      <span className="flex items-center gap-4">
                        {isSelectable ? (
                          <Checkbox
                            id={`${domId}-check`}
                            aria-label="Select"
                            aria-labelledby={`${domId}-check ${domId}-name`}
                            checked={checked.has(id)}
                            onChange={(event) => checkRow(event, id)}
                          />
                        ) : null}
                        <span id={`${domId}-name`} className="min-w-0">
                          {name}
                        </span>
                        {onExpandedChange && hasDetail ? (
                          <button
                            type="button"
                            id={`${domId}-expand`}
                            aria-label="Details"
                            aria-labelledby={`${domId}-expand ${domId}-name`}
                            aria-expanded={isOpen}
                            aria-controls={`${domId}-detail`}
                            onClick={() => toggleDetail(id, isOpen)}
                            className={cn(
                              "relative -my-1 -ms-2 grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground pointer-coarse:after:absolute pointer-coarse:after:-inset-2",
                              focusRing
                            )}
                          >
                            <Icon
                              d={PATHS.expand}
                              className={cn(
                                "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                                isOpen && "rotate-180"
                              )}
                            />
                          </button>
                        ) : null}
                      </span>
                    ) : (
                      name
                    )}
                  </th>
                )
              })}
            </tr>
            {hasDetail ? (
              // Closed, it stays in the page with no height, so it can open and close smoothly.
              <tr
                id={`${domId}-detail`}
                data-detail=""
                data-open={isOpen || undefined}
                className="group/detail invisible transition-[visibility] duration-300 motion-reduce:transition-none data-open:visible"
              >
                <td colSpan={columns.length} className={cn("p-0", isOpen && "border-b")}>
                  {/* As wide as the frame and held there, so it reads in full while the columns scroll. */}
                  <div className="sticky start-0 grid w-[100cqw] grid-rows-[0fr] transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none group-data-open/detail:grid-rows-[1fr]">
                    <div className="min-h-0 overflow-hidden">
                      <div className="px-3 pb-3 whitespace-normal">{detail}</div>
                    </div>
                  </div>
                </td>
              </tr>
            ) : null}
          </React.Fragment>
        )
      })
  const isEmpty = !loading && shown.length === 0

  return (
    <div
      data-slot="data-table"
      className={cn(
        // One column of minmax(0, 1fr) keeps the table's width out of the frame's minimum width, so
        // a card or grid cell around the frame never widens to fit the table. It scrolls inside.
        "relative grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl border bg-card text-sm text-card-foreground",
        "has-[>[data-scroller]:focus-visible]:ring-[3px] has-[>[data-scroller]:focus-visible]:ring-ring/50",
        className
      )}
      {...props}
    >
      {/* Over the header rather than above it, so that the rows stay under the pointer that checks
          them. The box that checks them all is left in view. */}
      {isSelectable ? (
        <div
          ref={barRef}
          data-open={hasBar || undefined}
          inert={!hasBar}
          className="absolute inset-x-0 top-0 z-30 ms-11 flex h-[calc(2.5rem-1px)] items-center gap-2 bg-card pe-1.5 transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] not-data-open:-translate-y-1.5 not-data-open:opacity-0 motion-reduce:transition-none sm:ms-12 pointer-coarse:h-11"
        >
          <p className="shrink-0 font-medium tabular-nums">
            <span suppressHydrationWarning>{count.format(tally)}</span> selected
          </p>
          <div className="ms-auto flex min-w-0 items-center gap-1 overflow-x-auto">{selectedActions}</div>
          <button
            type="button"
            onClick={() => check(selected, false)}
            className={cn(
              "grid h-7 shrink-0 place-items-center rounded-md px-2 font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground pointer-coarse:h-11",
              focusRing
            )}
          >
            {/* A cross alone on phones. The word stays for screen readers. */}
            <span className="max-sm:sr-only">Clear</span>
            <Icon d={PATHS.clear} className="sm:hidden" />
          </button>
        </div>
      ) : null}

      <div
        ref={scrollerRef}
        data-scroller=""
        // Focusable and named only while it scrolls, so a table that fits adds no tab stop.
        role={scrollable ? "region" : undefined}
        aria-labelledby={scrollable ? captionId : undefined}
        tabIndex={scrollable ? 0 : undefined}
        onScroll={(event) =>
          event.currentTarget.toggleAttribute("data-scrolled", event.currentTarget.scrollLeft !== 0)
        }
        onFocus={keepFocusInView}
        // relative keeps screen-reader-only text in cells, which is absolutely positioned, inside the scroller.
        className={cn(
          "group/scroll relative overflow-auto overscroll-x-contain outline-none",
          renderDetail && "@container"
        )}
        style={{ maxHeight }}
      >
        <table
          ref={tableRef}
          data-order={sortsText ? shown.map((row) => rows.indexOf(row)).join(" ") : undefined}
          aria-busy={loading || undefined}
          aria-describedby={isEmpty ? emptyId : undefined}
          className="w-full border-separate border-spacing-0"
        >
          <caption id={captionId} className="sr-only">
            {loading ? `${caption}, loading` : caption}
          </caption>
          <thead>
            <tr>
              {columns.map((column, index) => {
                const direction = sortColumn?.id === column.id ? sort?.direction : undefined
                const header = column.sortValue ? (
                  <button
                    type="button"
                    onClick={() => sortBy(column)}
                    className={cn(
                      "group/sort -mx-2 inline-flex h-8 items-center gap-1.5 rounded-md px-2 font-medium transition-colors hover:bg-muted hover:text-foreground pointer-coarse:h-11",
                      column.align === "end" && "flex-row-reverse",
                      direction && "text-foreground",
                      focusRing
                    )}
                  >
                    {column.header}
                    <Icon
                      d={PATHS[direction ?? "none"]}
                      className={direction ? undefined : "opacity-50 group-hover/sort:opacity-100"}
                    />
                  </button>
                ) : (
                  column.header
                )
                return (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={
                      direction ? (direction === "asc" ? "ascending" : "descending") : undefined
                    }
                    className={cn(
                      cellClass(column, index),
                      "sticky top-0 h-10 bg-card font-medium text-muted-foreground",
                      pinned(index) ? "z-20" : "z-10"
                    )}
                  >
                    {isSelectable && index === 0 ? (
                      <span className="flex items-center gap-4">
                        <Checkbox
                          aria-label={pageCount > 1 ? "Select all on this page" : "Select all"}
                          aria-disabled={loading || undefined}
                          checked={!loading && checkedHere > 0 && checkedHere === pageIds.length}
                          indeterminate={!loading && checkedHere > 0 && checkedHere < pageIds.length}
                          onChange={() => {
                            if (!loading) check(pageIds, checkedHere < pageIds.length)
                          }}
                        />
                        {header}
                      </span>
                    ) : (
                      header
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody className="[&>tr:last-child>*]:border-b-0">{body}</tbody>
        </table>
      </div>

      {/* Outside the scroller, so it stays in view however wide the columns are. The table points
          at it with aria-describedby. */}
      {isEmpty ? (
        <div id={emptyId} className="px-3 py-12 text-center text-muted-foreground sm:px-4">
          {empty}
        </div>
      ) : null}

      {pageCount > 1 && !loading ? (
        <div className="flex items-center justify-between gap-3 border-t px-3 py-2.5 sm:px-4">
          <p className="text-muted-foreground tabular-nums">
            <span aria-hidden suppressHydrationWarning>
              {count.format(offset + 1)}–{count.format(offset + shown.length)} of{" "}
              {count.format(sorted.length)}
            </span>
            <span suppressHydrationWarning className="sr-only">
              Rows {count.format(offset + 1)} to {count.format(offset + shown.length)} of{" "}
              {count.format(sorted.length)}
            </span>
          </p>
          <div className="flex gap-2">
            {(["previous", "next"] as const).map((to) => {
              const disabled = to === "previous" ? page === 0 : page === pageCount - 1
              return (
                <button
                  key={to}
                  type="button"
                  // aria-disabled rather than disabled keeps focus on the button at the first or last page.
                  aria-disabled={disabled || undefined}
                  onClick={() => goToPage(to === "previous" ? page - 1 : page + 1)}
                  className={cn(
                    "inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-lg border bg-background font-medium shadow-xs transition-colors hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 sm:px-2.5 pointer-coarse:h-11 pointer-coarse:min-w-11",
                    "aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-background",
                    to === "next" && "flex-row-reverse",
                    focusRing
                  )}
                >
                  <Icon d={PATHS[to]} className="rtl:-scale-x-100" />
                  {/* Arrows alone on phones. The words stay for screen readers. */}
                  <span className="max-sm:sr-only">
                    {to === "previous" ? "Previous" : "Next"}
                    <span className="sr-only"> page</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      ) : null}

      <p role="status" className="sr-only">
        {view.message}
      </p>
    </div>
  )
}
