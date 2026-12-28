"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { AnimatedPopover } from "@/registry/freeui/ui/animated-popover"

export type CitedSentence = {
  id: string
  text: string
  /** Ids of its sources, in order. */
  sources?: string[]
  /** What is wrong with it, in a few words: "Needs a source". */
  issue?: string
  /** Begins a new paragraph. */
  paragraph?: boolean
}

export type CitedSource = {
  id: string
  title: string
  /** The words in it that bear the sentence out. */
  quote?: string
  url?: string
  /** A quieter line, such as "Checked by Hana Kim, valid until March". */
  meta?: string
}

export interface CitationEditorProps extends Omit<React.ComponentProps<"section">, "title" | "children"> {
  /** Heading over the draft, which also names the section. */
  title?: React.ReactNode
  /** The draft, sentence by sentence. */
  sentences: CitedSentence[]
  /** Everything there is to cite. */
  sources: CitedSource[]
  /** Makes the draft editable. Called with all of its sentences after each change to one. */
  onSentencesChange?: (sentences: CitedSentence[]) => void
  /** The issue that a sentence gets when its last source is taken off. null for none. */
  unsourced?: string | null
}

/** Where the caret goes when editing begins: to the place that was pressed, or behind the last word. */
type Caret = { x: number; y: number } | "end"

/** A source as a sentence cites it. */
type Mark = { id: string; number: number; title: string }

/** What the panel shows: a source that a sentence cites, or without one, the sources to choose from. */
type Panel = { sentence: string; source?: string; anchor: HTMLElement; open: boolean }

const EASE = [0.22, 1, 0.36, 1] as const
const EASING = `cubic-bezier(${EASE.join()})`
/** Between a sentence and the bar under it, and between that and the edge of the window, in px. */
const MARGIN = 6

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

// On a touch screen there are 44px to press, past the edges of what is seen.
const touch = "relative pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5"

// Amber: the theme's own, or one made from its red.
const FLAG = "[--flag:var(--warning,oklch(from_var(--destructive)_calc(l+0.1)_calc(c*0.8)_75))]"

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

/** Lower case without accents, so "cafe" finds "Café". */
const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

/** Sentences that run on. It goes by the same name as long as one of them is left. */
type Paragraph = { name: string; sentences: CitedSentence[] }

/** The paragraphs of a draft. `before` is what there was until now. */
function paragraphsOf(draft: CitedSentence[], before: Paragraph[]): Paragraph[] {
  const groups: CitedSentence[][] = []
  for (const sentence of draft) {
    if (sentence.paragraph || !groups.length) groups.push([sentence])
    else groups.at(-1)!.push(sentence)
  }
  const names = new Map(before.flatMap(({ name, sentences }) => sentences.map(({ id }) => [id, name] as const)))
  const taken = new Set<string>()
  return groups.map((sentences) => {
    let name = sentences.map(({ id }) => names.get(id)).find(Boolean) ?? sentences[0]!.id
    while (taken.has(name)) name += "'"
    taken.add(name)
    return { name, sentences }
  })
}

/** "2 sentences need a source", or another look where what is wrong differs. */
function summary(issues: string[]) {
  const [first] = issues
  if (first === undefined) return "Nothing to fix"
  const need = (issues.every((issue) => issue === first) && /^needs (.+)$/i.exec(first)?.[1]) || "another look"
  return issues.length === 1 ? `1 sentence needs ${need}` : `${issues.length} sentences need ${need}`
}

function putCaret(node: HTMLElement, caret: Caret) {
  const range = document.createRange()
  range.selectNodeContents(node)
  range.collapse(false)
  if (caret !== "end") {
    const at = document.caretPositionFromPoint?.(caret.x, caret.y)
    // The older way, for Safari.
    const was = at ? null : document.caretRangeFromPoint?.(caret.x, caret.y)
    const container = at?.offsetNode ?? was?.startContainer
    if (container && node.contains(container)) {
      range.setStart(container, at?.offset ?? was?.startOffset ?? 0)
      range.collapse(true)
    }
  }
  const selection = window.getSelection()
  selection?.removeAllRanges()
  selection?.addRange(range)
}

/** Puts the bar under the last line of a sentence, or over the first where there is no room under it. */
function place(bar: HTMLElement, sentence: Element) {
  const lines = Array.from(sentence.getClientRects())
  const first = lines[0] ?? sentence.getBoundingClientRect()
  const last = lines.at(-1) ?? first
  const { clientWidth, clientHeight } = document.documentElement
  // The keyboard of a phone covers the window without changing its size.
  const view = window.visualViewport
  const bottom = view ? view.offsetTop + view.height : clientHeight
  const { offsetWidth: width, offsetHeight: height } = bar
  const under = last.bottom + height + 2 * MARGIN <= bottom
  const top = under ? last.bottom + MARGIN : first.top - height - MARGIN
  const start = getComputedStyle(sentence).direction === "rtl" ? last.right - width : last.left
  bar.style.left = `${Math.round(clamp(start, MARGIN, clientWidth - width - MARGIN))}px`
  bar.style.top = `${Math.round(Math.max(top, MARGIN))}px`
}

/** What can be done with the sentence being edited, which comes before it in the document. */
function EditBar() {
  const ref = React.useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()

  React.useLayoutEffect(() => {
    const bar = ref.current
    const sentence = bar?.previousElementSibling
    if (!bar || !sentence) return
    // In the top layer, so nothing clips it. A popover has no size until it is shown.
    if (typeof bar.showPopover === "function" && !bar.matches(":popover-open")) bar.showPopover()
    const update = () => place(bar, sentence)
    update()
    // Out of sight when its sentence is, as where a box scrolled it away.
    const seen = new IntersectionObserver(([entry]) => {
      bar.style.visibility = entry?.isIntersecting === false ? "hidden" : ""
    })
    seen.observe(sentence)
    const resized = new ResizeObserver(update)
    resized.observe(sentence.closest("p") ?? sentence)
    const view = window.visualViewport
    sentence.addEventListener("input", update)
    window.addEventListener("scroll", update, { capture: true, passive: true })
    window.addEventListener("resize", update)
    view?.addEventListener("resize", update)
    view?.addEventListener("scroll", update)
    return () => {
      seen.disconnect()
      resized.disconnect()
      sentence.removeEventListener("input", update)
      window.removeEventListener("scroll", update, { capture: true })
      window.removeEventListener("resize", update)
      view?.removeEventListener("resize", update)
      view?.removeEventListener("scroll", update)
    }
  }, [])

  return (
    <motion.span
      ref={ref}
      popover="manual"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduce ? { duration: 0.15 } : { type: "spring", stiffness: 400, damping: 32 }}
      // A press leaves the caret where it is.
      onMouseDown={(event) => event.preventDefault()}
      // Its own text styles, or it would take them from the text it is in.
      className="fixed inset-auto z-50 m-0 flex w-max gap-0.5 overflow-visible rounded-lg border bg-popover p-0.5 text-sm leading-none font-medium tracking-normal text-popover-foreground no-underline shadow-lg"
    >
      {(["add", "delete"] as const).map((action) => (
        <button
          key={action}
          type="button"
          data-action={action}
          // Spelled out, or Safari's Tab would pass it by.
          tabIndex={0}
          className={cn(
            "inline-flex h-7 items-center rounded-md px-2.5 whitespace-nowrap transition-colors hover:bg-muted pointer-coarse:h-11 pointer-coarse:px-4",
            focusRing
          )}
        >
          {action === "add" ? "Add a source" : "Delete"}
        </button>
      ))}
    </motion.span>
  )
}

interface SentenceProps {
  id: string
  text: string
  issue?: string
  marks: Mark[]
  editable: boolean
  /** Whether Tab stops at it, as it does at one of them. The arrow keys go on from there. */
  stop: boolean
  /** Where the caret goes, while it is being edited. */
  caret: Caret | null
  /** What has its panel open: the id of a source, or "" for the issue. */
  open: string | null
  /** The id of what tells screen readers about the keys. */
  hint: string
}

function isSameSentence(a: SentenceProps, b: SentenceProps) {
  return (
    a.id === b.id &&
    a.text === b.text &&
    a.issue === b.issue &&
    a.editable === b.editable &&
    a.stop === b.stop &&
    a.caret === b.caret &&
    a.open === b.open &&
    a.hint === b.hint &&
    a.marks.length === b.marks.length &&
    a.marks.every(({ id, number, title }, i) => {
      const other = b.marks[i]
      return id === other?.id && number === other.number && title === other.title
    })
  )
}

/** One sentence with its marks. The draft around it handles its events, so that it renders only when it changes. */
const Sentence = React.memo(function Sentence({
  id,
  text,
  issue,
  marks,
  editable,
  stop,
  caret,
  open,
  hint,
}: SentenceProps) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()
  const editing = caret !== null

  React.useLayoutEffect(() => {
    const node = ref.current
    if (!node || !caret) return
    // A browser that does not know plaintext-only.
    if (!node.isContentEditable) node.contentEditable = "true"
    // Focus anew, so that a screen reader finds out that it is a text field now. Nothing else need
    // know that it was gone.
    const hush = (event: Event) => event.stopPropagation()
    node.addEventListener("focusout", hush)
    node.blur()
    node.removeEventListener("focusout", hush)
    node.focus({ preventScroll: true })
    putCaret(node, caret)

    // Safari lets the arrow keys take the caret out of the sentence and leave focus behind.
    const onSelectionChange = () => {
      const selection = window.getSelection()
      const at = selection?.focusNode
      if (!at || document.activeElement !== node || node.contains(at)) return
      const isBehind = node.compareDocumentPosition(at) & Node.DOCUMENT_POSITION_FOLLOWING
      const edge = isBehind ? node.childNodes.length : 0
      if (!selection.isCollapsed && node.contains(selection.anchorNode)) selection.extend(node, edge)
      else selection.collapse(node, edge)
    }
    document.addEventListener("selectionchange", onSelectionChange)
    return () => document.removeEventListener("selectionchange", onSelectionChange)
  }, [caret])

  // What was typed is the browser's doing, so React does not know of it and cannot undo it.
  React.useLayoutEffect(() => {
    const node = ref.current
    if (node && !editing && node.textContent !== text) node.textContent = text
  }, [editing, text])

  return (
    <span data-sentence={id} data-editing={editing || undefined}>
      <span
        ref={ref}
        data-text=""
        role={editing ? "textbox" : editable ? "button" : undefined}
        aria-label={editing ? "Sentence" : undefined}
        aria-describedby={editable && !editing ? hint : undefined}
        // One with something wrong can be gone to, also where nothing can be edited.
        tabIndex={editable ? (stop ? 0 : -1) : issue ? -1 : undefined}
        contentEditable={editing ? "plaintext-only" : undefined}
        suppressContentEditableWarning
        enterKeyHint="done"
        className={cn(
          "-mx-[0.12em] scroll-my-20 rounded-[0.2em] box-decoration-clone px-[0.12em] py-[0.08em] outline-none",
          // An outline goes around all of its lines at once. A ring would go around each.
          editing ? "bg-accent caret-primary" : "focus-visible:outline-[3px] focus-visible:outline-ring/50 focus-visible:outline-solid",
          editable && "cursor-text transition-colors",
          editable && !editing && "hover:bg-muted",
          // An empty line would have no height for the caret.
          editing && "empty:inline-block empty:min-w-2",
          issue && "underline decoration-wavy decoration-1 underline-offset-[0.3em] [text-decoration-color:var(--flag)]",
          FLAG
        )}
      >
        {text}
      </span>
      {editing ? <EditBar /> : null}
      <AnimatePresence initial={false}>
        {marks.map((mark) => (
          <motion.span
            key={mark.id}
            className="whitespace-nowrap select-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
          >
            {/* Keeps the mark on the line of the last word. */}
            {"\u2060"}
            <button
              type="button"
              data-mark={mark.id}
              tabIndex={editable ? -1 : undefined}
              aria-haspopup="dialog"
              aria-expanded={open === mark.id}
              aria-label={`Source ${mark.number}: ${mark.title}`}
              className={cn(
                "relative -top-[0.06em] ms-[0.25em] me-[0.1em] inline-flex h-[1.64em] min-w-[1.64em] cursor-pointer items-center justify-center rounded-full bg-muted px-[0.35em] align-middle text-[0.6875em] leading-none font-medium text-muted-foreground tabular-nums transition-colors",
                "hover:bg-primary hover:text-primary-foreground aria-expanded:bg-primary aria-expanded:text-primary-foreground",
                "pointer-coarse:after:absolute pointer-coarse:after:-inset-3",
                focusRing
              )}
            >
              {mark.number}
            </button>
          </motion.span>
        ))}
      </AnimatePresence>
      {issue ? (
        <>
          {" "}
          <IssueMark editable={editable} expanded={open === ""}>
            {issue}
          </IssueMark>
        </>
      ) : null}
    </span>
  )
}, isSameSentence)

/** What is wrong with a sentence, in words. Pressed, it offers what to do about it. */
function IssueMark({ editable, expanded, children }: { editable: boolean; expanded: boolean; children: string }) {
  const className = cn(
    FLAG,
    "relative -top-[0.06em] inline-flex h-[1.7em] max-w-full items-center rounded-full select-none bg-[color-mix(in_oklab,var(--flag)_14%,transparent)] px-[0.65em] align-middle text-[0.75em] leading-none font-medium whitespace-nowrap text-[color-mix(in_oklab,var(--flag)_62%,var(--foreground))]"
  )
  // A long one is cut short rather than wider than the draft.
  const words = <span className="truncate">{children}</span>
  if (!editable) return <span className={className}>{words}</span>
  return (
    <button
      type="button"
      data-issue=""
      tabIndex={-1}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      className={cn(
        className,
        "cursor-pointer transition-colors hover:bg-[color-mix(in_oklab,var(--flag)_24%,transparent)] aria-expanded:bg-[color-mix(in_oklab,var(--flag)_24%,transparent)] pointer-coarse:after:absolute pointer-coarse:after:-inset-3",
        focusRing
      )}
    >
      {words}
    </button>
  )
}

const panelButton = cn(
  "inline-flex h-8 items-center rounded-lg px-3 text-sm font-medium transition-colors hover:bg-muted pointer-coarse:h-11",
  focusRing
)

/** A source that a sentence cites. */
function SourceCard({ source, onRemove }: { source: CitedSource; onRemove?: () => void }) {
  return (
    <div className="flex flex-col gap-2.5 p-4">
      <p className="font-medium text-pretty">{source.title}</p>
      {source.quote ? (
        <blockquote className="border-s-2 ps-3 text-pretty text-muted-foreground">{source.quote}</blockquote>
      ) : null}
      {source.meta ? <p className="text-xs text-muted-foreground">{source.meta}</p> : null}
      {source.url || onRemove ? (
        <div className="mt-1 flex flex-wrap gap-2">
          {source.url ? (
            <a href={source.url} target="_blank" rel="noopener noreferrer" className={cn(panelButton, "border shadow-xs")}>
              Go to source
            </a>
          ) : null}
          {onRemove ? (
            <button type="button" onClick={onRemove} className={panelButton}>
              Remove
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

interface SourcePickerProps {
  sources: CitedSource[]
  /** What is wrong with the sentence it is for. */
  issue?: string
  onChoose: (id: string) => void
  onIgnore: () => void
}

/** The sources to choose from, with a box to search them. */
function SourcePicker({ sources, issue, onChoose, onIgnore }: SourcePickerProps) {
  const id = React.useId()
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)
  const pointer = React.useRef("")
  const words = fold(query).split(/\s+/).filter(Boolean)
  const found = sources.filter(({ title, quote = "", meta = "" }) => {
    const text = fold(`${title} ${quote} ${meta}`)
    return words.every((word) => text.includes(word))
  })
  const current = Math.min(active, found.length - 1)

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    const source = found[current]
    // An input method uses Enter and the arrows for its own candidates. Safari reports keyCode 229, not isComposing.
    if (event.nativeEvent.isComposing || event.keyCode === 229 || !source) return
    if (event.key === "Enter") onChoose(source.id)
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const next = (current + (event.key === "ArrowDown" ? 1 : -1) + found.length) % found.length
      setActive(next)
      document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: "nearest" })
    } else return
    event.preventDefault()
  }

  return (
    <div className="flex flex-col">
      <p className="px-4 pt-3 font-medium">{issue ?? "Add a source"}</p>
      <input
        type="text"
        role="combobox"
        aria-label="Search sources"
        aria-expanded={found.length > 0}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={found.length ? `${id}-${current}` : undefined}
        placeholder="Search sources"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setActive(0)
        }}
        onKeyDown={onKeyDown}
        className="h-10 shrink-0 border-b bg-transparent px-4 text-base outline-none placeholder:text-muted-foreground sm:text-sm pointer-coarse:h-11 pointer-coarse:text-base"
      />
      <ul
        id={`${id}-list`}
        role="listbox"
        aria-label="Sources"
        className="flex max-h-72 flex-col gap-0.5 overflow-y-auto overscroll-contain p-1"
      >
        {found.map((source, index) => (
          <li
            key={source.id}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === current}
            onClick={() => onChoose(source.id)}
            // WebKit sends these when the list scrolls under a resting pointer. Only a real move picks.
            onMouseMove={(event) => {
              const at = `${event.clientX},${event.clientY}`
              if (at === pointer.current) return
              pointer.current = at
              setActive(index)
            }}
            className={cn(
              "shrink-0 scroll-my-1 cursor-pointer rounded-xl px-3 py-2 select-none pointer-coarse:py-3",
              index === current && "bg-accent text-accent-foreground"
            )}
          >
            <span className="block truncate">{source.title}</span>
            {source.meta ? <span className="block truncate text-xs text-muted-foreground">{source.meta}</span> : null}
          </li>
        ))}
      </ul>
      {found.length ? null : (
        <p role="status" className="px-4 pb-4 text-muted-foreground">
          {sources.length ? "No source matches. Try another word." : "This sentence cites every source."}
        </p>
      )}
      {issue ? (
        <div className="border-t p-1">
          <button type="button" onClick={onIgnore} className={cn(panelButton, "w-full rounded-xl px-3 font-normal text-muted-foreground")}>
            Leave it as it is
          </button>
        </div>
      ) : null}
    </div>
  )
}

/**
 * A draft in which every sentence carries the sources it rests on, as small numbered marks that
 * open. A sentence that needs one says so, and any sentence can be rewritten where it stands.
 */
export function CitationEditor({
  title,
  sentences,
  sources,
  onSentencesChange,
  unsourced = "Needs a source",
  className,
  ...props
}: CitationEditorProps) {
  const id = React.useId()
  const [editing, setEditing] = React.useState<{ id: string; caret: Caret } | null>(null)
  const [panel, setPanel] = React.useState<Panel | null>(null)
  const draftRef = React.useRef<HTMLDivElement>(null)
  // The sentence that had focus last, where Tab comes back to, and which previous and next go from.
  const [last, setLast] = React.useState<string>()
  const reduce = useReducedMotion()
  const editable = onSentencesChange !== undefined

  const byId = new Map(sources.map((source) => [source.id, source]))
  // Sources are numbered as the text comes to them.
  const numbers = new Map<string, number>()
  for (const sentence of sentences) {
    for (const source of sentence.sources ?? []) {
      if (byId.has(source) && !numbers.has(source)) numbers.set(source, numbers.size + 1)
    }
  }
  // A paragraph stays the same element when its first sentence goes, or another one above it comes,
  // and so do its sentences, with focus and what is being typed.
  const [shown, setShown] = React.useState(() => ({ sentences, paragraphs: paragraphsOf(sentences, []) }))
  let { paragraphs } = shown
  if (sentences !== shown.sentences) {
    paragraphs = paragraphsOf(sentences, paragraphs)
    setShown({ sentences, paragraphs })
  }
  const issues = sentences.flatMap(({ issue }) => issue ?? [])
  const panelSentence = sentences.find((sentence) => sentence.id === panel?.sentence)
  const panelSource = panel?.source === undefined ? undefined : byId.get(panel.source)

  const holderOf = (sentence: string) =>
    Array.from(draftRef.current?.querySelectorAll<HTMLElement>("[data-sentence]") ?? []).find(
      (holder) => holder.dataset.sentence === sentence
    )
  const stop = sentences.some((sentence) => sentence.id === last) ? last : sentences[0]?.id
  const textOf = (sentence: string | undefined) =>
    sentence === undefined ? undefined : holderOf(sentence)?.querySelector<HTMLElement>("[data-text]")

  function change(which: string, next: Partial<CitedSentence>) {
    onSentencesChange?.(sentences.map((sentence) => (sentence.id === which ? { ...sentence, ...next } : sentence)))
  }

  function drop(which: string) {
    const index = sentences.findIndex((sentence) => sentence.id === which)
    const dropped = sentences[index]
    const next = sentences[index + 1]
    if (!dropped) return
    onSentencesChange?.(
      sentences
        .filter((sentence) => sentence !== dropped)
        // The sentence after it begins the paragraph in its place.
        .map((sentence) => (sentence === next && dropped.paragraph ? { ...next, paragraph: true } : sentence))
    )
  }

  /** Takes a sentence out. One that still has words closes up first. */
  function remove(which: string, closesUp: boolean) {
    const holder = holderOf(which)
    // Focus goes on to the next one, unless it went elsewhere.
    if (holder?.contains(document.activeElement)) {
      const index = sentences.findIndex((sentence) => sentence.id === which)
      textOf((sentences[index + 1] ?? sentences[index - 1])?.id)?.focus()
    }
    if (!holder || !closesUp || reduce) return drop(which)
    const closing = holder.animate({ fontSize: "0px", opacity: 0 }, { duration: 240, easing: EASING, fill: "forwards" })
    const done = () => {
      flushSync(() => latest.current.drop(which))
      // It opens up again if it was kept after all.
      closing.cancel()
    }
    closing.finished.then(done, done)
  }

  const typedIn = (which: string) => textOf(which)?.textContent?.replace(/\s+/g, " ").trim()

  /** Takes what was typed into the draft. */
  function save(which: string, typed: string | undefined) {
    const before = sentences.find((sentence) => sentence.id === which)
    if (!before || typed === undefined || typed === before.text) return
    if (typed) change(which, { text: typed })
    else remove(which, false)
  }

  /** Ends editing, and saves what was typed unless it is to be put back. */
  function stopEditing(saves: boolean) {
    if (!editing) return
    const typed = typedIn(editing.id)
    flushSync(() => setEditing(null))
    if (saves) save(editing.id, typed)
  }

  function startEditing(sentence: string, caret: Caret) {
    // At once, while the press still counts as one, or a phone would not bring up its keyboard.
    flushSync(() => setEditing({ id: sentence, caret }))
  }

  function show(sentence: string, anchor: HTMLElement, source?: string) {
    const same = panel?.open && panel.sentence === sentence && panel.source === source
    setPanel({ sentence, source, anchor, open: !same })
  }

  function hide() {
    setPanel((now) => now && { ...now, open: false })
  }

  /** Goes to the sentence before or after that has something wrong with it. */
  function go(step: 1 | -1) {
    const from = sentences.findIndex((sentence) => sentence.id === last)
    const flagged = sentences.flatMap((sentence, index) => (sentence.issue ? index : []))
    const to =
      step === 1
        ? (flagged.find((index) => index > from) ?? flagged[0])
        : (flagged.findLast((index) => index < from) ?? flagged.at(-1))
    const node = to === undefined ? undefined : textOf(sentences[to]?.id)
    if (!node) return
    node.focus({ preventScroll: true })
    node.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" })
    // After a press of the mouse there is no focus ring to show where it went.
    node.animate([{ backgroundColor: "color-mix(in oklab, var(--flag) 30%, transparent)", offset: 0 }], {
      duration: 1200,
      easing: "ease-out",
    })
  }

  function onClick(event: React.MouseEvent) {
    const target = event.target as Element
    const which = target.closest<HTMLElement>("[data-sentence]")?.dataset.sentence
    if (which === undefined) return
    const mark = target.closest<HTMLElement>("[data-mark]")
    if (mark) return show(which, mark, mark.dataset.mark)
    const issue = target.closest<HTMLElement>("[data-issue]")
    if (issue) return show(which, issue)
    const action = target.closest<HTMLElement>("[data-action]")?.dataset.action
    if (action === "add") {
      stopEditing(true)
      const anchor = textOf(which)
      if (anchor) show(which, anchor)
    } else if (action === "delete") {
      textOf(which)?.focus()
      flushSync(() => setEditing(null))
      remove(which, true)
    } else if (editable && editing?.id !== which && target.closest("[data-text]")) {
      // Not where text was selected, such as to copy it.
      if (window.getSelection()?.isCollapsed !== false) startEditing(which, { x: event.clientX, y: event.clientY })
    }
  }

  function onKeyDown(event: React.KeyboardEvent) {
    // An input method uses these keys too. Safari reports keyCode 229, not isComposing.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    const target = event.target as HTMLElement
    const holder = target.closest<HTMLElement>("[data-sentence]")
    const which = holder?.dataset.sentence
    if (!holder || which === undefined || !editable) return
    const { key } = event
    if (editing?.id === which) {
      const typing = target.matches("[data-text]")
      if (key === "Escape" || (key === "Enter" && typing)) {
        event.preventDefault()
        event.stopPropagation()
        textOf(which)?.focus()
        stopEditing(key === "Enter")
      }
      return
    }
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    if ((key === "Enter" || key === " ") && target.matches("[data-text]")) startEditing(which, "end")
    else if (key === "ArrowDown" || key === "ArrowUp") {
      const index = sentences.findIndex((sentence) => sentence.id === which)
      textOf(sentences[index + (key === "ArrowDown" ? 1 : -1)]?.id)?.focus()
    } else if (key === "ArrowLeft" || key === "ArrowRight") {
      const stops = Array.from(holder.querySelectorAll<HTMLElement>("[data-text], [data-mark], [data-issue]"))
      const forward = (key === "ArrowRight") === (getComputedStyle(holder).direction !== "rtl")
      stops[stops.indexOf(target) + (forward ? 1 : -1)]?.focus()
    } else return
    event.preventDefault()
  }

  function onBlur(event: React.FocusEvent) {
    const holder = event.target.closest<HTMLElement>("[data-editing]")
    // Not when focus goes to the bar under it, or the whole window loses it.
    if (!holder || holder.contains(event.relatedTarget) || document.activeElement === event.target) return
    stopEditing(true)
  }

  function leave() {
    if (editing) save(editing.id, typedIn(editing.id))
  }

  // For what happens later than the render it began in.
  const latest = React.useRef({ stopEditing, drop, leave })
  React.useLayoutEffect(() => {
    latest.current = { stopEditing, drop, leave }
  })

  React.useLayoutEffect(() => {
    const draft = draftRef.current
    // A phone's keyboard may say that a line break is coming without saying that Enter was pressed.
    // Where plaintext-only is not known, these also keep out bold and the like.
    function onBeforeInput(event: InputEvent) {
      if (!/^(format|insertParagraph|insertLineBreak)/.test(event.inputType)) return
      event.preventDefault()
      if (event.inputType.startsWith("insert") && !event.isComposing) latest.current.stopEditing(true)
    }
    draft?.addEventListener("beforeinput", onBeforeInput)
    return () => {
      draft?.removeEventListener("beforeinput", onBeforeInput)
      // Leaving the page saves too. Next.js keeps it, and all this would still be open on the way back.
      latest.current.leave()
      setEditing(null)
      setPanel(null)
    }
  }, [])

  return (
    <section
      data-slot="citation-editor"
      aria-labelledby={title ? `${id}-title` : undefined}
      className={cn("flex min-w-0 flex-col gap-2 text-base leading-relaxed", className)}
      {...props}
    >
      {title ? (
        <h2 id={`${id}-title`} className="text-lg leading-snug font-semibold tracking-tight text-balance">
          {title}
        </h2>
      ) : null}
      {editable || issues.length ? (
        <div className="flex min-h-8 items-center justify-between gap-2 text-sm">
          <p role="status" className="text-muted-foreground tabular-nums">
            {summary(issues)}
          </p>
          {issues.length ? (
            <div className="flex gap-1.5">
              {([-1, 1] as const).map((step) => (
                <button
                  key={step}
                  type="button"
                  aria-label={step === 1 ? "Next sentence to fix" : "Previous sentence to fix"}
                  onClick={() => go(step)}
                  className={cn(
                    touch,
                    "grid size-8 place-items-center rounded-lg border bg-background text-foreground shadow-xs transition-colors hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50",
                    focusRing
                  )}
                >
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
                    <path
                      d={step === 1 ? "m4 6 4 4 4-4" : "m4 10 4-4 4 4"}
                      stroke="currentColor"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      <div
        ref={draftRef}
        onClick={onClick}
        onKeyDown={onKeyDown}
        onBlur={onBlur}
        onFocus={(event) => {
          const sentence = event.target.closest<HTMLElement>("[data-sentence]")?.dataset.sentence
          if (sentence !== undefined) setLast(sentence)
        }}
        onPaste={(event) => {
          if (!editing) return
          event.preventDefault()
          const text = event.clipboardData.getData("text/plain").replace(/\s+/g, " ")
          // The one way that undo knows of.
          document.execCommand("insertText", false, text)
        }}
        onDrop={(event) => {
          if (editing) event.preventDefault()
        }}
        className="flex flex-col gap-4 [overflow-wrap:anywhere]"
      >
        {paragraphs.length ? null : <p className="text-muted-foreground">There is nothing in this draft.</p>}
        {paragraphs.map((paragraph) => (
          <p key={paragraph.name}>
            {paragraph.sentences.map(({ id: which, text, issue, sources: cited = [] }) => (
              <React.Fragment key={which}>
                <Sentence
                  id={which}
                  text={text}
                  issue={issue}
                  marks={[...new Set(cited)].flatMap((source) => {
                    const number = numbers.get(source)
                    return number ? { id: source, number, title: byId.get(source)!.title } : []
                  })}
                  editable={editable}
                  stop={which === stop}
                  caret={editing?.id === which ? editing.caret : null}
                  open={panel?.open && panel.sentence === which ? (panel.source ?? "") : null}
                  hint={`${id}-hint`}
                />
                {/* Chinese and Japanese leave no space between sentences. */}
                {/[\u3000-\u303f\uff00-\uffef][’”]*$/.test(text) ? null : " "}
              </React.Fragment>
            ))}
          </p>
        ))}
      </div>
      {editable ? (
        <p id={`${id}-hint`} hidden>
          Enter edits it. Up and down go to the other sentences, left and right to its sources.
        </p>
      ) : null}

      <AnimatedPopover
        // One for each thing it opens for, as it stays with what it was opened on.
        key={panel ? `${panel.sentence}/${panel.source ?? ""}` : ""}
        anchor={panel?.anchor}
        open={Boolean(panel?.open && panelSentence)}
        onOpenChange={(open) => {
          if (!open) hide()
        }}
        label={panelSource ? `Source ${numbers.get(panelSource.id) ?? ""}` : (panelSentence?.issue ?? "Add a source")}
        className="w-80 p-0"
        onClick={(event) => event.stopPropagation()}
      >
        {panel && panelSentence ? (
          panel.source === undefined ? (
            <SourcePicker
              sources={sources.filter((source) => !panelSentence.sources?.includes(source.id))}
              issue={panelSentence.issue}
              onChoose={(source) => {
                hide()
                textOf(panel.sentence)?.focus()
                change(panel.sentence, { sources: [...(panelSentence.sources ?? []), source], issue: undefined })
              }}
              onIgnore={() => {
                hide()
                textOf(panel.sentence)?.focus()
                change(panel.sentence, { issue: undefined })
              }}
            />
          ) : panelSource ? (
            <SourceCard
              source={panelSource}
              onRemove={
                editable
                  ? () => {
                      const rest = (panelSentence.sources ?? []).filter((source) => source !== panelSource.id)
                      hide()
                      textOf(panel.sentence)?.focus()
                      change(panel.sentence, {
                        sources: rest,
                        issue: panelSentence.issue ?? (rest.length ? undefined : (unsourced ?? undefined)),
                      })
                    }
                  : undefined
              }
            />
          ) : null
        ) : null}
      </AnimatedPopover>
    </section>
  )
}
