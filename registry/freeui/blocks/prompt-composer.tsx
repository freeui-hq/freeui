"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { ModelPicker, type ModelOption } from "@/registry/freeui/ui/model-picker"

export type ComposerValue = { text: string; files: File[]; model: string }

// The composer handles these events on its form itself. Every other form attribute passes through.
type FormProps = Omit<
  React.ComponentProps<"form">,
  "onSubmit" | "onKeyDown" | "onDragEnter" | "onDragLeave" | "onDragOver" | "onDrop" | "children"
>

export interface PromptComposerProps extends FormProps {
  /** Called on send. The box clears at once; if the promise rejects, the message comes back. */
  onSubmit?: (value: ComposerValue) => void | Promise<void>
  /** While "streaming", the send button becomes Stop and Escape stops too. */
  status?: "idle" | "streaming"
  /** Called by Stop and by Escape while streaming. */
  onStop?: () => void
  /** Models for the picker in the toolbar. Leave it out to hide the picker. */
  models?: ModelOption[]
  /** The model chosen until someone picks another. Defaults to the first model. */
  defaultModel?: string
  placeholder?: string
  /** Most files one message can carry. */
  maxFiles?: number
  /** File types, as in a file input's accept attribute. Dropped and pasted files are held to it too. */
  accept?: string
}

type Attachment = { id: number; file: File }

const UNITS = ["B", "KB", "MB", "GB"]
// The text box and the invisible copy that sizes it share every measure that affects wrapping. The
// space above and below the text is transparent border, not padding. A border still takes clicks,
// and scrolled lines are clipped at its inner edge instead of running up to the rounded corner.
const FIELD = "col-start-1 row-start-1 border-t-12 border-b-4 border-transparent px-4 text-base leading-6"
const SWAP =
  "col-start-1 row-start-1 size-4 transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"

/** A size to read at a glance: 940 B, 18 KB, 2.4 MB. */
function formatSize(bytes: number) {
  let size = bytes
  let unit = 0
  while (size >= 1024 && unit < UNITS.length - 1) {
    size /= 1024
    unit++
  }
  return `${unit > 0 && size < 10 ? size.toFixed(1) : Math.round(size)} ${UNITS[unit]}`
}

/** Whether a file fits an accept list such as "image/*,.pdf", read the way a file input reads it. */
function accepts(file: File, accept: string | undefined) {
  if (!accept) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return accept.split(",").some((token) => {
    const rule = token.trim().toLowerCase()
    if (rule.startsWith(".")) return name.endsWith(rule)
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1))
    return rule !== "" && rule === type
  })
}

const carriesFiles = (event: React.DragEvent) => event.dataTransfer.types.includes("Files")

/** Whether copied HTML holds any words, not only images. The parsed document loads nothing. */
const hasText = (html: string) =>
  Boolean(html && new DOMParser().parseFromString(html, "text/html").body.textContent?.trim())

/** The extension shown on a file without a thumbnail, such as PDF. */
function fileLabel(name: string) {
  const extension = name.includes(".") ? name.split(".").pop()! : ""
  return extension && extension.length <= 4 ? extension.toUpperCase() : "FILE"
}

function PaperclipIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={className}>
      <path
        d="M13.5 7.5 8.2 12.8a3.25 3.25 0 0 1-4.6-4.6l5.5-5.5a2.1 2.1 0 0 1 3 3L6.6 11.2a1 1 0 0 1-1.4-1.4l5.1-5.1"
        stroke="currentColor"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function AttachmentChip({ id, file, onRemove }: { id: number; file: File; onRemove: () => void }) {
  const reduce = useReducedMotion()
  const image = file.type.startsWith("image/")
  const thumbnailRef = React.useRef<HTMLSpanElement>(null)

  // The object URL lives as long as the chip. Removing the chip, sending the message or unmounting revokes it.
  React.useEffect(() => {
    const thumbnail = thumbnailRef.current
    if (!thumbnail) return
    const url = URL.createObjectURL(file)
    thumbnail.style.backgroundImage = `url("${url}")`
    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
    <motion.li
      layout
      data-attachment={id}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      // A quick exit, so the chips after it start sliding over sooner.
      exit={{ opacity: 0, scale: reduce ? 1 : 0.9, transition: { duration: 0.15 } }}
      transition={
        reduce
          ? { duration: 0.15, scale: { duration: 0 }, layout: { duration: 0 } }
          : { type: "spring", stiffness: 400, damping: 32 }
      }
      className="flex h-12 max-w-56 min-w-0 items-center gap-2.5 rounded-xl border bg-muted/50 py-1.5 pr-1.5 pl-1.5"
    >
      {/* The thumbnail sits on a layer above the extension, so an image the browser cannot draw shows the label. */}
      <span
        aria-hidden
        className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg border bg-background text-[0.625rem] font-semibold tracking-wide text-muted-foreground"
      >
        {fileLabel(file.name)}
        {image ? <span ref={thumbnailRef} className="absolute inset-0 bg-cover bg-center" /> : null}
      </span>
      <span className="min-w-0 flex-1">
        <span title={file.name} className="block truncate text-sm leading-5 font-medium">
          {file.name}
        </span>
        <span className="block text-xs leading-4 text-muted-foreground">{formatSize(file.size)}</span>
      </span>
      <button
        type="button"
        aria-label={`Remove ${file.name}`}
        onClick={onRemove}
        className="grid size-6 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-background hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5">
          <path d="m4.5 4.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
        </svg>
      </button>
    </motion.li>
  )
}

/**
 * The message box of an AI chat app. The text box grows with the message up to eight lines, Enter
 * sends and Shift+Enter adds a line. Files come in through the attach button, by dropping them on
 * the box or by pasting images, and wait as chips until the message goes. The send button turns
 * into Stop while the answer streams, and Escape stops too.
 */
export function PromptComposer({
  onSubmit,
  status = "idle",
  onStop,
  models,
  defaultModel,
  placeholder = "Message Kite",
  maxFiles = 10,
  accept,
  className,
  ...props
}: PromptComposerProps) {
  const fieldId = React.useId()
  const [text, setText] = React.useState("")
  const [attachments, setAttachments] = React.useState<Attachment[]>([])
  // The model someone picked. Until they pick one it follows defaultModel, so models that load later still show.
  const [picked, setPicked] = React.useState<string>()
  const model = picked ?? defaultModel ?? models?.[0]?.id ?? ""
  const [dragging, setDragging] = React.useState(false)
  // Keys the chip list, so a sent message's chips leave with it at once instead of fading out.
  const [sends, setSends] = React.useState(0)
  // A short line by the send button when something went wrong, and what screen readers hear.
  const [notice, setNotice] = React.useState("")
  const [announcement, setAnnouncement] = React.useState("")
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const listRef = React.useRef<HTMLUListElement>(null)
  const nextId = React.useRef(0)
  // Drag events fire on every child the pointer crosses. The box is a drop target while this is above zero.
  const dragDepth = React.useRef(0)

  const streaming = status === "streaming"
  const empty = !text.trim() && attachments.length === 0
  const unavailable = streaming ? !onStop : empty
  const limit = maxFiles === 1 ? "You can attach one file." : `You can attach up to ${maxFiles} files.`

  function inform(done: string, problem = "") {
    setNotice(problem)
    setAnnouncement([done, problem].filter(Boolean).join(" "))
  }

  function addFiles(files: File[]) {
    const refused = files.filter((file) => !accepts(file, accept))
    const supported = files.filter((file) => accepts(file, accept))
    const added = supported.slice(0, Math.max(maxFiles - attachments.length, 0))
    setAttachments([...attachments, ...added.map((file) => ({ id: nextId.current++, file }))])

    const problems: string[] = []
    if (refused.length === 1) problems.push(`${refused[0]!.name} is not a file type you can attach.`)
    if (refused.length > 1) problems.push(`${refused.length} files are not a type you can attach.`)
    if (added.length < supported.length) problems.push(limit)
    const done = added.length === 1 ? `Attached ${added[0]!.name}.` : added.length > 1 ? `Attached ${added.length} files.` : ""
    inform(done, problems.join(" "))
  }

  function remove(id: number) {
    const index = attachments.findIndex((item) => item.id === id)
    const removed = attachments[index]
    // A chip that is already fading out can still take a second click.
    if (!removed) return
    const neighbour = attachments[index + 1] ?? attachments[index - 1]
    setAttachments(attachments.filter((item) => item.id !== id))
    inform(`Removed ${removed.file.name}.`)
    // Focus moves to the chip that takes its place, or back to the text after the last one.
    const target = neighbour
      ? listRef.current?.querySelector<HTMLButtonElement>(`[data-attachment="${neighbour.id}"] button`)
      : textareaRef.current
    target?.focus()
  }

  async function send() {
    if (streaming || empty) return
    setText("")
    setAttachments([])
    setSends((count) => count + 1)
    inform("")
    textareaRef.current?.focus()
    try {
      await onSubmit?.({ text: text.trim(), files: attachments.map((item) => item.file), model })
    } catch {
      // Nothing written is lost. The message comes back unless a new one is already under way.
      setText((current) => current || text)
      setAttachments((current) => (current.length ? current : attachments))
      inform("", "Your message was not sent. Try again.")
    }
  }

  return (
    <form
      data-slot="prompt-composer"
      data-status={status}
      data-dragging={dragging || undefined}
      onSubmit={(event) => {
        event.preventDefault()
        send()
      }}
      onKeyDown={(event) => {
        // While an input method is composing, Escape belongs to it.
        if (event.key !== "Escape" || !streaming || !onStop || event.nativeEvent.isComposing) return
        event.preventDefault()
        onStop()
      }}
      onDragEnter={(event) => {
        if (!carriesFiles(event)) return
        event.preventDefault()
        dragDepth.current++
        setDragging(true)
      }}
      onDragOver={(event) => {
        if (!carriesFiles(event)) return
        event.preventDefault()
        event.dataTransfer.dropEffect = "copy"
      }}
      onDragLeave={(event) => {
        if (!carriesFiles(event)) return
        dragDepth.current = Math.max(dragDepth.current - 1, 0)
        if (dragDepth.current === 0) setDragging(false)
      }}
      onDrop={(event) => {
        if (!carriesFiles(event)) return
        event.preventDefault()
        dragDepth.current = 0
        setDragging(false)
        addFiles(Array.from(event.dataTransfer.files))
      }}
      className={cn(
        "relative flex w-full flex-col rounded-3xl border bg-background text-start text-foreground shadow-sm transition-[border-color,box-shadow]",
        "has-[textarea:focus]:border-ring has-[textarea:focus]:ring-[3px] has-[textarea:focus]:ring-ring/30",
        className
      )}
      {...props}
    >
      <ul key={sends} ref={listRef} role="list" aria-label="Attachments" className="flex flex-wrap gap-2 px-3 pt-3 empty:hidden">
        <AnimatePresence initial={false}>
          {attachments.map((item) => (
            <AttachmentChip key={item.id} id={item.id} file={item.file} onRemove={() => remove(item.id)} />
          ))}
        </AnimatePresence>
      </ul>

      <label htmlFor={fieldId} className="sr-only">
        Message
      </label>
      <div className="grid grid-cols-1">
        <textarea
          ref={textareaRef}
          id={fieldId}
          rows={1}
          value={text}
          placeholder={placeholder}
          enterKeyHint="send"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            // Enter sends and Shift+Enter adds a line. Nothing fires while an input method is composing.
            // Safari ends the composition before the Enter that confirms it, and marks that keydown 229.
            const composing = event.nativeEvent.isComposing || event.keyCode === 229
            if (event.key !== "Enter" || event.shiftKey || composing) return
            event.preventDefault()
            send()
          }}
          onPaste={(event) => {
            const files = Array.from(event.clipboardData.files)
            // Word and Excel copy a picture of the selection along with its text, and people want the
            // text. A screenshot or a copied image has no text, so its picture attaches.
            if (!files.length || hasText(event.clipboardData.getData("text/html"))) return
            event.preventDefault()
            addFiles(files)
          }}
          className={cn(
            FIELD,
            "w-full min-w-0 resize-none overflow-y-auto bg-transparent outline-none placeholder:text-muted-foreground"
          )}
        />
        {/* An invisible copy of the text sets the height, so the box grows line by line up to eight, then scrolls. */}
        <div aria-hidden className={cn(FIELD, "invisible max-h-52 overflow-hidden break-words whitespace-pre-wrap")}>
          {`${text || placeholder} `}
        </div>
      </div>

      <div className="flex items-center gap-1 px-2.5 pt-1 pb-2.5">
        <button
          type="button"
          aria-label="Attach files"
          onClick={() => {
            if (attachments.length >= maxFiles) inform("", limit)
            else fileInputRef.current?.click()
          }}
          className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <PaperclipIcon className="size-4" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          hidden
          multiple={maxFiles > 1}
          accept={accept}
          onChange={(event) => {
            addFiles(Array.from(event.target.files ?? []))
            // Cleared, so choosing the same file again still counts as a change.
            event.target.value = ""
          }}
        />
        {models?.length ? <ModelPicker models={models} value={model} onValueChange={setPicked} /> : null}
        <p className="min-w-0 flex-1 px-1.5 text-end text-xs text-pretty text-muted-foreground">{notice}</p>
        {/* One button that changes role, so focus stays put when the answer starts or ends. Not a submit
            button, because Stop re-renders it before the browser acts on the click and a submit would send the draft. */}
        <button
          type="button"
          aria-label={streaming ? "Stop answering" : "Send message"}
          aria-disabled={unavailable || undefined}
          aria-keyshortcuts={streaming ? "Escape" : undefined}
          onClick={() => (streaming ? onStop?.() : send())}
          className="grid size-8 shrink-0 place-items-center rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground transition-[background-color,opacity] outline-none not-aria-disabled:hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-disabled:opacity-40"
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden className={cn(SWAP, streaming && "scale-50 opacity-0")}>
            <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg viewBox="0 0 16 16" aria-hidden className={cn(SWAP, !streaming && "scale-50 opacity-0")}>
            <rect x="4" y="4" width="8" height="8" rx="1.5" fill="currentColor" />
          </svg>
        </button>
      </div>

      <p role="status" className="sr-only">
        {announcement}
      </p>

      {dragging ? (
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-px z-10 flex items-center justify-center gap-2 rounded-[inherit] border-2 border-dashed border-primary bg-accent text-sm font-medium text-accent-foreground transition-opacity duration-150 starting:opacity-0 motion-reduce:transition-none"
        >
          <PaperclipIcon className="size-4 text-primary" />
          Drop files to attach them
        </div>
      ) : null}
    </form>
  )
}
