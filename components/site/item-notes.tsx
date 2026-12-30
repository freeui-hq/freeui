import { Fragment } from "react"

// Code in the catalogue's plain text: anything in backticks, an attribute with its value, a CSS
// variable, an aria- or data- attribute, a camelCase name, a component of the item itself, and a
// word in lower case that starts a sentence, which is always a prop.
const CODE = [
  /`[^`]+`/,
  /(?<![\w-])[a-zA-Z][\w-]*=(?:\{.*?\}|"[^"]*")(?=[\s.,;:)]|$)/,
  /(?<![\w-])--[a-z][\w-]*/,
  /(?<![\w-])(?:aria|data)-[a-z][\w-]*/,
  /(?<![\w/.-])(?!iPhone|iPad|iOS|macOS)[a-z]+[A-Z]\w*(?:\(\))?/,
  /(?<=^|[.?!] )(?!shadcn|iPhone|iPad|iOS|macOS)[a-z]\w*(?=[ ,])/,
].map((pattern) => pattern.source)

function Text({ children, names }: { children: string; names: string[] }) {
  const own = names.map((name) => `(?<![\\w<])${name}(?!\\w)`)
  // Splitting on one group leaves the code at every odd place.
  return children.split(new RegExp(`(${[...CODE, ...own].join("|")})`)).map((part, i) =>
    i % 2 ? (
      <code key={i} className="font-mono text-[0.9em] break-words text-foreground">
        {part.replaceAll("`", "")}
      </code>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    )
  )
}

/** The first paragraph of an entry's whenToUse: when to pick it, and what to pick instead. */
export function WhenToUse({ text, names }: { text: string; names: string[] }) {
  return (
    <p className="max-w-2xl leading-7 text-muted-foreground">
      <Text names={names}>{text}</Text>
    </p>
  )
}

/** The other paragraphs: how it behaves and how to set it up, one subject each. */
export function GoodToKnow({ notes, names }: { notes: string[]; names: string[] }) {
  return (
    <ul className="flex max-w-2xl list-disc flex-col gap-3 pl-5 leading-7 text-muted-foreground marker:text-muted-foreground/50">
      {notes.map((note) => (
        <li key={note} className="pl-1">
          <Text names={names}>{note}</Text>
        </li>
      ))}
    </ul>
  )
}
