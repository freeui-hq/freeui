"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Box, CornerDownLeft, FileText, LayoutPanelTop, LayoutTemplate, Search } from "lucide-react"

import { cn } from "@/lib/utils"

export type SearchEntry = {
  href: string
  title: string
  description: string
  group: "Pages" | "Components" | "Blocks" | "Templates"
  /** Words that should match but are not shown: install name, category, tags. */
  keywords: string
}

const icons = { Pages: FileText, Components: Box, Blocks: LayoutPanelTop, Templates: LayoutTemplate }

/** 0 when any word is missing; matches in the title rank highest. */
function score(entry: SearchEntry, words: string[]) {
  const title = entry.title.toLowerCase()
  const keywords = entry.keywords.toLowerCase()
  const description = entry.description.toLowerCase()
  let total = 0
  for (const word of words) {
    if (title.startsWith(word)) total += 8
    else if (title.includes(word)) total += 5
    else if (keywords.includes(word)) total += 3
    else if (description.includes(word)) total += 1
    else return 0
  }
  return total
}

function isEditable(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
}

const subscribeNever = () => () => {}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-background px-1 font-sans text-xs">{children}</kbd>
}

/** Site search: ⌘K, Ctrl+K or / opens it; arrows move, Enter opens the result. */
export function CommandMenu({ entries, className }: { entries: SearchEntry[]; className?: string }) {
  const router = useRouter()
  const dialogRef = React.useRef<HTMLDialogElement>(null)
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)
  const id = React.useId()
  const isMac = React.useSyncExternalStore(subscribeNever, () => /Mac|iPhone|iPad/.test(navigator.userAgent), () => true)

  const { sections, results } = React.useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    const ranked = words.length
      ? entries
          .map((entry, index) => ({ entry, index, score: score(entry, words) }))
          .filter((match) => match.score > 0)
          .sort((a, b) => b.score - a.score || a.index - b.index)
          .map((match) => match.entry)
      : entries
    // Grouped by kind, the group with the best match first, rank kept inside each group.
    const byGroup = new Map<SearchEntry["group"], SearchEntry[]>()
    for (const entry of ranked) byGroup.set(entry.group, [...(byGroup.get(entry.group) ?? []), entry])
    let index = 0
    return {
      results: [...byGroup.values()].flat(),
      sections: [...byGroup].map(([group, items]) => ({ group, items: items.map((entry) => ({ entry, index: index++ })) })),
    }
  }, [entries, query])

  const open = React.useCallback(() => {
    setQuery("")
    setActive(0)
    dialogRef.current?.showModal()
  }, [])

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const dialog = dialogRef.current
      if (!dialog) return
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        if (dialog.open) dialog.close()
        else open()
      } else if (event.key === "/" && !dialog.open && !isEditable(event.target)) {
        event.preventDefault()
        open()
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open])

  React.useEffect(() => {
    document.getElementById(`${id}-option-${active}`)?.scrollIntoView({ block: "nearest" })
  }, [id, active])

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || !results.length) return
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      setActive((index) => (index + step + results.length) % results.length)
    } else if (event.key === "Enter" && results[active]) {
      event.preventDefault()
      dialogRef.current?.close()
      router.push(results[active].href)
    }
  }

  return (
    <div data-slot="command-menu" className={className}>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K /"
        className="inline-flex h-9 items-center gap-2 rounded-full px-2.5 text-sm text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:w-56 lg:border lg:border-border lg:bg-muted/40 lg:pr-1.5 lg:pl-3"
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="sr-only lg:not-sr-only lg:flex-1 lg:text-left">Search FreeUI</span>
        <kbd className="hidden h-6 items-center rounded-full border border-border bg-background px-2 font-sans text-xs lg:inline-flex">
          {isMac ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Search FreeUI"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
        className="m-auto mt-[12vh] max-h-[min(34rem,76dvh)] w-[calc(100%-2rem)] max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-popover p-0 text-popover-foreground shadow-2xl transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] open:flex backdrop:bg-black/40 starting:open:-translate-y-2 starting:open:opacity-0 motion-reduce:transition-none"
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <input
            autoFocus
            type="text"
            role="combobox"
            aria-expanded
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-activedescendant={results.length ? `${id}-option-${active}` : undefined}
            aria-label="Search FreeUI"
            placeholder="Search components, blocks and templates"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActive(0)
            }}
            onKeyDown={onInputKeyDown}
            className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-sm"
          />
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-md border border-border px-1.5 py-0.5 text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            Esc<span className="sr-only"> to close search</span>
          </button>
        </div>

        <div id={`${id}-list`} role="listbox" aria-label="Results" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
          {sections.map(({ group, items }) => (
            <div key={group} role="group" aria-labelledby={`${id}-${group}`} className="pb-1">
              <div id={`${id}-${group}`} className="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">
                {group}
              </div>
              {items.map(({ entry, index }) => {
                const Icon = icons[entry.group]
                const selected = index === active
                return (
                  <Link
                    key={entry.href}
                    id={`${id}-option-${index}`}
                    href={entry.href}
                    prefetch={false}
                    role="option"
                    aria-selected={selected}
                    tabIndex={-1}
                    onMouseMove={() => setActive(index)}
                    onClick={(event) => {
                      if (!event.metaKey && !event.ctrlKey && !event.shiftKey) dialogRef.current?.close()
                    }}
                    className={cn("flex items-center gap-3 rounded-lg px-2 py-2 text-sm outline-none", selected && "bg-muted")}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-md border border-border bg-background text-muted-foreground">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{entry.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">{entry.description}</span>
                    </span>
                    {selected && <CornerDownLeft className="size-4 shrink-0 text-muted-foreground" aria-hidden />}
                  </Link>
                )
              })}
            </div>
          ))}
          {!results.length && (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              Nothing matches “{query}”. Try a kind of thing, like “button” or “pricing”.
            </p>
          )}
        </div>
        <p className="sr-only" aria-live="polite">
          {query ? `${results.length} ${results.length === 1 ? "result" : "results"}` : ""}
        </p>

        <div className="hidden items-center gap-4 border-t border-border px-4 py-2 text-xs text-muted-foreground sm:flex">
          <span className="flex items-center gap-1">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> to move
          </span>
          <span className="flex items-center gap-1">
            <Kbd>↵</Kbd> to open
          </span>
          <span className="flex items-center gap-1">
            <Kbd>Esc</Kbd> to close
          </span>
        </div>
      </dialog>
    </div>
  )
}
