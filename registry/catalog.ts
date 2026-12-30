/**
 * The FreeUI catalogue: the single source of truth.
 *
 * `pnpm registry:build` turns this file into:
 *   - registry.json        → `shadcn build` → public/r/<name>.json (CLI + MCP installs)
 *   - __registry__/demos.tsx (live previews for the docs site)
 * and the site renders /components, /blocks, /llms.txt and /llms-full.txt from it.
 *
 * Adding an item: write the source file, write `<name>-demo.tsx` in examples/, add an entry here.
 * Keep it pure data (no imports) so scripts and the site can both read it.
 */

export type ItemKind = "component" | "motion" | "block" | "template"

/** A page a template writes into the app, and where it lands. */
export type TemplatePage = { path: string; target: string }

export type PropDoc = {
  name: string
  type: string
  default?: string
  description: string
}

export type RegistryEntry = {
  /** kebab-case, unique. Also the file name and the install name. */
  name: string
  kind: ItemKind
  title: string
  /** One sentence: what it is and what it does. */
  description: string
  category: string
  /** Source file, relative to the repo root. */
  file: string
  /** Live example shown in the docs, relative to the repo root. */
  example: string
  /** npm packages the source imports. */
  dependencies?: string[]
  /** Other FreeUI items the source imports. */
  uses?: string[]
  /**
   * When to reach for it, written for people and for AI agents choosing between items. The first
   * paragraph says when to pick it and what to pick instead. The rest say how it behaves, one
   * subject each, and show as a list under "Good to know".
   */
  whenToUse: string
  /** How an app uses it, in code, where the example cannot show it, such as what goes in which file. */
  usage?: string
  props?: PropDoc[]
  tags?: string[]
  /** Preview stage height in px for the docs. A block with one previews in a frame of that height and scrolls inside it, for blocks that pin or follow the scroll. */
  previewHeight?: number
  /** Templates only: every page file and where it lands in a Next.js app. `file` is the first. */
  pages?: TemplatePage[]
  /** Decoration that people now read as AI-made. Set through decorative(), which also says so in whenToUse; the agent rules count these. */
  decorative?: boolean
}

export const componentCategories = [
  { id: "buttons", title: "Buttons" },
  { id: "cards", title: "Cards" },
  { id: "navigation", title: "Navigation" },
  { id: "inputs", title: "Inputs" },
  { id: "charts", title: "Charts and data" },
  { id: "ai", title: "AI" },
  { id: "agents", title: "Agents" },
  { id: "overlays", title: "Overlays" },
  { id: "feedback", title: "Feedback" },
  { id: "layout", title: "Layout" },
] as const

export const motionCategories = [
  { id: "scroll", title: "Scroll" },
  { id: "text", title: "Text" },
  { id: "pointer", title: "Pointer and gestures" },
  { id: "layout", title: "Layout and transitions" },
  { id: "loops", title: "Loops" },
  { id: "backgrounds", title: "Backgrounds" },
] as const

export const blockCategories = [
  { id: "navigation", title: "Navigation" },
  { id: "hero", title: "Hero" },
  { id: "logos", title: "Logo clouds" },
  { id: "features", title: "Features" },
  { id: "stats", title: "Stats" },
  { id: "testimonials", title: "Testimonials" },
  { id: "pricing", title: "Pricing" },
  { id: "faq", title: "FAQ" },
  { id: "forms", title: "Forms" },
  { id: "auth", title: "Sign-in" },
  { id: "ai", title: "AI" },
  { id: "agents", title: "Agents" },
  { id: "dashboard", title: "Dashboards" },
  { id: "workflow", title: "Workflow" },
  { id: "content", title: "Content" },
  { id: "team", title: "Team" },
  { id: "events", title: "Events" },
  { id: "gallery", title: "Gallery" },
  { id: "visits", title: "Menus and visits" },
  { id: "cta", title: "Call to action" },
  { id: "footer", title: "Footer" },
  { id: "errors", title: "Error pages" },
] as const

export const templateCategories = [
  { id: "landing", title: "Landing pages" },
  { id: "places", title: "Places and makers" },
  { id: "apps", title: "Apps" },
  { id: "docs", title: "Docs, blogs and changelogs" },
] as const

/** Per kind: the docs path, the section label and its categories. */
export const kinds = {
  component: { path: "components", label: "Components", categories: componentCategories },
  motion: { path: "motion", label: "Motion", categories: motionCategories },
  block: { path: "blocks", label: "Blocks", categories: blockCategories },
  template: { path: "templates", label: "Templates", categories: templateCategories },
} as const satisfies Record<ItemKind, { path: string; label: string; categories: readonly { id: string; title: string }[] }>

const ui = (name: string) => `registry/freeui/ui/${name}.tsx`
const block = (name: string) => `registry/freeui/blocks/${name}.tsx`
const templatePage = (name: string, page: string) => `registry/freeui/templates/${name}/${page}.tsx`
const example = (name: string) => `registry/freeui/examples/${name}-demo.tsx`

const classNameProp: PropDoc = {
  name: "className",
  type: "string",
  description: "Extra classes, merged last so they win.",
}

// What every locale prop's description goes on to say, with the second where there are dates.
const localeNote =
  "Text keeps the server's formatting until it changes, then takes the browser's, which can differ a little. A locale the browser does not have, such as Icelandic in Chrome, changes from one style to the other."
const dateNote =
  "Saudi dates are Gregorian on the server and Islamic in Safari, unless you pass ar-SA-u-ca-gregory."

// What whenToUse goes on to say where gains or money in have a colour.
const positiveNote = "If your theme defines --positive, such as a green, gains and money in take it."

// What whenToUse says first for decoration: the backgrounds and the effects people now take for a
// page an AI made. The rules agents get list the same items, so a site keeps to one of them.
const DECORATIVE =
  "Decorative, and the kind of effect people now read as AI-made: use it in one place on a site at most."

/** Marks an item as decoration: whenToUse says so first, and the agent rules count it. */
const decorative = (whenToUse: string) => ({ decorative: true, whenToUse: `${DECORATIVE} ${whenToUse}` })

export const registry: RegistryEntry[] = [
  // ─── Buttons ──────────────────────────────────────────────────────────────
  {
    name: "shine-button",
    kind: "component",
    title: "Shine Button",
    description: "A primary call-to-action button with a band of light that sweeps across on hover.",
    category: "buttons",
    file: ui("shine-button"),
    example: example("shine-button"),
    ...decorative(
      "The single most important action on a site, such as the one in the hero. Every other action should be a plain or outline button.\n\nBlocks built on it, such as the heroes and Floating Navbar, leave their main button plain until you pass them `shine`.\n\nPure CSS, so it also works in React Server Components."
    ),
    props: [
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description: "Radix-style: apply the styles to the only child, e.g. a Next.js <Link>, instead of rendering a <button>.",
      },
      {
        name: "render",
        type: "ReactElement",
        description:
          "Base UI-style: render this element instead, e.g. render={<a href=\"/start\" />}. In Base UI projects the shadcn CLI rewrites asChild to render, so both work.",
      },
      classNameProp,
      { name: "...props", type: "ComponentProps<'button'>", description: "Any native button attribute." },
    ],
    tags: ["cta", "hover", "css-only"],
  },
  {
    name: "copy-button",
    kind: "component",
    title: "Copy Button",
    description: "Copies text to the clipboard; the copy icon folds away and a check mark draws itself in.",
    category: "buttons",
    file: ui("copy-button"),
    example: example("copy-button"),
    dependencies: ["motion"],
    whenToUse:
      "Next to install commands, API keys, coupon codes and share links. Icon-only by default; pass `label` for a text button.",
    props: [
      { name: "value", type: "string | (() => string)", description: "Text to copy, or a function returning it at click time." },
      { name: "label", type: "ReactNode", description: "Visible label. Without it the button is icon-only with an aria-label." },
      { name: "copiedLabel", type: "ReactNode", default: '"Copied"', description: "Label while in the copied state." },
      { name: "timeout", type: "number", default: "1600", description: "Milliseconds the copied state lasts." },
      { name: "onCopied", type: "(text: string) => void", description: "Called after the text reached the clipboard." },
      classNameProp,
    ],
    tags: ["clipboard", "icon", "micro-interaction"],
    previewHeight: 220,
  },
  {
    name: "async-button",
    kind: "component",
    title: "Async Button",
    description:
      "A button for actions that take a moment: a spinner while the work runs, then a drawn check or a shake, with its width gliding between labels.",
    category: "buttons",
    file: ui("async-button"),
    example: example("async-button"),
    dependencies: ["motion"],
    whenToUse:
      "Saving, publishing, sending and joining: any click that waits on the network. Return a promise from onClick and it handles itself, or pass status from a form's onSubmit. Clicks during the pending state are ignored, so a form cannot be sent twice. For instant actions use a plain button.",
    props: [
      { name: "onClick", type: "(event) => unknown", description: "Return a promise to get pending, success and error states automatically." },
      { name: "status", type: '"idle" | "pending" | "success" | "error"', description: "Controlled state, e.g. from a form submit handler." },
      { name: "pendingLabel", type: "ReactNode", default: '"Working…"', description: "Label next to the spinner." },
      { name: "successLabel", type: "ReactNode", default: '"Done"', description: "Label next to the check mark." },
      { name: "errorLabel", type: "ReactNode", default: '"Try again"', description: "Label after a failure." },
      { name: "resetAfter", type: "number | null", default: "2000", description: "Milliseconds before returning to idle when uncontrolled. null keeps the result." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'button'>", description: "Any native button attribute, such as type=\"submit\"." },
    ],
    tags: ["loading", "form", "feedback"],
    previewHeight: 220,
  },
  {
    name: "hold-button",
    kind: "component",
    title: "Hold to Confirm Button",
    description:
      "A button that has to be held: the colour fills left to right and the label inverts as it passes; let go early and it springs back.",
    category: "buttons",
    file: ui("hold-button"),
    example: example("hold-button"),
    dependencies: ["motion"],
    whenToUse:
      "Actions that are hard to undo, such as deleting a project or publishing to every customer, where a confirmation dialog would be heavier. For ordinary actions use a normal button.\n\nSay it in the label (\"Hold to delete\").\n\nSpace and Enter work the same way as a pointer, and touch long-presses do not open the context menu. A press from a screen reader or voice control, which cannot hold, asks for another.",
    props: [
      { name: "onConfirm", type: "() => void", description: "Called once the hold completes." },
      { name: "duration", type: "number", default: "1200", description: "Milliseconds the button must be held." },
      { name: "confirmedLabel", type: "ReactNode", default: '"Done"', description: "Label once confirmed." },
      { name: "againLabel", type: "ReactNode", default: '"Press again to confirm"', description: "Label once a screen reader or voice control, which cannot hold, has pressed it. Their next press confirms." },
      { name: "resetAfter", type: "number | null", default: "1600", description: "Milliseconds before it resets. null keeps it confirmed." },
      { name: "variant", type: '"default" | "destructive"', default: '"default"', description: "Primary fill, or the destructive colour." },
      { name: "size", type: '"sm" | "md"', default: '"md"', description: "sm is 32px tall, to stand in a row of other small buttons, and 44px on a touch screen." },
      classNameProp,
    ],
    tags: ["confirm", "destructive", "press-and-hold"],
    previewHeight: 220,
  },

  // ─── Text ─────────────────────────────────────────────────────────────────
  {
    name: "text-reveal",
    kind: "motion",
    title: "Text Reveal",
    description: "Reveals a line of text word by word, or letter by letter, with a soft rise and de-blur.",
    category: "text",
    file: ui("text-reveal"),
    example: example("text-reveal"),
    dependencies: ["motion"],
    whenToUse:
      "The main headline of a page or section, once. Screen readers get the whole sentence. Avoid it for body copy and for text people need to read immediately.",
    props: [
      { name: "children", type: "string", description: "Plain text to reveal." },
      { name: "as", type: '"h1" | "h2" | "h3" | "h4" | "p" | "span" | "div"', default: '"p"', description: "Element to render." },
      { name: "by", type: '"word" | "character"', default: '"word"', description: "Reveal unit." },
      { name: "delay", type: "number", default: "0", description: "Seconds before the first segment starts." },
      { name: "stagger", type: "number", description: "Seconds between segments. Defaults to 0.06 (words) or 0.018 (characters)." },
      { name: "trigger", type: '"inView" | "mount"', default: '"inView"', description: "Start when scrolled into view, or immediately." },
      { name: "once", type: "boolean", default: "true", description: "Only play the first time." },
      classNameProp,
    ],
    tags: ["headline", "entrance", "stagger"],
  },
  {
    name: "number-ticker",
    kind: "motion",
    title: "Number Ticker",
    description: "An odometer-style number whose digits roll to each new value.",
    category: "text",
    file: ui("number-ticker"),
    example: example("number-ticker"),
    dependencies: ["motion"],
    whenToUse:
      "Prices that change with a billing toggle, live counters, stats that count up when they scroll into view. Formats with Intl.NumberFormat, so currencies, percentages and separators just work.",
    props: [
      { name: "value", type: "number", description: "The number to show. Change it and the digits roll." },
      { name: "from", type: "number", description: "Optional starting value; rolls to `value` once in view." },
      { name: "delay", type: "number", default: "0", description: "Seconds to wait before rolling from `from`." },
      { name: "format", type: "Intl.NumberFormatOptions", description: 'e.g. { style: "currency", currency: "USD" }.' },
      {
        name: "locales",
        type: "Intl.LocalesArgument",
        default: '"en-US"',
        description:
          `Locale used for formatting. ${localeNote} Digits other than 0 to 9, such as Arabic ones, slide into place instead of rolling.`,
      },
      classNameProp,
    ],
    tags: ["counter", "odometer", "pricing", "stats"],
  },
  {
    name: "text-shimmer",
    kind: "motion",
    title: "Text Shimmer",
    description: "Muted text with a band of light passing through it, for in-progress labels.",
    category: "text",
    file: ui("text-shimmer"),
    example: example("text-shimmer"),
    dependencies: ["motion"],
    whenToUse:
      'Loading and thinking states in AI interfaces: "Thinking…", "Searching the docs…". It signals work in progress without a spinner. Not for static headings.',
    props: [
      { name: "children", type: "ReactNode", description: "The label." },
      { name: "as", type: '"span" | "p" | "div"', default: '"span"', description: "Element to render." },
      { name: "duration", type: "number", default: "2.2", description: "Seconds per sweep." },
      classNameProp,
    ],
    tags: ["ai", "loading", "status"],
    previewHeight: 220,
  },
  {
    name: "scramble-text",
    kind: "motion",
    title: "Scramble Text",
    description:
      "Text that resolves out of random characters, left to right, like a display decoding a message.",
    category: "text",
    file: ui("scramble-text"),
    example: example("scramble-text"),
    dependencies: ["motion"],
    whenToUse:
      "Short, punchy strings: a status code, a confirmation, a label that reacts on hover. Looks best in a monospaced font or with tabular figures; in a proportional font the line width shifts while it scrambles. Not for sentences people need to read right away. Screen readers get the real text immediately.",
    props: [
      { name: "children", type: "string", description: "The text to settle on." },
      { name: "trigger", type: '"mount" | "inView" | "hover"', default: '"inView"', description: "When to scramble. hover replays every time the pointer enters." },
      { name: "delay", type: "number", default: "0", description: "Seconds of pure scrambling before letters settle." },
      { name: "speed", type: "number", default: "45", description: "Milliseconds between one letter settling and the next." },
      { name: "glyphs", type: "string", description: "Characters to scramble through. Digits only suits numbers." },
      { name: "as", type: '"span" | "p" | "div" | "h1" | "h2" | "h3"', default: '"span"', description: "Element to render." },
      classNameProp,
    ],
    tags: ["decode", "glitch", "hover"],
    previewHeight: 240,
  },
  {
    name: "typewriter-text",
    kind: "motion",
    title: "Typewriter Text",
    description: "Types phrases one after another, deletes them and moves on, with a blinking caret.",
    category: "text",
    file: ui("typewriter-text"),
    example: example("typewriter-text"),
    dependencies: ["motion"],
    whenToUse:
      "Example prompts in an empty input, or a short rotating ending in a headline. Pass reserveWidth inside a sentence so the words around it stay put, and label=\"\" when it is decoration. The first phrase is in the server HTML, typing pauses off screen, and reduced motion shows the first phrase still. Not for anything people must read in full.",
    props: [
      { name: "phrases", type: "string[]", description: "Typed one after another, held, then deleted." },
      { name: "typeSpeed", type: "number", default: "55", description: "Average milliseconds per typed character." },
      { name: "deleteSpeed", type: "number", default: "28", description: "Milliseconds per deleted character." },
      { name: "pause", type: "number", default: "1800", description: "Milliseconds a finished phrase stays." },
      { name: "loop", type: "boolean", default: "true", description: "Start again after the last phrase." },
      { name: "cursor", type: "boolean", default: "true", description: "Show a blinking caret." },
      { name: "reserveWidth", type: "boolean", default: "false", description: "Keep the width of the longest phrase." },
      { name: "label", type: "string", description: "What screen readers hear. Defaults to every phrase; \"\" hides it." },
      classNameProp,
    ],
    tags: ["typing", "prompt", "headline"],
    previewHeight: 260,
  },
  {
    name: "rotating-text",
    kind: "motion",
    title: "Rotating Text",
    description: "One word in a sentence that cycles through a list, each new word rolling in from below as the width eases to fit.",
    category: "text",
    file: ui("rotating-text"),
    example: example("rotating-text"),
    dependencies: ["motion"],
    whenToUse:
      "A headline with one changing word: \"Plan launches / releases / events\". Words roll rather than type; pick Typewriter Text for a typed, prompt-like feel.\n\nKeep the words short; not for anything people must read in full.\n\nThe first word is in the server HTML, it pauses off screen and in a hidden tab, and screen readers hear the whole list once instead of a word that keeps changing.\n\nReduced motion cross-fades.",
    props: [
      { name: "words", type: "string[]", description: "Words or short phrases to cycle through." },
      { name: "interval", type: "number", default: "2200", description: "Milliseconds each word stays." },
      { name: "duration", type: "number", default: "0.5", description: "Seconds the roll and the width change take." },
      { name: "loop", type: "boolean", default: "true", description: "Start again after the last word. false stops on it." },
      { name: "label", type: "string", description: "What screen readers hear. Defaults to the words as a list (\"a, b or c\"); \"\" hides it." },
      { name: "...props", type: "ComponentProps<'span'>", description: "Any native span attribute, applied to the root." },
      classNameProp,
    ],
    tags: ["headline", "rotate", "words", "hero"],
    previewHeight: 240,
  },
  {
    name: "split-text",
    kind: "motion",
    title: "Split Text",
    description: "A heading split into words or characters that enter one after another, with rise, fade, blur or mask presets.",
    category: "text",
    file: ui("split-text"),
    example: example("split-text"),
    dependencies: ["motion"],
    whenToUse:
      "Section headings that should arrive with a particular entrance: mask for an editorial slide up from behind the line, fade for something quieter, blur or rise for softer ones. Text Reveal is the one-look version (rise and de-blur together); pick Split Text when you want to choose. Plain strings only; not for body copy.\n\nPlays once when it scrolls into view, keeps a screen-reader copy, and never breaks a word across lines.",
    props: [
      { name: "children", type: "string", description: "Plain text to split." },
      { name: "as", type: '"h1" | "h2" | "h3" | "h4" | "p" | "span" | "div"', default: '"h2"', description: "Element to render." },
      { name: "by", type: '"word" | "character"', default: '"word"', description: "Split unit. Characters stay grouped per word." },
      { name: "preset", type: '"rise" | "fade" | "blur" | "mask"', default: '"rise"', description: "How each piece enters." },
      { name: "stagger", type: "number", description: "Seconds between pieces. Defaults to 0.05 (words) or 0.02 (characters)." },
      { name: "delay", type: "number", default: "0", description: "Seconds before the first piece." },
      { name: "duration", type: "number", default: "0.6", description: "Seconds each piece takes." },
      { name: "once", type: "boolean", default: "true", description: "Only play the first time it comes into view." },
      classNameProp,
    ],
    tags: ["headline", "entrance", "stagger", "mask"],
  },
  {
    name: "highlight-text",
    kind: "motion",
    title: "Highlight Text",
    description: "An inline marker highlight that sweeps behind a phrase when it comes into view, line after line when it wraps.",
    category: "text",
    file: ui("highlight-text"),
    example: example("highlight-text"),
    dependencies: ["motion"],
    whenToUse:
      "Drawing the eye to one phrase in a heading or paragraph: the promise in a hero, the key sentence in a feature. Use it once or twice a page; for emphasis that should not move, plain <mark> or font weight is enough.\n\nThe colour comes from --primary, see-through, so the text stays readable. Renders a <mark>.\n\nReduced motion shows it at once.",
    props: [
      { name: "children", type: "ReactNode", description: "The phrase to highlight. It may wrap." },
      { name: "variant", type: '"marker" | "underline"', default: '"marker"', description: "Behind the whole line, or a thick stroke along the lower third." },
      { name: "color", type: "string", default: '"color-mix(in oklab, var(--primary) 22%, transparent)"', description: "Any CSS colour." },
      { name: "duration", type: "number", default: "0.8", description: "Seconds the sweep takes, across every line." },
      { name: "delay", type: "number", default: "0", description: "Seconds to wait once in view." },
      { name: "trigger", type: '"inView" | "mount"', default: '"inView"', description: "Sweep when scrolled into view, or at once." },
      { name: "...props", type: "ComponentProps<'mark'>", description: "Any native attribute, applied to the <mark>." },
      classNameProp,
    ],
    tags: ["highlight", "marker", "emphasis"],
    previewHeight: 260,
  },
  {
    name: "underline-link",
    kind: "motion",
    title: "Underline Link",
    description: "A text link whose underline draws in from the left on hover or focus and leaves to the right.",
    category: "text",
    file: ui("underline-link"),
    example: example("underline-link"),
    whenToUse:
      "Links in body copy, footers and simple navigation. Pure CSS, so it works in Server Components, follows wrapped links line by line, and keeps a faint underline at rest so a link in a paragraph still reads as one (rest={false} for nav). Use asChild or render for a Next.js <Link>. Not for buttons or links that look like buttons.",
    props: [
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description: "Radix-style: put the styles on the only child, such as a Next.js <Link>.",
      },
      {
        name: "render",
        type: "ReactElement",
        description:
          "Base UI-style: render this element instead, e.g. render={<Link href=\"/pricing\" />}. In Base UI projects the shadcn CLI rewrites asChild to render, so both work.",
      },
      { name: "rest", type: "boolean", default: "true", description: "Keep a faint underline at rest." },
      { name: "thickness", type: "string", default: '"1px"', description: "Thickness of the line, as any CSS length." },
      { name: "...props", type: "ComponentProps<'a'>", description: "Any native anchor attribute, such as href." },
      classNameProp,
    ],
    tags: ["link", "underline", "hover"],
    previewHeight: 240,
  },
  {
    name: "letter-swap",
    kind: "motion",
    title: "Letter Swap",
    description: "Text for buttons and links whose letters slide up on hover or focus, one after another, as copies rise from below.",
    category: "text",
    file: ui("letter-swap"),
    example: example("letter-swap"),
    whenToUse:
      "Put it inside a link, button or nav item, around its label: hover or keyboard focus on that parent plays it (add data-letter-swap-trigger to any other parent). Not for headings or body text.\n\nPure CSS and Server Component friendly. The copies are drawn with CSS, so screen readers and copy and paste get the label once, but find in page and browser translation do not see the visible letters.\n\nShort labels only; on touch it simply does nothing.",
    props: [
      { name: "children", type: "string", description: "The label." },
      { name: "stagger", type: "number", default: "18", description: "Milliseconds between letters." },
      { name: "duration", type: "number", default: "420", description: "Milliseconds each letter takes." },
      { name: "...props", type: "ComponentProps<'span'>", description: "Any native span attribute, applied to the root." },
      classNameProp,
    ],
    tags: ["hover", "button", "navigation", "link"],
    previewHeight: 220,
  },
  {
    name: "odometer",
    kind: "motion",
    title: "Odometer",
    description: "A number whose digits turn like the wheels of a mechanical counter, rolling forward through every digit in between and carrying past 9.",
    category: "text",
    file: ui("odometer"),
    example: example("odometer"),
    dependencies: ["motion"],
    whenToUse:
      "Counts that go up a step at a time and should feel mechanical: tasks closed, sign-ups, a meter with leading zeros (format={{ minimumIntegerDigits: 6 }}, variant=\"cells\"). Number Ticker is the better pick for prices and stats that count up into view or jump between unrelated values: each of its digits rolls straight to its new digit.\n\nEach wheel keeps turning the same way, so 1,289 to 1,302 rolls the ones wheel forward through 0 instead of back down.\n\nFormats with Intl.NumberFormat; screen readers get the formatted number.",
    props: [
      { name: "value", type: "number", description: "The number to show. Change it and the wheels turn." },
      { name: "format", type: "Intl.NumberFormatOptions", description: "e.g. { minimumIntegerDigits: 6 } or { style: \"percent\" }. Digits are always 0 to 9." },
      {
        name: "locales",
        type: "Intl.LocalesArgument",
        default: '"en-US"',
        description: "Locale for separators, symbols and grouping. Server and browser should format it the same way, as they do for common locales.",
      },
      { name: "variant", type: '"plain" | "cells"', default: '"plain"', description: "Digits in the text, or each in its own window like a meter." },
      { name: "duration", type: "number", default: "0.9", description: "Seconds a change takes. All wheels land together." },
      { name: "...props", type: "ComponentProps<'span'>", description: "Any native span attribute, applied to the root." },
      classNameProp,
    ],
    tags: ["counter", "odometer", "meter", "stats"],
    previewHeight: 280,
  },

  // ─── Backgrounds ──────────────────────────────────────────────────────────
  {
    name: "aurora-background",
    kind: "motion",
    title: "Aurora Background",
    description: "Soft, slowly drifting light behind a section, derived from your theme colour.",
    category: "backgrounds",
    file: ui("aurora-background"),
    example: example("aurora-background"),
    ...decorative(
      "Behind a hero or a closing call to action, inside a `relative` parent. CSS-only and paused for reduced motion."
    ),
    props: [
      { name: "colors", type: "[string, string?, string?]", description: "Up to three CSS colours. Defaults derive from --primary." },
      { name: "intensity", type: "number", default: "0.55", description: "Overall strength, 0 to 1." },
      { name: "speed", type: "number", default: "18", description: "Seconds per drift cycle. Larger is calmer." },
      classNameProp,
    ],
    tags: ["gradient", "decorative", "css-only"],
  },
  {
    name: "grid-background",
    kind: "motion",
    title: "Grid Background",
    description: "A quiet grid or dot pattern that fades out toward the edges.",
    category: "backgrounds",
    file: ui("grid-background"),
    example: example("grid-background"),
    ...decorative(
      "Gives a hero or a feature section structure without adding content. Pair with a strong headline; keep it faint."
    ),
    props: [
      { name: "variant", type: '"lines" | "dots"', default: '"lines"', description: "Pattern style." },
      { name: "size", type: "number", default: "40", description: "Cell size in px." },
      { name: "fade", type: '"center" | "top" | "bottom" | "none"', default: '"top"', description: "Where the pattern stays visible." },
      { name: "color", type: "string", description: "Pattern colour. Defaults to the theme border colour." },
      classNameProp,
    ],
    tags: ["pattern", "decorative", "css-only"],
  },
  {
    name: "noise-background",
    kind: "motion",
    title: "Noise Background",
    description: "Soft glows from the theme colour with fine film grain on top, still or flickering.",
    category: "backgrounds",
    file: ui("noise-background"),
    example: example("noise-background"),
    ...decorative(
      "Gives a flat hero, card or call to action a printed, tactile surface without an image. For moving colour instead of texture, use Aurora Background.\n\nKeep the grain low behind text. Turn off glow to put grain on a background you already have, and turn on animated only for one hero-sized surface; the flicker stops for visitors who prefer reduced motion.\n\nCSS-only, so it works in Server Components."
    ),
    props: [
      { name: "grain", type: "number", default: "0.35", description: "Strength of the grain, from 0 to 1." },
      { name: "glow", type: "boolean", default: "true", description: "Soft glows from the theme colour under the grain." },
      { name: "animated", type: "boolean", default: "false", description: "Let the grain flicker like film. Still with reduced motion." },
      classNameProp,
    ],
    tags: ["grain", "texture", "decorative", "css-only"],
  },
  {
    name: "beams-background",
    kind: "motion",
    title: "Beams Background",
    description: "Soft beams of the theme colour behind the content, tilted, fading at both ends and drifting slowly.",
    category: "backgrounds",
    file: ui("beams-background"),
    example: example("beams-background"),
    ...decorative(
      "Lights a hero or a launch announcement with a sense of occasion. For a softer wash of colour use Aurora Background; for structure without colour use Grid Background.\n\nPut it behind a short headline; the beams fade at the top and bottom, so the section edges stay clean.\n\nThe drift stops for visitors who prefer reduced motion, and animated={false} keeps them still for everyone.\n\nCSS-only, so it works in Server Components."
    ),
    props: [
      { name: "count", type: "number", default: "7", description: "How many beams." },
      { name: "angle", type: "number", default: "14", description: "Tilt of the beams, in degrees." },
      { name: "animated", type: "boolean", default: "true", description: "Let the beams drift slowly. Still with reduced motion." },
      classNameProp,
    ],
    tags: ["light", "beams", "hero", "decorative", "css-only"],
  },
  {
    name: "mesh-gradient",
    kind: "motion",
    title: "Mesh Gradient",
    description: "A slow, flowing gradient of soft colour glows behind your content, drawn with WebGL in your theme colours.",
    category: "backgrounds",
    file: ui("mesh-gradient"),
    example: example("mesh-gradient"),
    uses: ["shader-background"],
    ...decorative(
      "A rich, moving backdrop for one hero or call-to-action panel. For a backdrop that text can sit on anywhere, use Contour Background; for one strong colour under text-primary-foreground, use Silk Background; for a CSS-only wash that also works in Server Components, use Aurora Background.\n\nWrap the content in it and keep text on a calm area or on a soft scrim of the background colour. Pass two to five colours to leave the theme palette.\n\nThe server renders the same colours as a CSS gradient, and that gradient stays where WebGL is missing.\n\nThe flow pauses off screen and holds still for visitors who prefer reduced motion."
    ),
    props: [
      {
        name: "colors",
        type: "string[]",
        description: "Two to five CSS colours. The first fills the box and the rest glow over it. Defaults derive from --accent and --primary.",
      },
      { name: "speed", type: "number", default: "1", description: "How fast the colours flow. 0 holds them still." },
      { name: "grain", type: "boolean", default: "true", description: "A subtle film grain over the colours." },
      classNameProp,
      { name: "children", type: "ReactNode", description: "Content shown above the gradient." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, applied to the root." },
    ],
    tags: ["gradient", "webgl", "shader", "hero", "decorative"],
  },
  {
    name: "dither-background",
    kind: "motion",
    title: "Dither Background",
    description: "A slowly shifting field of crisp, ordered-dither dots behind your content, drawn with WebGL in a tint of your theme colour.",
    category: "backgrounds",
    file: ui("dither-background"),
    example: example("dither-background"),
    uses: ["shader-background"],
    ...decorative(
      "A retro, print-like texture behind one hero or section break, the crisp counterpart to Mesh Gradient. For soft, flowing colour use Mesh Gradient; for fine lines in place of dots, use Contour Background; for dots that move only when the visitor does, use Ripple Grid; for a static dot grid that works in Server Components, use Grid Background.\n\nWrap the content in it. The dots are a light tint of --primary over --background, so foreground text stays readable on top.\n\nEach cell is pixelSize CSS pixels, snapped to whole device pixels, so it stays a sharp square at any pixel ratio or zoom.\n\nThe server renders an even pattern of the same dots in CSS, and that pattern stays where WebGL is missing.\n\nThe field pauses off screen and holds still for visitors who prefer reduced motion."
    ),
    props: [
      { name: "pixelSize", type: "number", default: "3", description: "CSS pixels per dither cell. Cells snap to whole device pixels, so they stay square and sharp." },
      { name: "speed", type: "number", default: "1", description: "How fast the field moves. 0 holds it still." },
      { name: "pattern", type: '"waves" | "noise"', default: '"waves"', description: "Slow interfering waves, or drifting value noise." },
      classNameProp,
      { name: "children", type: "ReactNode", description: "Content shown above the field." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, applied to the root." },
    ],
    tags: ["dither", "pixel", "retro", "webgl", "shader", "hero", "decorative"],
  },
  {
    name: "shader-background",
    kind: "motion",
    title: "Shader Background",
    description: "A WebGL background drawn by one GLSL function you write, in your theme's colours, with your content on top.",
    category: "backgrounds",
    file: ui("shader-background"),
    example: example("shader-background"),
    ...decorative(
      "For a picture no ready-made background draws, when you can write a little GLSL. If you would rather not write GLSL, use Mesh Gradient for soft colour, Dither Background for crisp dots, Contour Background for map lines, Silk Background for folds of cloth or Ripple Grid for dots that answer the pointer. For CSS only, use Aurora Background.\n\nYou write vec3 paint(vec2 p), the colour at a point, and the component does the rest.\n\nIt reads theme colours, draws as finely as the screen does, up to two dots a CSS pixel, pauses off screen and in hidden tabs, draws one still frame for visitors who prefer reduced motion and recovers a lost WebGL context.\n\nWrap the content in it, and keep text on a calm area.\n\nPass fallback CSS that looks like the first frame: the server renders it, the canvas fades in over it, and it stays where WebGL is missing. A shader that does not compile leaves the fallback and logs the reason in development."
    ),
    props: [
      {
        name: "paint",
        type: "string",
        description:
          "WebGL 1 GLSL that defines vec3 paint(vec2 p): the colour at p, in CSS pixels from the top left. It can read u_size (the box in CSS pixels), u_time (seconds, times speed), u_colors[COLORS] (your colours) and u_pixel (CSS pixels per drawn pixel, for sharp edges), and call hash(vec2) (random, 0 to 1) and noise(vec2) (smooth hills about one unit wide, -1 to 1).",
      },
      { name: "colors", type: "string[]", description: "CSS colours for u_colors, such as var(--primary). They follow the theme. Transparency is dropped, so mix a see-through colour into the background first." },
      {
        name: "values",
        type: "Record<string, number | number[]> | ((time: number) => Record<string, number | number[]>)",
        description:
          "Numbers for uniforms that paint declares itself, by name: one for a float, an array for a vector. Pass a function to work them out from u_time before each frame.",
      },
      { name: "speed", type: "number", default: "1", description: "Seconds of u_time per second. 0 holds it still." },
      { name: "pixelSize", type: "number", description: "Draws in squares of this many CSS pixels, snapped to whole device pixels. Leave it out for full detail." },
      { name: "fallback", type: "CSSProperties", description: "The first paint in CSS, which stays where WebGL is missing." },
      classNameProp,
      { name: "children", type: "ReactNode", description: "Content shown above the picture." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, applied to the root." },
    ],
    tags: ["webgl", "shader", "glsl", "hero", "decorative"],
  },
  {
    name: "contour-background",
    kind: "motion",
    title: "Contour Background",
    description: "Contour lines of a slowly drifting land behind your content, as on a survey map, drawn with WebGL in a tint of your theme colour.",
    category: "backgrounds",
    file: ui("contour-background"),
    example: example("contour-background"),
    uses: ["shader-background"],
    ...decorative(
      "A calm, precise backdrop for one hero or section, at home with maps, travel, planning and data. For straight lines that stay still and work in Server Components, use Grid Background; for soft, flowing colour, use Mesh Gradient.\n\nWrap the content in it and set the text in text-foreground, which reads at 4.5:1 or better on every line; muted text does not.\n\nThe server renders the lines as rings in CSS, the hills rise out of them once, and the rings stay where WebGL is missing.\n\nThe land pauses off screen and holds still for visitors who prefer reduced motion."
    ),
    props: [
      { name: "spacing", type: "number", default: "26", description: "CSS pixels between lines, about: steep ground draws them closer, flat ground further apart." },
      { name: "speed", type: "number", default: "1", description: "How fast the land drifts. 0 holds it still." },
      { name: "lineWidth", type: "number", default: "1", description: "CSS pixels across a line. Every fifth line is a third wider." },
      classNameProp,
      { name: "children", type: "ReactNode", description: "Content shown above the lines." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, applied to the root." },
    ],
    tags: ["topographic", "map", "lines", "webgl", "shader", "hero", "decorative"],
  },
  {
    name: "silk-background",
    kind: "motion",
    title: "Silk Background",
    description: "Folds of silk in your theme colour behind your content, moving in a slow draught and lit from one side, drawn with WebGL.",
    category: "backgrounds",
    file: ui("silk-background"),
    example: example("silk-background"),
    uses: ["shader-background"],
    ...decorative(
      "The one panel a page is remembered by: a closing call to action, a hero or the top plan. For soft colour under text in text-foreground, use Mesh Gradient.\n\nWrap the content in it and set the text in text-primary-foreground. The cloth takes its hue from --primary and is deep under light text and pale under dark, so that text reads on all of it, at 4.5:1 or better in FreeUI's theme and in each of shadcn/ui's. With colors of your own, check that the text reads on each of them.\n\nThe server renders the same folds as a CSS gradient, the draught bends them, and the gradient stays where WebGL is missing.\n\nThe cloth pauses off screen and holds still for visitors who prefer reduced motion."
    ),
    props: [
      {
        name: "colors",
        type: "[cloth: string, sheen: string, shadow?: string]",
        description: "CSS colours for the cloth, its sheen and its shadow. A shadow left out is a darker cloth. Defaults take the hue of --primary, at lightnesses that text-primary-foreground reads on.",
      },
      { name: "speed", type: "number", default: "1", description: "How fast the cloth moves. 0 holds it still." },
      { name: "scale", type: "number", default: "1", description: "The size of the folds. 2 is twice as large." },
      classNameProp,
      { name: "children", type: "ReactNode", description: "Content shown above the cloth." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, applied to the root." },
    ],
    tags: ["satin", "cloth", "folds", "webgl", "shader", "hero", "cta", "decorative"],
  },
  {
    name: "ripple-grid",
    kind: "motion",
    title: "Ripple Grid",
    description: "A still dot grid that answers the pointer with a faint wake and a press with a ring, drawn with WebGL in your theme colour.",
    category: "backgrounds",
    file: ui("ripple-grid"),
    example: example("ripple-grid"),
    uses: ["shader-background"],
    ...decorative(
      "For a hero or an empty canvas that should respond to the visitor without moving by itself. For dots that never move and work in Server Components, use Grid Background; for a field that moves by itself, use Dither Background.\n\nAt rest it is a quiet grid and nothing runs. Wrap the content in it: links and fields work as usual, and on a touch screen a press sends out a ring and the page still scrolls.\n\nThe rings are decoration, so let nothing depend on them: keyboard users, visitors who prefer reduced motion and browsers without WebGL see the still grid.\n\nSet the text in text-foreground, which reads at 4.5:1 or better while a ring passes."
    ),
    props: [
      { name: "gap", type: "number", default: "20", description: "CSS pixels from one dot to the next." },
      { name: "dotSize", type: "number", default: "2", description: "CSS pixels across a dot at rest. A ring grows dots to as much as three times this." },
      { name: "strength", type: "number", default: "1", description: "How high the rings lift the dots, from 0 (a still grid) to 1." },
      classNameProp,
      { name: "children", type: "ReactNode", description: "Content shown above the grid." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, applied to the root." },
    ],
    tags: ["dots", "interactive", "pointer", "webgl", "shader", "hero", "decorative"],
  },

  // ─── Cards ────────────────────────────────────────────────────────────────
  {
    name: "spotlight-card",
    kind: "component",
    title: "Spotlight Card",
    description: "A card whose border and surface light up around the cursor.",
    category: "cards",
    file: ui("spotlight-card"),
    example: example("spotlight-card"),
    ...decorative(
      "Feature grids and bento layouts where cards are interactive or link somewhere. The light follows the pointer through CSS variables, so it never re-renders React."
    ),
    props: [
      { name: "radius", type: "number", default: "360", description: "Radius of the light in px." },
      { name: "color", type: "string", default: '"var(--primary)"', description: "Any CSS colour." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute." },
    ],
    tags: ["hover", "bento", "feature"],
    previewHeight: 360,
  },
  {
    name: "tilt-card",
    kind: "component",
    title: "Tilt Card",
    description: "A card that leans toward the cursor in 3D, with a highlight that follows it, and settles back when the cursor leaves.",
    category: "cards",
    file: ui("tilt-card"),
    example: example("tilt-card"),
    dependencies: ["motion"],
    ...decorative(
      "One or two showcase objects: a pricing pass, a product card, an app icon, a book cover. Too many tilting cards on one page feels restless; for a grid of features prefer Spotlight Card.\n\nMouse only: touch screens and reduced motion get a still card."
    ),
    props: [
      { name: "maxTilt", type: "number", default: "8", description: "Most the card leans at its edges, in degrees." },
      { name: "glare", type: "boolean", default: "true", description: "A soft highlight that follows the cursor." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute." },
    ],
    tags: ["3d", "hover", "card"],
    previewHeight: 360,
  },
  {
    name: "image-compare",
    kind: "component",
    title: "Image Compare",
    description:
      "Two versions of the same picture, one over the other, with a divider you drag, click or move with the keyboard to compare them.",
    category: "cards",
    file: ui("image-compare"),
    example: example("image-compare"),
    dependencies: ["motion"],
    whenToUse:
      "Showing what changed between two versions of the same picture: the before and after of a redesign, a photo edit or a retouch, a page in the light theme against the dark one. Unlike Tilt Card and Spotlight Card, it does not react to hover: those dress up cards for a showcase or a feature grid, while this is a viewer people use to inspect a change.\n\nBoth sides should share size and framing so the divider lines them up.\n\nPressing anywhere springs the divider there and dragging follows the pointer; on phones a sideways drag compares and a vertical swipe still scrolls the page.\n\nThe handle is a slider with full keyboard support, and screen readers hear how much of each side shows.\n\nGive it a size with className, such as aspect-video.",
    props: [
      { name: "before", type: "ReactNode", description: "Shown left of the divider. Usually an <img> with object-cover, but any content works." },
      { name: "after", type: "ReactNode", description: "Shown right of the divider, on top of before. Give it the same size and framing." },
      { name: "beforeLabel", type: "ReactNode", default: '"Before"', description: "Caption in the top left corner. null hides it." },
      { name: "afterLabel", type: "ReactNode", default: '"After"', description: "Caption in the top right corner. null hides it." },
      { name: "defaultPosition", type: "number", default: "50", description: "Where the divider starts when uncontrolled, from 0 (left edge) to 100 (right edge)." },
      { name: "position", type: "number", description: "Controlled position, from 0 to 100." },
      { name: "onPositionChange", type: "(position: number) => void", description: "Called as the divider moves, with fractions while dragging." },
      { name: "aria-label", type: "string", default: '"Before and after"', description: "Accessible name of the slider handle." },
      { ...classNameProp, description: "Extra classes for the frame, merged last so they win. Give it a size here, such as aspect-video w-full." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, on the frame." },
    ],
    tags: ["before-after", "slider", "compare", "image"],
  },
  {
    name: "sun-slider",
    kind: "component",
    title: "Sun Slider",
    description: "A scene with the sun over it: drag the sun along its arc and the light warms, night falls and the moon comes up.",
    category: "inputs",
    file: ui("sun-slider"),
    example: example("sun-slider"),
    dependencies: ["motion"],
    whenToUse:
      "Showing one place across a day, for a hotel, a home for sale, a terrace, a lamp, or picking an hour where the light matters. To compare two versions side by side use Image Compare, and for an exact time in a form use a time field.\n\nGive it the same scene twice, by day and at night, with the same framing; the photo sets at freeui.dev/scenes come in such pairs. Set horizon to where the sky meets the ground in the picture.\n\nPressing anywhere moves the sun there, a sideways drag moves it on a phone while a vertical swipe still scrolls the page, and the sun is a slider with full keyboard support.\n\nonValueChange gives the hour with fractions, so the page can follow it.",
    props: [
      { name: "day", type: "ReactNode", description: "The scene by day. Usually a photo with object-cover, but any content works." },
      { name: "night", type: "ReactNode", description: "The same scene at night, with the same framing. It fades in as the sun goes down." },
      { name: "defaultValue", type: "number", default: "14", description: "The hour it starts at when uncontrolled. Half past nine is 9.5." },
      { name: "value", type: "number", description: "Controlled hour." },
      { name: "onValueChange", type: "(hour: number) => void", description: "Called as the sun moves, with fractions of an hour." },
      { name: "min", type: "number", default: "6", description: "The first hour, at the left edge." },
      { name: "max", type: "number", default: "24", description: "The last hour, at the right edge. Past 24 runs into the next day." },
      { name: "sunrise", type: "number", default: "6", description: "The hour at which the sun comes up." },
      { name: "sunset", type: "number", default: "18", description: "The hour at which the sun goes down." },
      { name: "horizon", type: "number", default: "55", description: "Where the horizon is in the scene, in per cent from the top." },
      { name: "formatValue", type: "(hour: number) => string", description: "Turns an hour into the text on the label and for screen readers. Defaults to a 12-hour clock." },
      { name: "aria-label", type: "string", default: '"Time of day"', description: "Accessible name of the slider." },
      { ...classNameProp, description: "Extra classes for the frame, merged last so they win. Give it a size here, such as aspect-video w-full." },
    ],
    tags: ["slider", "time", "day-night", "sun", "photo", "range"],
  },
  {
    name: "file-folder",
    kind: "component",
    title: "File Folder",
    description: "A folder to drop files in: it opens as a file comes near, and the sheet falls inside.",
    category: "inputs",
    file: ui("file-folder"),
    example: example("file-folder"),
    dependencies: ["motion"],
    whenToUse:
      "The one place on a page where people hand over files: an application, a claim, a project's documents. For a small attachment in a form row, use a plain file input.\n\nIt opens as a file is dragged near, and a click, a tap or the keyboard opens the usual file dialog, because it is a file input underneath.\n\nIt only collects: onAdd hands you the files, and you upload them and pass the list back in files.\n\nDropped files are held to accept and maxSize too, and the ones turned away come second, so say why next to the folder. Check files again on the server.\n\nList the names, with a way to remove each, below it, since only the last three show.",
    props: [
      { name: "files", type: "{ id: string; name: string }[]", description: "What is in the folder, oldest first. The last three show as sheets of paper." },
      { name: "onAdd", type: "(files: File[], rejected: File[]) => void", description: "Called with the files that were dropped or chosen, and those that accept or maxSize turned away." },
      { name: "label", type: "string", default: '"Drop files here, or browse"', description: "What people are asked to do. It names the file input too." },
      { name: "hint", type: "ReactNode", description: "A second line, such as the types and the size you take." },
      { name: "accept", type: "string", description: "The types to take, written as for a file input." },
      { name: "maxSize", type: "number", description: "The largest file to take, in bytes." },
      { name: "multiple", type: "boolean", default: "true", description: "Takes more than one file at a time." },
      { name: "disabled", type: "boolean", default: "false", description: "Takes no files." },
      { name: "open", type: "boolean", description: "Holds the folder open, such as while something of your own is dragged over it." },
      classNameProp,
    ],
    tags: ["upload", "file", "dropzone", "drag and drop", "folder", "attachment"],
  },
  {
    name: "signature-pad",
    kind: "component",
    title: "Signature Pad",
    description: "A line to sign on: the ink thins as the hand speeds up, and the signature can be played back.",
    category: "inputs",
    file: ui("signature-pad"),
    example: example("signature-pad"),
    whenToUse:
      "Signing for something on screen: a delivery, a waiver, a quote, a rental.\n\nPen, finger and mouse all draw. People who cannot draw one can type their name instead, so never require the drawn kind.\n\nonValueChange gives the strokes or the typed name; signatureToSvg turns strokes into an SVG file, and name sends the same with a form.\n\nIt records a mark, not who made it: what makes a signature binding depends on the country and on what you store with it, so keep the document, the time and the account beside it, and use a signing service where the law asks for one.",
    props: [
      { name: "aria-label", type: "string", default: '"Signature"', description: "What is being signed, for screen readers." },
      { name: "onValueChange", type: "(signature: { strokes } | { typed: string } | null) => void", description: "Called after every stroke, undo, clear and typed letter. null when the pad is empty." },
      { name: "name", type: "string", description: "Sends the signature with a form: an SVG when it is drawn, the name when it is typed." },
      { name: "placeholder", type: "string", default: '"Sign here"', description: "What stands under the line until it is signed." },
      { name: "ratio", type: "number", default: "2.4", description: "Width over height of the pad." },
      classNameProp,
    ],
    tags: ["signature", "sign", "draw", "ink", "contract", "form"],
  },
  {
    name: "flip-card",
    kind: "component",
    title: "Flip Card",
    description: "A card with two sides that turns over in 3D, on a click or while the mouse rests on it, with a corner button for keyboard and touch.",
    category: "cards",
    file: ui("flip-card"),
    example: example("flip-card"),
    dependencies: ["motion"],
    whenToUse:
      "Two short, related views of one thing where the second is a detail people choose to see: a plan and what it includes, a person and their bio, a date and the progress toward it. If both sides matter equally, show them side by side; for long content, use Animated Accordion.\n\nOnly the side facing up can be read or focused, so links on the back work only once it is showing.\n\nflipOn=\"hover\" suits pointer-heavy grids; the corner button always works for keyboard and touch.\n\nReduced motion swaps the sides without turning.",
    props: [
      { name: "front", type: "ReactNode", description: "The side people see first." },
      { name: "back", type: "ReactNode", description: "The other side." },
      { name: "flipOn", type: '"click" | "hover"', default: '"click"', description: "Turn over on a click anywhere on the card, or while the mouse rests on it." },
      { name: "flipped", type: "boolean", description: "Controlled: true shows the back." },
      { name: "defaultFlipped", type: "boolean", default: "false", description: "Initial side when uncontrolled." },
      { name: "onFlippedChange", type: "(flipped: boolean) => void", description: "Called when the card turns." },
      { name: "label", type: "string", default: '"Turn the card over"', description: "Accessible name of the corner button." },
      classNameProp,
    ],
    tags: ["card", "flip", "3d", "reveal"],
    previewHeight: 360,
  },
  {
    name: "wallet-stack",
    kind: "component",
    title: "Wallet Stack",
    description: "Cards in a wallet, one behind the other: choose one and it slides out to the top while the others drop into the pocket.",
    category: "cards",
    file: ui("wallet-stack"),
    example: example("wallet-stack"),
    dependencies: ["motion"],
    whenToUse:
      "Choosing one of two to six things that are cards in real life: a payment method, a membership, a ticket, a gift card. For more than six, or for options that are not cards, use a list or Animated Combobox; to sort cards one at a time use Swipe Stack.\n\nThe cards are radio buttons underneath, so arrow keys move between them, name sends the choice with a form, and screen readers hear each label.\n\nPut what tells a card apart, such as its name and last digits, in its top sixth: that is what shows while it is in the wallet. Never show a full card number.\n\nThe wallet keeps its height when a card comes out, so the page does not move.",
    props: [
      { name: "cards", type: "{ id: string; label: string; content: ReactNode }[]", description: "The cards, back to front. label names each for screen readers; content is its face." },
      { name: "defaultValue", type: "string | null", default: "null", description: "The id of the card that starts pulled out. null leaves them all in the wallet." },
      { name: "value", type: "string | null", description: "Controlled choice." },
      { name: "onValueChange", type: "(id: string) => void", description: "Called with the id of the card that was chosen." },
      { name: "name", type: "string", description: "Sends the choice with a form under this name." },
      { name: "aria-label", type: "string", default: '"Cards"', description: "The name of the group, for screen readers." },
      { name: "pocket", type: "ReactNode", description: "What is printed on the front of the wallet." },
      { name: "cardClassName", type: "string", description: "Classes for each card's frame, such as a background." },
      classNameProp,
    ],
    tags: ["wallet", "payment", "card", "radio", "select", "checkout"],
  },

  // ─── Motion ───────────────────────────────────────────────────────────────
  {
    name: "reveal",
    kind: "motion",
    title: "Reveal",
    description:
      "Plays a named entrance, such as rise, blur or mask, the first time its content scrolls into view, and RevealGroup staggers a row of them.",
    category: "scroll",
    file: ui("reveal"),
    example: example("reveal"),
    dependencies: ["motion"],
    whenToUse:
      "One deliberate entrance per page, such as a product screenshot, a key stat or a headline. Revealing every section reads as generic; prefer stillness. For a headline that appears word by word, use Text Reveal.\n\nPick the preset by what it carries: rise, the default, for most content; fade or blur where nothing should move; scale for cards and pictures; slide-left or slide-right for a column that enters from its own side; mask for headlines and images. The exported revealPresets lists each preset with what it does.\n\nWrap a row of cards, stats or logos in RevealGroup to stagger them in order. Each child still waits until it is in view, so a group suits a row that scrolls in together, not a long list.\n\nReduced motion shows the content at once.",
    props: [
      { name: "preset", type: '"rise" | "fade" | "blur" | "scale" | "slide-left" | "slide-right" | "mask"', default: '"rise"', description: "How the content enters. Inside a RevealGroup, defaults to the group's preset. slide-right starts 24px past its place, so content as wide as the page widens it until the reveal; give its section overflow-x-clip (slide-left, in a right-to-left page)." },
      { name: "delay", type: "number", default: "0", description: "Seconds before starting. Inside a RevealGroup, defaults to this child's turn." },
      { name: "y", type: "number", default: "16 for rise, else 0", description: "Distance to rise from, in px. Works with every preset, so fade with y={12} rises too." },
      { name: "blur", type: "boolean", default: "true for rise and blur", description: "Start blurred and sharpen. true adds an 8px blur to the other presets, false removes it." },
      { name: "duration", type: "number", default: "0.7", description: "Seconds the reveal takes." },
      { name: "once", type: "boolean", default: "true", description: "Only reveal the first time." },
      { name: "amount", type: "number", default: "0.3", description: "Share of the element that must be visible, 0 to 1." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute." },
      { name: "RevealGroup stagger", type: "number", default: "0.08", description: "Seconds between one child's start and the next. Each direct child takes the next turn." },
      { name: "RevealGroup preset", type: "RevealPreset", description: "Preset for every Reveal inside that does not set its own." },
      { name: "RevealGroup delay", type: "number", default: "0", description: "Seconds before the first child starts." },
      { name: "RevealGroup className", type: "string", description: "Classes for the wrapper, such as a grid. It also takes any native div attribute." },
    ],
    tags: ["entrance", "scroll", "stagger", "presets", "fade", "blur", "slide", "mask"],
    previewHeight: 520,
  },
  {
    name: "magnetic",
    kind: "motion",
    title: "Magnetic",
    description: "Wraps any element so it leans toward the cursor and springs back when the cursor leaves.",
    category: "pointer",
    file: ui("magnetic"),
    example: example("magnetic"),
    dependencies: ["motion"],
    whenToUse:
      "A playful touch on one or two primary buttons or icons. Mouse only; touch and reduced-motion users get a static element.",
    props: [
      { name: "strength", type: "number", default: "0.3", description: "How far the content follows the cursor, as a fraction of its offset." },
      classNameProp,
    ],
    tags: ["hover", "cursor", "spring"],
  },
  {
    name: "cursor-follower",
    kind: "motion",
    title: "Cursor Follower",
    description: "A small dot that trails the mouse on a soft spring and grows into a ring, with an optional label, over elements marked data-cursor.",
    category: "pointer",
    file: ui("cursor-follower"),
    example: example("cursor-follower"),
    dependencies: ["motion"],
    whenToUse:
      "A gallery, a portfolio or a showcase section where a short label such as View or Open under the cursor helps people see what a picture does. Skip it on dense app screens and forms, where a second pointer distracts. To pull one button toward the cursor instead, use Magnetic.\n\nWrap the area, then mark elements with data-cursor=\"View\" for a labelled ring or data-cursor=\"\" for a plain ring; the label is decoration, so the element still needs its own text or aria-label.\n\nscope=\"page\" follows the cursor across the whole window, so wrap the page's content once, not each section. The system cursor stays unless you set hideCursor, which hides it only over this element and only while the dot shows.\n\nMouse only: touch, pen and reduced-motion users see nothing extra.",
    props: [
      { name: "scope", type: '"container" | "page"', default: '"container"', description: "Follow the pointer only inside this element, or anywhere in the window." },
      { name: "hideCursor", type: "boolean", default: "false", description: "Hide the system cursor over this element while the dot shows." },
      { name: "data-cursor", type: "string", description: "Set on any element inside, not on the follower: the ring's label over it, or empty for a ring without one." },
      classNameProp,
    ],
    tags: ["cursor", "hover", "pointer", "spring", "gallery"],
  },
  {
    name: "hover-preview",
    kind: "motion",
    title: "Hover Preview",
    description: "A list of links where pointing at one shows its picture floating beside the cursor, leaning a little with its speed.",
    category: "pointer",
    file: ui("hover-preview"),
    example: example("hover-preview"),
    dependencies: ["motion"],
    whenToUse:
      "An index of articles, case studies, projects or events, where each row has a cover picture but the list should stay compact text. When the pictures carry the content, show a grid of cards instead.\n\nThe picture follows the mouse inside the list's box, so it never spills past it; tabbing to a link shows the picture at the end of its row instead. Reduced motion places the picture without trailing or leaning.\n\nTouch gets the plain list of links with no picture, and screen readers hear only the links, so put anything people need in the title or meta.\n\nEvery picture loads with the list, so keep it to a dozen or so rows.",
    props: [
      { name: "items", type: "{ title: string; href: string; image: string; meta?: string }[]", description: "The links, each with its picture and an optional short second column, such as a category or a date." },
      { name: "previewClassName", type: "string", description: "Classes for the floating picture, such as w-56 to make it larger or aspect-square to change its shape." },
      classNameProp,
    ],
    tags: ["hover", "list", "links", "image", "cursor", "index"],
  },
  {
    name: "swipe-stack",
    kind: "motion",
    title: "Swipe Stack",
    description: "A stack of cards to sort by dragging the top one left or right, with the next card rising to take its place.",
    category: "pointer",
    file: ui("swipe-stack"),
    example: example("swipe-stack"),
    dependencies: ["motion"],
    whenToUse:
      "Sorting a short queue one item at a time with a yes or no, such as triaging ideas, reviewing requests or picking templates during onboarding. Skip it when people need to compare items side by side or change their mind often; a list with buttons is faster there.\n\nDrag or flick the top card, press the left or right arrow key while it has focus, or use the two buttons; onSwipe(id, direction) fires once per card after it has gone, and a polite live region announces each result and how many are left.\n\nRename the two choices with leftLabel and rightLabel, and give each card a label for screen readers.\n\nCards are uncontrolled: change the key to start over.\n\nReduced motion removes the cards at once instead of throwing them.",
    props: [
      { name: "cards", type: "{ id: string; label: string; content: ReactNode }[]", description: "The cards, top first. label names each card for screen readers and the announcement." },
      { name: "onSwipe", type: '(id: string, direction: "left" | "right") => void', description: "Called once per card, after it has left the stack." },
      { name: "leftLabel", type: "string", default: '"Skip"', description: "The word for a swipe to the left, on its button, its badge and in the announcement." },
      { name: "rightLabel", type: "string", default: '"Keep"', description: "The word for a swipe to the right." },
      { name: "empty", type: "ReactNode", default: '"All done."', description: "Shown once every card is gone." },
      { name: "cardClassName", type: "string", description: "Classes for each card's frame, such as a fixed height or a different background." },
      classNameProp,
    ],
    tags: ["drag", "swipe", "cards", "gesture", "triage", "spring"],
  },
  {
    name: "peel-sticker",
    kind: "motion",
    title: "Peel Sticker",
    description: "A sticker over some content, with a corner to drag: it folds back along a real crease to show what is under it, and comes off when pulled far enough.",
    category: "pointer",
    file: ui("peel-sticker"),
    example: example("peel-sticker"),
    dependencies: ["motion"],
    whenToUse:
      "One small surprise that is worth a gesture: an old price over the new one, a discount code, a launch date, a thank-you. Use it once on a page and keep what is under it short. For two sides of equal weight use Flip Card, and for two versions of a picture Image Compare.\n\nDrag the corner, or click it, or press Enter on it, to take the sticker off; let go too early and it lies down again.\n\nWhat is under it cannot be reached by keyboard or screen reader until the sticker is off, so never hide something people need, such as the terms of the offer.\n\nSet the size with className: the content fills it and the sticker covers it. Setting peeled back to false sticks it on again.\n\nReduced motion takes the sticker away without the fold.",
    props: [
      { name: "sticker", type: "ReactNode", description: "The face of the sticker. It covers the content, so give it a background." },
      { name: "children", type: "ReactNode", description: "What is under the sticker. It sets the size, and cannot be reached until the sticker is off." },
      { name: "peelLabel", type: "string", default: '"Peel off the sticker"', description: "What the corner's button says to screen readers." },
      { name: "defaultPeeled", type: "boolean", default: "false", description: "Whether the sticker starts off." },
      { name: "peeled", type: "boolean", description: "Controlled state. Setting it back to false sticks the sticker on again." },
      { name: "onPeeledChange", type: "(peeled: boolean) => void", description: "Called with true once the sticker has come off." },
      { ...classNameProp, description: "Extra classes for the frame, merged last so they win. Set its size and corner radius here." },
    ],
    tags: ["peel", "sticker", "reveal", "drag", "gesture", "fold", "price"],
  },
  {
    name: "tag-pile",
    kind: "motion",
    title: "Tag Pile",
    description: "Tags that stand in rows until they are seen, then fall into a pile people can pick up and throw about.",
    category: "pointer",
    file: ui("tag-pile"),
    example: example("tag-pile"),
    dependencies: ["motion"],
    whenToUse:
      "Six to twenty short words that belong together and carry no order: what a studio does, the topics of a conference, the flavours of a shop. It suits a page with some play in it, once. Tags can end up at any angle, so never put anything there that people must read, press or compare: use a list, or Filter Grid to choose.\n\nThe fall is worked out in the file, with no physics library, and stops when the pile is at rest.\n\nThe tags are a plain list for screen readers, and with reduced motion they stay in tidy rows.\n\nOn a phone a finger on a tag moves it instead of scrolling the page, so leave room beside the pile.",
    props: [
      { name: "items", type: "{ id: string; content: ReactNode; className?: string }[]", description: "The tags. className gives one a look of its own." },
      { name: "itemClassName", type: "string", description: "Classes for every tag." },
      { name: "delay", type: "number", default: "500", description: "How long the tags stand in rows, in ms, before they fall." },
      { ...classNameProp, description: "Classes for the box. Set its height here: h-80 unless you do." },
    ],
    tags: ["physics", "gravity", "tags", "drag", "throw", "playful"],
  },
  {
    name: "draggable",
    kind: "motion",
    title: "Draggable",
    description: "Makes its content draggable inside its parent or another element, gliding on after a throw and stretching a little past the edge.",
    category: "pointer",
    file: ui("draggable"),
    example: example("draggable"),
    dependencies: ["motion"],
    whenToUse:
      "Playful, free placement: a sticker, a note on a board, a small widget people can push out of the way. It does not report or save a position and is not for sorting lists; for reordering, use a sortable list, and for yes or no decisions, Swipe Stack.\n\nbounds keeps it inside its parent by default, inside another element by ref, or nowhere with false. returnToOrigin springs it back when let go, for a toy that always comes home.\n\nIt is focusable: the arrow keys move it by step, Shift by four steps, and Escape puts it back, so give it an aria-label that says what it is.\n\nReduced motion keeps dragging but drops the glide and the stretch.\n\nTouching it does not scroll the page, so keep it small on phones.",
    props: [
      { name: "bounds", type: '"parent" | RefObject<HTMLElement | null> | false', default: '"parent"', description: "What it may not leave: its parent, another element by ref, or false for anywhere." },
      { name: "returnToOrigin", type: "boolean", default: "false", description: "Spring back to the start when let go, and when keyboard focus leaves it." },
      { name: "elastic", type: "number", default: "0.2", description: "How far past the bounds it stretches while held, from 0 (a hard edge) to 1." },
      { name: "step", type: "number", default: "16", description: "How far one arrow key press moves it, in px. Shift moves four times as far." },
      classNameProp,
    ],
    tags: ["drag", "gesture", "keyboard", "spring", "playful"],
  },
  {
    name: "glow-border",
    kind: "motion",
    title: "Glow Border",
    description: "A card whose border lights up in the primary colour where the mouse is near it, fading with distance.",
    category: "pointer",
    file: ui("glow-border"),
    example: example("glow-border"),
    ...decorative(
      "A row or grid of feature, pricing or integration cards on a marketing page, where a quiet response to the mouse makes the cards feel alive. Use one row of these; for a single call-to-action button, use Shine Button.\n\nThe light is only on the border and follows the pointer even just outside the card, so neighbouring cards light their nearest edges together; radius sets how far it reaches.\n\nIt renders a card (bg-card, rounded-xl, a 1px border), so add padding and layout with className, and set borderWidth if you thicken the border.\n\nTouch and keyboard users see a plain border, and reduced motion drops the fade."
    ),
    props: [
      { name: "radius", type: "number", default: "160", description: "How far from the pointer the border lights up, in px." },
      { name: "borderWidth", type: "number", default: "1", description: "The border's width in px. The highlight follows it." },
      classNameProp,
    ],
    tags: ["hover", "border", "card", "cursor", "spotlight"],
  },
  {
    name: "press-ripple",
    kind: "motion",
    title: "Press Ripple",
    description: "Draws a ripple in the text colour from the exact point where a button is pressed, or from its centre for a key press.",
    category: "pointer",
    file: ui("press-ripple"),
    example: example("press-ripple"),
    dependencies: ["motion"],
    whenToUse:
      "Tactile feedback on buttons, list rows or tiles that people press often, especially on touch screens. For a shine that runs across a call-to-action on hover, use Shine Button.\n\nIt brings no look of its own: wrap your own button with asChild (or render in Base UI projects), or style the <button> it renders with className.\n\nThe ripple uses the text colour at low opacity, so it suits filled and plain buttons alike, and it stays while the press is held.\n\nEnter ripples from the centre on links and buttons, Space only on buttons.\n\nReduced motion shows a soft flash instead of a spreading circle.",
    props: [
      { name: "asChild", type: "boolean", default: "false", description: "Put the ripple on the only child instead of rendering a <button>, such as your Button or a Next.js Link." },
      { name: "render", type: "ReactElement", description: "Base UI-style composition: the element to render instead of a <button>, such as render={<a href=\"/plan\" />}." },
      { name: "strength", type: "number", default: "0.2", description: "How strong the ripple starts, as an opacity of the text colour." },
      classNameProp,
    ],
    tags: ["press", "click", "feedback", "button", "touch"],
  },
  {
    name: "parallax",
    kind: "motion",
    title: "Parallax",
    description: "Moves its content at a different pace from the scroll, so pictures and layers seem nearer or farther than the page.",
    category: "scroll",
    file: ui("parallax"),
    example: example("parallax"),
    dependencies: ["motion"],
    whenToUse:
      "Depth on a marketing page: a hero photo that moves slower than the page, or the layers of a scene moving at different speeds. Use it on one or two scenes per page, never on text people read. For content that should arrive once as it scrolls into view, use Reveal.\n\nThe content rests where the layout put it while the box is centred in the scrollport. Over the box's whole pass through the scrollport, the content moves speed times its own size, half of it each way, so the default 0.2 shifts it at most a tenth of its size either way.\n\nPositive speeds lag behind the scroll, so the content seems farther away. Negative speeds run ahead of it, so it seems nearer.\n\nThe box itself never moves and clips nothing. To keep a photo inside a frame, give the Parallax overflow-hidden and let the photo overhang the box by half the speed on each side, such as absolute inset-x-0 -inset-y-[10%] at the default speed.\n\nTo follow a scrolling element instead of the page, pass its ref as container and give that element a position, such as relative. Use axis=\"x\" for an element that scrolls sideways.\n\nReduced motion holds the content still.",
    props: [
      { name: "speed", type: "number", default: "0.2", description: "How far the content moves over its whole pass through the scrollport, as a share of its own size, half of it each way from rest. Negative moves it the other way." },
      { name: "axis", type: '"y" | "x"', default: '"y"', description: "The scroll direction to follow, which is also the way the content moves. x suits a container that scrolls sideways." },
      { name: "container", type: "RefObject<HTMLElement | null>", description: "A scrolling element to follow instead of the page. Give it a position, such as relative." },
      { ...classNameProp, description: "Classes for the box, which stays put. Add overflow-hidden here to clip the moving content to it." },
      { name: "children", type: "ReactNode", description: "The content that moves." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, on the box." },
    ],
    tags: ["scroll", "depth", "layers", "hero", "image"],
  },
  {
    name: "scroll-progress",
    kind: "motion",
    title: "Scroll Progress",
    description: "A thin bar in the primary colour that fills as the reader scrolls the page, a scrolling container or one element such as an article.",
    category: "scroll",
    file: ui("scroll-progress"),
    example: example("scroll-progress"),
    dependencies: ["motion"],
    whenToUse:
      "Long reading pages, such as an article, a changelog or a guide, where people want to know how much is left. Skip it on short pages, where the scrollbar says enough. For progress through a task, such as an upload, use a progress bar driven by that task instead.\n\nWithout a container, the bar is fixed to the top or bottom edge of the viewport and tracks the page.\n\nTo track a scrolling element instead, pass its ref as container and render the bar inside that element, as its first child for the top edge or its last child for the bottom edge. The bar then sticks to that edge while the content scrolls under it.\n\nA spring smooths the fill, and reduced motion follows the scroll directly.\n\nScreen readers get a progressbar named Reading progress with a value from 0 to 100.\n\nUse className to recolour, thicken or move the bar, such as bg-foreground, h-1.5 or top-16 below a sticky header.",
    props: [
      { name: "container", type: "RefObject<HTMLElement | null>", description: "A scrolling element to track instead of the page. Render the bar inside it, first for the top edge or last for the bottom edge." },
      { name: "target", type: "string", description: "The id of an element to measure instead of the whole page, such as an article: the bar is empty when its top reaches the top of the window and full when its bottom reaches the bottom. One no taller than the window fills as it comes into full view instead. The element may arrive later, such as from a Suspense boundary, or be replaced; until one has the id, the bar stays empty." },
      { name: "position", type: '"top" | "bottom"', default: '"top"', description: "The edge the bar runs along." },
      { ...classNameProp, description: "Extra classes, merged last so they win. Use them to recolour, thicken or move the bar, such as bg-foreground, h-1.5 or top-16." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, such as aria-label to rename the progressbar." },
    ],
    tags: ["scroll", "progress", "reading", "article", "spring"],
  },
  {
    name: "scroll-scale",
    kind: "motion",
    title: "Scroll Scale",
    description: "A media panel that grows from an inset, rounded card to its full width with square corners as it scrolls toward the middle of the screen.",
    category: "scroll",
    file: ui("scroll-scale"),
    example: example("scroll-scale"),
    dependencies: ["motion"],
    whenToUse:
      "One showcase moment on a marketing page, such as a product screenshot, a video or a hero photo that should open up as people reach it. Use it once per page. For depth while scrolling use Parallax; to uncover an image once without following the scroll use Clip Reveal.\n\nThe panel starts at from times its full size with radius px corners as its top enters at the bottom of the scrollport, and reaches full size with square corners when its centre meets the centre; change offset to move either point.\n\nThe box keeps its full size in the layout, so nothing around it shifts, and the content scales with the panel, so keep text inside short. Put the media inside with a fixed aspect ratio, such as aspect-video.\n\nTo follow a scrolling element instead of the page, pass its ref as container and give that element a position, such as relative.\n\nA page loaded part-way down glides into place; under reduced motion the panel takes its full size at once as it enters and stays there.",
    props: [
      { name: "from", type: "number", default: "0.86", description: "The panel's size at the start, as a share of its full size." },
      { name: "radius", type: "number", default: "24", description: "Corner radius at the start, in px. The corners square off as the panel reaches full size." },
      { name: "offset", type: "UseScrollOptions['offset']", default: '["start end", "center center"]', description: "When the growth starts and ends, as Motion scroll offsets: by default as the panel's top enters at the bottom, and when its centre meets the centre." },
      { name: "container", type: "RefObject<HTMLElement | null>", description: "A scrolling element to follow instead of the page. Give it a position, such as relative." },
      { ...classNameProp, description: "Classes for the box, which keeps its full size in the layout." },
      { name: "children", type: "ReactNode", description: "The content of the panel, usually a photo or a video with a fixed aspect ratio." },
    ],
    tags: ["scroll", "scale", "image", "video", "showcase", "hero"],
    previewHeight: 460,
  },
  {
    name: "sticky-stack",
    kind: "motion",
    title: "Sticky Stack",
    description: "A list of cards that pin one over the other as the reader scrolls, each covered card shrinking a little and darkening.",
    category: "scroll",
    file: ui("sticky-stack"),
    example: example("sticky-stack"),
    dependencies: ["motion"],
    whenToUse:
      "A short sequence people should take one at a time, such as three to six steps of a process, plans or case studies on a marketing page. Skip it for long lists, or for cards people compare side by side, where a grid works better. For one panel that grows as it scrolls in, use Scroll Scale.\n\nEvery direct child is a card; give each one a background, a border and roughly the same height, since a card shows through where the one above is shorter.\n\nThe first card pins top px below the top of the scrollport and each later one peek px lower, so the edges of the stack stay in view. The stack unpins together when the list ends.\n\nAs the next card comes up it covers the one before, which shrinks by shrink and darkens by dim, both following the scroll. gap sets the space between the cards, and so how much scrolling each one takes.\n\nTo follow a scrolling element instead of the page, pass its ref as container.\n\nUnder reduced motion the cards still pin, and a covered card shrinks and darkens at once, under the card that covers it.",
    props: [
      { name: "top", type: "number", default: "0", description: "Distance from the top of the scrollport where the first card pins, in px. Leave room for a sticky header." },
      { name: "peek", type: "number", default: "12", description: "How much lower each later card pins than the one before, in px, so the edges of the stack show." },
      { name: "gap", type: "number", default: "32", description: "Space between the cards before they stack, in px. More space means more scrolling per card." },
      { name: "shrink", type: "number", default: "0.06", description: "How much a covered card shrinks, as a share of its size." },
      { name: "dim", type: "number", default: "0.25", description: "How much a covered card darkens, 0 to 1." },
      { name: "container", type: "RefObject<HTMLElement | null>", description: "A scrolling element to follow instead of the page. Give it a position, such as relative." },
      { ...classNameProp, description: "Classes for the list, such as its padding." },
      { name: "children", type: "ReactNode", description: "The cards, one per direct child. Any number works." },
    ],
    tags: ["scroll", "sticky", "cards", "stack", "steps", "depth"],
    previewHeight: 460,
  },
  {
    name: "horizontal-scroll",
    kind: "motion",
    title: "Horizontal Scroll",
    description: "A section that pins while the vertical scroll moves its row of items sideways, and is a plain sideways-scrolling row on narrow screens and under reduced motion.",
    category: "scroll",
    file: ui("horizontal-scroll"),
    example: example("horizontal-scroll"),
    dependencies: ["motion"],
    whenToUse:
      "A row of items wider than the screen that people should see in turn, such as customer stories, a gallery or a product line-up. Skip it for content people need to compare or read closely, and use it once per page: pinned sections hijack the scroll. For a row that moves on its own, use Marquee.\n\nThe section pins to the top of the scrollport and grows as tall as the row is wide, so scrolling down moves the row until its last item is in view, then the page carries on. The height is measured and kept up to date as the window or the items change size.\n\nEvery direct child is an item and keeps its own width, such as w-64; set the gap and padding of the row with trackClassName.\n\nBelow minWidth of scrollport width, and under reduced motion, it is a normal row that scrolls sideways with snap points, takes focus and moves with the arrow keys.\n\nWhile pinned, tabbing to a link or button in an item scrolls the page so that item is in view.\n\nTo follow a scrolling element instead of the page, pass its ref as container.",
    props: [
      { name: "minWidth", type: "number", default: "640", description: "Below this width of the scrollport, in px, the row is not pinned and scrolls sideways on its own, which suits touch. 0 pins it at every width." },
      { name: "trackClassName", type: "string", description: "Classes for the row that holds the items, merged last. It defaults to gap-4 px-6." },
      { name: "container", type: "RefObject<HTMLElement | null>", description: "A scrolling element to follow instead of the page. Give it a position, such as relative." },
      { ...classNameProp, description: "Classes for the section, such as its background." },
      { name: "children", type: "ReactNode", description: "The items, one per direct child, each with its own width." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute, such as aria-label." },
    ],
    tags: ["scroll", "horizontal", "pin", "sticky", "gallery", "carousel"],
    previewHeight: 460,
  },
  {
    name: "scroll-words",
    kind: "motion",
    title: "Scroll Words",
    description: "A passage whose words turn from the muted colour to the full text colour one after another as it scrolls through the screen.",
    category: "scroll",
    file: ui("scroll-words"),
    example: example("scroll-words"),
    dependencies: ["motion"],
    whenToUse:
      "One statement on a marketing or about page that people should read slowly, such as a mission or a short manifesto, set large. Keep it to a few sentences and one per page; never use it for body copy people must read at their own pace. For a heading that animates in once, use Text Reveal.\n\nThe words follow the scroll: the first starts as the passage's top passes 85% of the way down the scrollport and the last finishes as its bottom reaches the middle; change offset to move either point, and leave room below it, or near the end of a short page the last words stay muted.\n\nWords go from text-muted-foreground to the passage's own colour, so set the colour with a text class. It takes plain text only.\n\nScreen readers get the text once, as plain text.\n\nUnder reduced motion the whole passage fades to full colour as it starts to enter.",
    props: [
      { name: "children", type: "string", description: "The text. Plain text only." },
      { name: "as", type: '"p" | "h2" | "h3" | "blockquote" | "div"', default: '"p"', description: "Element to render." },
      { name: "offset", type: "UseScrollOptions['offset']", default: '["start 0.85", "end 0.5"]', description: "When the first word starts and the last word finishes, as Motion scroll offsets." },
      { name: "container", type: "RefObject<HTMLElement | null>", description: "A scrolling element to follow instead of the page. Give it a position, such as relative." },
      { ...classNameProp, description: "Classes for the text, such as its size and colour. The colour is what the words turn to." },
    ],
    tags: ["scroll", "text", "words", "highlight", "statement"],
    previewHeight: 440,
  },
  {
    name: "clip-reveal",
    kind: "motion",
    title: "Clip Reveal",
    description: "Uncovers its content, usually a photo, with a wipe up, down, left, right or from the centre the first time it scrolls into view.",
    category: "scroll",
    file: ui("clip-reveal"),
    example: example("clip-reveal"),
    dependencies: ["motion"],
    whenToUse:
      "Photos and other media on an editorial or portfolio page that should arrive with a little ceremony, such as a cover image or a gallery. For text and cards use Reveal, whose mask preset wipes from the bottom without the zoom; for media that should follow the scroll, use Scroll Scale or Parallax.\n\nThe wipe plays once, when amount of the box is in view, and by default the content settles from a slight zoom while it is uncovered; turn that off with settle={false}. Stagger several with delay.\n\nThe box keeps its size and clips its content, so give it the size, the radius and a placeholder background, such as bg-muted aspect-video rounded-xl.\n\nUnder reduced motion the content fades in instead.",
    props: [
      { name: "direction", type: '"up" | "down" | "left" | "right" | "center"', default: '"up"', description: "The way the wipe travels. up uncovers from the bottom edge upward; center opens from the middle." },
      { name: "settle", type: "boolean", default: "true", description: "Also let the content settle from a slight zoom while it is uncovered." },
      { name: "duration", type: "number", default: "0.7", description: "Seconds the wipe takes." },
      { name: "delay", type: "number", default: "0", description: "Seconds before the wipe starts." },
      { name: "amount", type: "number", default: "0.3", description: "How much of the box must be in view before the wipe starts, 0 to 1." },
      { ...classNameProp, description: "Classes for the box, which clips the content: its size, radius and placeholder background." },
      { name: "children", type: "ReactNode", description: "The content to uncover, usually a photo that fills the box." },
    ],
    tags: ["scroll", "entrance", "clip-path", "wipe", "image", "reveal"],
    previewHeight: 420,
  },
  {
    name: "scroll-timeline",
    kind: "motion",
    title: "Scroll Timeline",
    description: "A vertical timeline of steps whose line fills with the primary colour as the reader scrolls, lighting each step's marker as the fill passes it.",
    category: "scroll",
    file: ui("scroll-timeline"),
    example: example("scroll-timeline"),
    dependencies: ["motion"],
    whenToUse:
      "A process, a history or a roadmap told in order on a page people scroll through, such as how onboarding works or what happened each year. For a timeline that is all visible at once, such as an order's history, use a plain list. For reading progress through an article, use Scroll Progress.\n\nPass the steps as data, each with a title and an optional label above it, such as a date, and an optional body.\n\nThe fill always ends at the middle of the scrollport, so the step being read is the last one lit; the steps are an ordered list and each one has data-state active once lit. Leave room below the last step, such as padding, if it should light up before the page ends.\n\nTo follow a scrolling element instead of the page, pass its ref as container.\n\nA spring smooths the fill; under reduced motion it follows the scroll directly and the markers change colour without the small pop.",
    props: [
      { name: "steps", type: "{ title: ReactNode; body?: ReactNode; label?: ReactNode }[]", description: "The steps, in order. label sits above the title, such as a date." },
      { name: "container", type: "RefObject<HTMLElement | null>", description: "A scrolling element to follow instead of the page. Give it a position, such as relative." },
      { ...classNameProp, description: "Classes for the wrapper, such as its padding." },
    ],
    tags: ["scroll", "timeline", "steps", "process", "roadmap", "progress"],
    previewHeight: 460,
  },
  {
    name: "page-transition",
    kind: "motion",
    title: "Page Transition",
    description: "Animates the change from one page to the next with one of five presets, and lets a cover on one page grow into its place on the next.",
    category: "layout",
    file: ui("page-transition"),
    example: example("page-transition"),
    whenToUse:
      "A site whose pages should feel like one place, such as a portfolio, a blog or a marketing site. Skip it in an app people work in all day, or use fade there. For content that enters as it scrolls into view, use Reveal. To switch views inside a page, use Animated Tabs.\n\nIn a Next.js app, wrap what each page.tsx returns in one PageTransition, leave the header and footer in layout.tsx and link the pages with next/link. It has to be in the page.\n\nA layout stays mounted, so nothing plays there; app/template.tsx misses the move from /work/one to /work/two; and a wrapper keyed by the pathname throws away the pages Next.js keeps ready, with what people typed in them. A loading.tsx needs no wrapper.\n\nOn links that lead back, transitionTypes={[\"nav-back\"]} has slide and wipe play the other way.\n\nTo grow a cover into the next page, put it in a SharedElement of the same name on both. The next page has to show it right away, not after a loading state. It passes over a sticky header unless that has data-fui-still. Whatever else the pages share stays still, above the moving page.\n\nThe browser's Back and Forward stay instant, clicks land while it plays, and reduced motion gets a short crossfade.\n\nIt needs React 19.3, which the App Router of Next.js 16.5 includes; with an older React, or in a browser without view transitions, pages change as usual. Another router has to change pages inside startTransition.",
    usage: `// app/page.tsx
import Link from "next/link"

import { PageTransition, SharedElement } from "@/components/ui/page-transition"

export default function Stories() {
  return (
    <PageTransition preset="rise">
      <Link href="/spring">
        <SharedElement name="spring" className="aspect-4/5 overflow-hidden rounded-xl">
          <Cover />
        </SharedElement>
        Spring release
      </Link>
    </PageTransition>
  )
}

// app/spring/page.tsx, with the same imports. The cover grows out of the one above.
export default function Spring() {
  return (
    <PageTransition preset="rise">
      <Link href="/" transitionTypes={["nav-back"]}>
        All stories
      </Link>
      <SharedElement name="spring" className="aspect-5/2 overflow-hidden rounded-xl">
        <Cover />
      </SharedElement>
      <h1>Spring release</h1>
    </PageTransition>
  )
}

// app/layout.tsx, for a sticky header that growing covers pass under
<header data-fui-still className="sticky top-0 z-10">`,
    props: [
      { name: "preset", type: '"rise" | "fade" | "slide" | "scale" | "wipe"', default: '"rise"', description: "How this page arrives, whichever page it follows. rise moves up as it fades in, fade only fades, slide comes in from the right, scale grows a little as it fades in and wipe uncovers it from the right. After a link of the nav-back type, slide and wipe come from the left; in a right-to-left page, the other way round." },
      { ...classNameProp, description: "Classes for the div around the page, merged last so they win, such as flex-1." },
      { name: "children", type: "ReactNode", description: "The page. Its children move together, so anything fixed to the window belongs in the layout." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute." },
      { name: "SharedElement name", type: "string", description: "Pairs this box with the one of the same name on the next page. On each page, use a name once. A plain img inside holds the page back until it has loaded, for up to 1.3 seconds; give it loading=\"lazy\", or use next/image or a background." },
      { name: "SharedElement className", type: "string", description: "The box's shape, such as aspect-4/3 overflow-hidden rounded-xl. It may differ on the two pages. It also takes any native div attribute." },
      { name: "data-fui-still", type: "attribute", description: "For the sticky header in your layout, so that growing covers pass under it. One element per page." },
    ],
    tags: ["route", "navigation", "view transition", "shared element", "morph"],
  },
  {
    name: "reorder-list",
    kind: "motion",
    title: "Reorder List",
    description: "A vertical list people put in order by dragging a row's handle, with the row lifting off the list while it moves and full keyboard control.",
    category: "layout",
    file: ui("reorder-list"),
    example: example("reorder-list"),
    dependencies: ["motion"],
    whenToUse:
      "A short list whose order means something and that people set themselves: priorities, the steps of a run of show, the links in a menu, the columns of a table. It holds one column; for cards that move between columns, use a board. Skip it for long lists that need paging or virtual scrolling, and for an order the app decides, such as by date, where a sort control is clearer.\n\nOnly the handle starts a drag, so text, links and buttons in a row work as usual, and a touch on the rest of the row scrolls the page.\n\nWith the keyboard, Tab to a handle, Space picks the row up, the arrow keys move it (Home and End go to either end), Space or Enter drops it and Escape puts it back; each step is read out. Moving the focus away drops the row where it is.\n\nonReorder runs on every step of a move, so keep the order in state and save it when it settles.\n\nReduced motion keeps the lift and the moves but makes them instant.",
    props: [
      { name: "values", type: "T[]", description: "The items, in order. Each must be unique." },
      { name: "onReorder", type: "(values: T[]) => void", description: "Called with the new order on every step of a move, by pointer or keyboard, and on Escape with the order before the move." },
      { name: "children", type: "(item: T, index: number) => ReactNode", description: "What each row shows after its handle." },
      { name: "getLabel", type: "(item: T) => string", default: "String", description: "The item's name, used for the handle's label and read out as it moves. Pass it when the items are objects." },
      { name: "getKey", type: "(item: T) => Key", default: "getLabel", description: "A stable key for each item, such as its id. Defaults to its label, so labels must then be unique." },
      { name: "itemClassName", type: "string", description: "Classes for each row, merged last, such as bg-muted or p-2." },
      { name: "messages", type: "Partial<ReorderListMessages>", description: "What screen readers hear, to translate it: handle, instructions, pickedUp, moved, dropped and cancelled. All but instructions are functions of the label, the position from 1 and the total." },
      { ...classNameProp, description: "Extra classes for the div around the list, merged last so they win. A gap-* class here spaces the rows; the default is gap-2." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, such as aria-labelledby to name the list." },
    ],
    tags: ["drag", "sortable", "reorder", "list", "keyboard", "layout animation"],
  },
  {
    name: "filter-grid",
    kind: "motion",
    title: "Filter Grid",
    description: "A grid whose cells glide to their new places when the items are filtered or sorted, while new cells fade in and leaving ones fade out.",
    category: "layout",
    file: ui("filter-grid"),
    example: example("filter-grid"),
    dependencies: ["motion"],
    whenToUse:
      "A gallery, a portfolio or a set of cards that people narrow down by tag or put in another order, where seeing the cells move helps them keep their place. For a list people order by hand, use Reorder List; for rows that are added and removed one at a time, use Presence List.\n\nIt has no controls of its own: filter and sort the items yourself, with Segmented Control, Filter Bar or a select, and pass the result. Give each item a key that stays the same across filters.\n\nSet the columns and gap with className. Cells keep their size while they move. Give what is in them h-full, so the cells in a row match.\n\nSay how many items are shown in a role=\"status\" element for screen readers, as the example does.\n\nReduced motion puts cells in their new places at once, removes leaving ones at once and only fades in the ones that join.",
    props: [
      { name: "items", type: "T[]", description: "The items to show, already filtered and sorted." },
      { name: "getKey", type: "(item: T) => Key", description: "A stable key for each item, such as its id, so an item that stays moves instead of leaving and coming back." },
      { name: "children", type: "(item: T, index: number) => ReactNode", description: "What each cell shows." },
      { name: "itemClassName", type: "string", description: "Classes for each cell, merged last, such as col-span-2." },
      { ...classNameProp, description: "Extra classes for the grid, merged last so they win. The default is grid-cols-2 gap-3, with three columns from sm; set your own, such as grid-cols-3 gap-4 lg:grid-cols-4." },
      { name: "...props", type: "ComponentProps<'ul'>", description: "Any native ul attribute, such as aria-label." },
    ],
    tags: ["filter", "sort", "grid", "gallery", "layout animation", "presence"],
  },
  {
    name: "auto-height",
    kind: "motion",
    title: "Auto Height",
    description: "A box that animates its height whenever its content grows or shrinks, so the page below it slides instead of jumping.",
    category: "layout",
    file: ui("auto-height"),
    example: example("auto-height"),
    dependencies: ["motion"],
    whenToUse:
      "Around content that changes size in place: the panel under a set of tabs, the steps of a form, text that expands, a message that appears under a field. Skip it for content that changes many times a second, such as streamed text, where the box would always be catching up; for one panel that opens and closes, use Animated Accordion.\n\nIt watches its content, so it needs no state of yours and works whatever the cause of the change. It only animates the height; to fade one view into the next, do that inside it.\n\nIt clips its content only while it moves, so shadows and focus rings show at rest. Padding and a border on the box itself are counted.\n\nWhen the width changes, as on a window resize, it follows at once, and with reduced motion every change is instant.",
    props: [
      { name: "duration", type: "number", default: "0.4", description: "Seconds a change in height takes." },
      classNameProp,
      { name: "children", type: "ReactNode", description: "The content, whose height the box follows." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute." },
    ],
    tags: ["height", "resize", "tabs", "expand", "collapse", "ResizeObserver"],
  },
  {
    name: "presence-list",
    kind: "motion",
    title: "Presence List",
    description: "A list whose rows slide and fade in when they are added and fold away when they are removed, while the rows around them close the gap.",
    category: "layout",
    file: ui("presence-list"),
    example: example("presence-list"),
    dependencies: ["motion"],
    whenToUse:
      "A list that changes one row at a time: tasks being ticked off, notifications, uploads, people being invited. For a whole grid that is filtered or sorted, use Filter Grid; for toasts that stack in a corner, use Toast Stack.\n\nGive each child a stable key; a row arrives when its key appears and leaves when it goes. Rows are wrapped in li elements, so pass divs or other content, not li.\n\nUse the gap prop for the space between rows, not a gap class, so the space closes with a row.\n\nRows already there on the first render are simply there, unless appear is set.\n\nWhen a row with the focus is removed, move the focus somewhere sensible, such as the next row or the field that adds them, and say what changed in a role=\"status\" element, as the example does.\n\nReduced motion only fades.",
    props: [
      { name: "children", type: "ReactNode", description: "Keyed elements, one per row." },
      { name: "gap", type: "number", default: "8", description: "Space between rows in px. It opens and closes with each row." },
      { name: "appear", type: "boolean", default: "false", description: "Animate the rows already there on the first render too." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'ul'>", description: "Any native ul attribute, such as aria-label." },
    ],
    tags: ["list", "add", "remove", "todo", "notifications", "presence", "collapse"],
  },

  // ─── Navigation ───────────────────────────────────────────────────────────
  {
    name: "segmented-control",
    kind: "component",
    title: "Segmented Control",
    description: "Mutually exclusive options with a pill that slides to the selection.",
    category: "navigation",
    file: ui("segmented-control"),
    example: example("segmented-control"),
    dependencies: ["motion"],
    whenToUse:
      "Two to five options that switch a view in place: monthly or yearly pricing, list or grid, preview or code. Works as a radio group with full keyboard support.",
    props: [
      { name: "options", type: "{ value: string; label: ReactNode; hint?: ReactNode }[]", description: "The options. `hint` renders a small badge." },
      { name: "value", type: "string", description: "Controlled value." },
      { name: "defaultValue", type: "string", description: "Initial value when uncontrolled. Defaults to the first option." },
      { name: "onValueChange", type: "(value: string) => void", description: "Called when the selection changes." },
      { name: "size", type: '"sm" | "md"', default: '"md"', description: "Control height." },
      classNameProp,
    ],
    tags: ["tabs", "toggle", "radio"],
    previewHeight: 220,
  },
  {
    name: "animated-tabs",
    kind: "component",
    title: "Animated Tabs",
    description: "Tabs whose indicator glides to the active tab and whose panels fade in as they change.",
    category: "navigation",
    file: ui("animated-tabs"),
    example: example("animated-tabs"),
    dependencies: ["motion"],
    whenToUse:
      "Switching between related panels of content: feature tours, settings sections, code samples. For a value that only changes something else on the page (monthly or yearly pricing), use Segmented Control instead.\n\nCompose AnimatedTabsList, AnimatedTabsTrigger and AnimatedTabsContent inside it.\n\nA row of tabs that may not fit, such as on a phone, can scroll sideways: give AnimatedTabsList max-w-full overflow-x-auto, and it fades the edge where tabs are hidden.\n\nInactive panels stay in the HTML, hidden, so their text is still indexed.\n\nNamed so it does not clash with shadcn's own tabs.",
    props: [
      { name: "defaultValue", type: "string", description: "The tab shown first when uncontrolled." },
      { name: "value", type: "string", description: "Controlled value." },
      { name: "onValueChange", type: "(value: string) => void", description: "Called when the active tab changes." },
      { name: "variant", type: '"pill" | "underline"', default: '"pill"', description: "A sliding pill behind the tab, or a line under it." },
      { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Layout and arrow keys: left and right, or up and down." },
      { name: "Trigger and Content value", type: "string", description: "Required on AnimatedTabsTrigger and AnimatedTabsContent; pairs a tab with its panel." },
      classNameProp,
    ],
    tags: ["tabs", "navigation", "panels"],
    previewHeight: 340,
  },
  {
    name: "dock",
    kind: "component",
    title: "Dock",
    description:
      "A row of icon tiles on a translucent panel that grow as the cursor moves along them, with a label above the tile under the cursor.",
    category: "navigation",
    file: ui("dock"),
    example: example("dock"),
    dependencies: ["motion"],
    whenToUse:
      "Four to six destinations or tools that people know by their icons: the main sections of an app, a portfolio's links, a toolbar pinned to the bottom of the screen. For text links and a main action at the top of a marketing site, use the Floating Navbar block. For switching between panels of content in place, use Animated Tabs.\n\nTiles near the cursor grow and the one under it shows its label. Keyboard focus grows the focused tile and shows its label too. Tiles grow upward out of the panel and the panel widens around them, so its height never changes.\n\nTouch and reduced motion keep every tile still.\n\nEach label is also the tile's accessible name. A DockItem with an href renders a link and one with an onClick renders a button.\n\nPin it with className, for example fixed bottom-4 left-1/2 -translate-x-1/2, and it stays centred as it widens.",
    props: [
      { name: "size", type: "number", default: "44", description: "Width and height of a tile at rest, in px." },
      { name: "magnification", type: "number", default: "64", description: "Size of the tile under the cursor, in px. Its neighbours grow less." },
      { name: "distance", type: "number", default: "140", description: "How far from the cursor tiles still grow, in px." },
      { name: "aria-label", type: "string", default: '"Dock"', description: "Name of the navigation landmark." },
      { ...classNameProp, description: "Extra classes for the panel, merged last so they win." },
      { name: "...props", type: "ComponentProps<'nav'>", description: "Any native nav attribute." },
      { name: "DockItem label", type: "string", description: "Required. The tile's accessible name, shown above it on hover and keyboard focus." },
      { name: "DockItem href", type: "string", description: "Renders the tile as a link." },
      { name: "DockItem onClick", type: "(event) => void", description: "Without an href the tile is a button, and this runs when it is pressed." },
      { name: "DockItem active", type: "boolean", default: "false", description: 'The current page or view: a dot under the tile, and aria-current="page" on a link or "true" on a button.' },
      { name: "DockItem children", type: "ReactNode", description: "The icon, such as an SVG drawn with currentColor. It fills half the tile and grows with it." },
      { name: "DockItem ...props", type: "ComponentProps<'a' | 'button'>", description: "Other link or button attributes, such as target, or className for the tile." },
    ],
    tags: ["dock", "magnify", "cursor", "toolbar", "icons"],
    previewHeight: 260,
  },
  {
    name: "hotkeys",
    kind: "component",
    title: "Hotkeys",
    description:
      "Keyboard shortcuts for an app: a hook that runs them, their keys drawn as caps that go down when the real ones do, and a sheet that lists them all.",
    category: "navigation",
    file: ui("hotkeys"),
    example: example("hotkeys"),
    whenToUse:
      "An app that people work in all day, such as an inbox, an editor or a list to review. To find pages and actions by name, use Command Palette.\n\nuseHotkeys runs something when keys are pressed, Kbd draws the keys, and HotkeySheet lists them all when someone presses ?. Give each a button too: nobody knows a shortcut on the first day, and a phone has no keys, so hide them there with pointer-coarse:hidden.\n\nWrite keys as \"j\", \"?\", \"shift+a\", \"mod+enter\" (Cmd on a Mac, Ctrl elsewhere) or \"g i\", one after the other.\n\nA shortcut does nothing while someone types in a field, unless it has mod, while an input method composes, or behind an open dialog, and Enter still presses a button that has focus. One that is held down runs once, unless it is an arrow or named in repeat.\n\nKeys that belong to a dialog take within.\n\nA cap shows the word for a key until the page knows it is on a Mac, and has room for the sign as well, so nothing moves.\n\nWCAG 2.1.4 asks that single letters can be turned off as shortcuts, because someone who dictates would set them off with every word. enabled is for that: put a switch in your settings and pass what it says, with hotkey={null} on the sheet.\n\nThe kbd of shadcn/ui draws a key and no more. This file has another name, so it does not overwrite theirs.",
    usage: `// What runs, and what can be turned off in the settings
const { shortcuts } = useSettings()
useHotkeys(
  {
    j: next,
    k: previous,
    "mod+enter": send,
    "g i": () => router.push("/inbox"),
  },
  { enabled: shortcuts, repeat: ["j", "k"] }
)

// On the button that does the same
<button onClick={send} aria-keyshortcuts="Meta+Enter Control+Enter">
  Send <Kbd keys="mod+enter" aria-hidden className="pointer-coarse:hidden" />
</button>

// Once on the page: ? opens it
<HotkeySheet
  hotkey={shortcuts ? "?" : null}
  groups={[
    { title: "Messages", items: [{ keys: "j", label: "Next message" }, { keys: "mod+enter", label: "Send" }] },
    { title: "Go to", items: [{ keys: "g i", label: "Inbox" }] },
  ]}
/>`,
    props: [
      {
        name: "useHotkeys(bindings)",
        type: "Record<string, (event: KeyboardEvent) => void>",
        description: "What to run, by its keys. The handlers may be new on every render. Where two of these have the same keys, both run.",
      },
      { name: "useHotkeys options.enabled", type: "boolean", default: "true", description: "Turns them all off." },
      {
        name: "useHotkeys options.repeat",
        type: "string[]",
        description: "Those that go on while they are held down, such as [\"j\", \"k\"] to move through a list. The arrows always do.",
      },
      {
        name: "useHotkeys options.within",
        type: "RefObject<Element | null>",
        description: "For keys that belong to a dialog: the dialog, or anything in it. Without it they belong to the page, and wait while a dialog is open.",
      },
      { name: "Kbd keys", type: "string", description: "The keys, written the same way. Each gets a cap, and screen readers hear them in words, such as \"Command Enter\"." },
      { name: "Kbd children", type: "ReactNode", description: "What stands on the cap instead, such as Esc or an icon. Text with no keys is also the key it goes down with." },
      {
        name: "HotkeySheet groups",
        type: "{ title: string; items: { keys: string; label: ReactNode }[] }[]",
        description: "All of the shortcuts, in groups: two columns of them where there is room.",
      },
      { name: "HotkeySheet title", type: "ReactNode", default: '"Keyboard shortcuts"', description: "Heading of the sheet." },
      { name: "HotkeySheet hotkey", type: "string | null", default: '"?"', description: "What opens the sheet and closes it. null leaves that to the app." },
      { name: "HotkeySheet open", type: "boolean", description: "Controlled: whether it is open, such as from a button. Escape, a press outside and its own button close it." },
      { name: "HotkeySheet onOpenChange", type: "(open: boolean) => void", description: "Called when it opens or closes." },
      { ...classNameProp, description: "Extra classes for a Kbd or the sheet, merged last so they win. Both take the other attributes of a kbd and a dialog." },
    ],
    tags: ["hotkeys", "keyboard", "shortcuts", "kbd", "cheat sheet"],
    previewHeight: 480,
  },
  {
    name: "stepper",
    kind: "component",
    title: "Stepper",
    description:
      "Where someone is in a form of several steps: those that are done have a tick that draws itself, the lines between them fill, and what is in a step slides in from the side it is on.",
    category: "navigation",
    file: ui("stepper"),
    example: example("stepper"),
    dependencies: ["motion"],
    whenToUse:
      "A form, a setup or a checkout of several steps taken in order, so that people see how far they have come and what is left. For views that people move between as they like use Animated Tabs, and for the steps an AI takes by itself use Agent Steps.\n\nWith children it also holds what there is to do in the current step: the next one slides in from the side it is on, the height follows, and someone who went on from inside a step is taken to the next one, so that the keyboard and screen readers come along.\n\nGive it onStepClick and the steps that are done become buttons to go back with.\n\nThe steps before the current one are done; where people go through them in any order, say which in completed. Once current is the id of none of them, all are done.\n\nOnly the step someone is on is in the page. What they filled in goes with the step they leave, so keep it in your own state, and send that rather than the fields.\n\nIt goes by its own width. Where there is no room for a row, as on a phone, it becomes Step 2 of 6, the label, and a bar of six segments.\n\norientation=\"vertical\" puts the steps one under another, beside what is in the current one, or in a column on their own, such as a sidebar.",
    props: [
      {
        name: "steps",
        type: "{ id: string; label: string; description?: string }[]",
        description: "Every step, in order. description is a few words under the label.",
      },
      {
        name: "current",
        type: "string",
        description: "The id of the step someone is on. When it is none of theirs, all of them are done. Required.",
      },
      {
        name: "completed",
        type: "string[]",
        description: "The ids of the steps that are done. Left out, those before the current one are.",
      },
      {
        name: "onStepClick",
        type: "(id: string) => void",
        description: "Makes the steps that are done buttons, and is called with the id of the one pressed.",
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        default: '"horizontal"',
        description: "In a row, or one under another.",
      },
      { name: "children", type: "ReactNode", description: "What there is to do in the current step." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'div'>", description: "Any other div attribute." },
    ],
    tags: ["stepper", "steps", "wizard", "progress", "onboarding", "form"],
    previewHeight: 560,
  },

  // ─── Inputs ───────────────────────────────────────────────────────────────
  {
    name: "otp-field",
    kind: "component",
    title: "OTP Field",
    description:
      "A one-time code input: characters pop into a row of slots, the active slot carries a ring and a blinking caret, and a wrong code shakes.",
    category: "inputs",
    file: ui("otp-field"),
    example: example("otp-field"),
    dependencies: ["motion"],
    whenToUse:
      "Verification steps that ask for a code from a text message, an email or an authenticator app. For passwords, free text, or codes longer than about 8 characters, use a plain input.\n\nIt is one real input under the slots, so paste, SMS autofill, password managers and form submission work as they do on any input, and codes copied with spaces or dashes paste cleanly.\n\nCheck the code in onComplete to skip a submit button.\n\nCompared with shadcn/ui's input-otp it adds the motion and needs no input-otp package.",
    props: [
      { name: "length", type: "number", default: "6", description: "How many characters the code has." },
      { name: "value", type: "string", description: "Controlled value." },
      { name: "defaultValue", type: "string", default: '""', description: "Initial value when uncontrolled." },
      { name: "onValueChange", type: "(value: string) => void", description: "Called on every change, with accepted characters only." },
      { name: "onComplete", type: "(code: string) => void", description: "Called when the last slot fills, whether typed, pasted or autofilled." },
      { name: "mode", type: '"numeric" | "alphanumeric"', default: '"numeric"', description: "Which characters it accepts; others are dropped. Also picks the phone keyboard." },
      { name: "invalid", type: "boolean", default: "false", description: "Destructive rings and aria-invalid. Shakes when it turns true, so set it false while you check the next code." },
      { name: "disabled", type: "boolean", default: "false", description: "Dims the slots and blocks input." },
      { name: "name", type: "string", description: "Form field name. The code submits like any input's value." },
      { name: "aria-label", type: "string", default: '"Verification code"', description: "Accessible name. To name it with visible text instead, point aria-labelledby at that text." },
      { ...classNameProp, description: "Extra classes for the row of slots, merged last so they win." },
      { name: "...props", type: "ComponentProps<'input'>", description: "Other input attributes, such as id, required, autoFocus or aria-describedby, go to the input. style goes to the row." },
    ],
    tags: ["otp", "verification", "2fa", "form"],
    previewHeight: 220,
  },
  {
    name: "animated-input",
    kind: "component",
    title: "Animated Input",
    description:
      "A text field whose label sits inside the box like a placeholder and floats to the top edge on focus or once there is a value, with a hint or an error that slides in below.",
    category: "inputs",
    file: ui("animated-input"),
    example: example("animated-input"),
    dependencies: ["motion"],
    whenToUse:
      "Sign-in, sign-up, checkout and newsletter forms where each field should keep its label in view without a separate line above it. Reach for it over a plain shadcn/ui Input when you want the label, hint, error and an end slot (a show-password button, a small submit button) handled in one piece. For dates, files, long text or dense settings panels, use a plain Input with a label above it.\n\nThe float reads the input's own state in CSS, so autofill, password managers, uncontrolled fields and restored form state all lift the label.\n\nValidate in your form and pass the message as error: it sets aria-invalid, replaces the hint and is announced politely.\n\nPairs with OTP Field for the code step after an email.",
    props: [
      { name: "label", type: "ReactNode", description: "The visible label, tied to the input with htmlFor. It rests inside the box and floats up on focus or once there is a value." },
      { name: "description", type: "ReactNode", description: "A hint under the field, linked with aria-describedby." },
      { name: "error", type: "ReactNode", description: "An error message. Turns the field destructive, sets aria-invalid, takes the description's place and is announced politely. Clear it to bring the description back." },
      { name: "trailing", type: "ReactNode", description: "Content at the end of the box, such as a show-password button or a small submit button. The label and text stop before it." },
      { name: "placeholder", type: "string", description: "An example value, such as you@company.com, that shows only once the label has floated." },
      { name: "id", type: "string", default: "useId()", description: "The input's id. Generated when you leave it out." },
      { name: "disabled", type: "boolean", default: "false", description: "Dims the box and blocks input. A disabled fieldset does the same." },
      { ...classNameProp, description: "Extra classes for the wrapper, merged last so they win." },
      { name: "...props", type: "ComponentProps<'input'>", description: "Every other input prop, such as type, name, value, defaultValue, onChange, required, autoComplete or ref, goes to the input." },
    ],
    tags: ["input", "floating label", "text field", "form"],
    previewHeight: 420,
  },
  {
    name: "animated-combobox",
    kind: "component",
    title: "Animated Combobox",
    description:
      "A field to search a list and choose one or several from, where what is chosen becomes chips that slide to make room and the highlight glides from option to option.",
    category: "inputs",
    file: ui("animated-combobox"),
    example: example("animated-combobox"),
    dependencies: ["motion"],
    whenToUse:
      "Choosing from a list long enough to search: a project, a customer, the people on a launch. For two to five choices show them all, with Segmented Control or radio buttons. To go to a page or run an action use Command Palette, to pick an AI model use Model Picker, and to narrow a list of records use Filter Bar.\n\nPass multiple to choose several, which become chips in the field.\n\nEvery word typed has to be in an option's label, its description or its group, whatever the case and the accents. What starts with the words comes first, and the letters that match are set in semibold.\n\nFor options that come from a server pass onSearch and loading, and it shows the options you pass as they are.\n\nDown and Up open the list and move through it, Home and End go to its ends, Enter chooses, Escape closes it and then clears the search, and Tab closes it and goes on.\n\nWith several, choosing keeps the list open, Backspace in an empty search takes off the last chip, and Left goes onto the chips, where Delete takes one off. With one, emptying the field chooses none.\n\nScreen readers hear how many options there are and what was added or taken off.\n\nThe list is in the top layer, so it opens over a dialog and out of a panel that scrolls, and upward where there is more room. On a phone it keeps clear of the keyboard and everything has 44px to press. A field with many chips grows to about four lines and then scrolls.\n\nNo cmdk, Radix or Base UI. Named so it does not clash with shadcn's own combobox.",
    props: [
      { name: "options", type: "{ value: string; label: string; description?: string; group?: string; disabled?: boolean }[]", description: "What to choose from. Options with the same group sit together under its name." },
      { name: "label", type: "ReactNode", description: "The visible label over the field, tied to it with htmlFor. Required." },
      { name: "multiple", type: "boolean", default: "false", description: "Several can be chosen. value, defaultValue and onValueChange are then about string[]." },
      { name: "value", type: "string | null, or string[]", description: "Controlled: the value of the chosen option, or null for none. With multiple, the values." },
      { name: "defaultValue", type: "string | null, or string[]", description: "Uncontrolled: what is chosen at first." },
      { name: "onValueChange", type: "(value: string | null) => void, or (value: string[]) => void", description: "Called when the choice changes." },
      { name: "description", type: "ReactNode", description: "A hint under the field, linked with aria-describedby." },
      { name: "error", type: "ReactNode", description: "An error message. Turns the field destructive, sets aria-invalid, takes the description's place and is announced politely." },
      { name: "placeholder", type: "string", default: '"Search…"', description: "Shown while nothing is chosen." },
      { name: "emptyText", type: "string", default: '"No matches"', description: "What the list says when nothing matches." },
      { name: "onSearch", type: "(query: string) => void", description: "For options that come from a server: called with the search as it changes. Wait for a pause in it, fetch, and pass what comes back as options. What was chosen on an earlier visit has to be among them at first, or its value shows instead of its label." },
      { name: "loading", type: "boolean", default: "false", description: "The options are on their way: the arrow turns into a spinner." },
      { name: "name", type: "string", description: "Submits what is chosen with a form, as one hidden input of this name for each." },
      { name: "disabled", type: "boolean", default: "false", description: "Dims the field. Nothing can be chosen or taken off, and nothing is submitted." },
      { name: "ref", type: "Ref<HTMLInputElement>", description: "The search input, such as to focus it when a form is not filled in." },
      { name: "id", type: "string", default: "useId()", description: "The id of the search input. Generated when you leave it out." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'div'>", description: "Any other div attribute, on the root." },
    ],
    tags: ["combobox", "select", "autocomplete", "multi-select", "chips", "search", "form"],
    previewHeight: 420,
  },
  {
    name: "filter-bar",
    kind: "component",
    title: "Filter Bar",
    description:
      "Narrows a list: a button opens the filters to choose from, and each one that is on is a chip that reads as a sentence, such as \"Status is Draft or Returned\", to change or take off.",
    category: "inputs",
    file: ui("filter-bar"),
    example: example("filter-bar"),
    dependencies: ["motion"],
    uses: ["animated-popover"],
    whenToUse:
      "Over a list, a table or a board that people narrow by what things are: status, channel, person. It keeps what is on in plain words and out in the open, where a menu of checkboxes would hide it. A row of two to five choices with one always on is a Segmented Control, a search for one thing is a Command Palette, and a choice in a form is an Animated Combobox.\n\nIt filters nothing itself: keep value in your state or in the address, pass the rows that match to the list under it, and their number as results.\n\nThe Filter button opens a panel of the filters, which slides to the options of the one that is pressed and back again. With a single filter it opens on its options. Pressing the words of a chip opens that filter's options right there.\n\nA filter with more than two options on reads \"Status is any of 3\". Choosing several keeps the panel open, and Clear all shows once two filters are on.\n\nChips slide as they come, go and change, and stay in the order they came in.\n\nIn the panel Up, Down, Home, End and letters move, Enter and Space choose, and Left or Escape goes back. Delete or Backspace on a chip takes it off, and focus goes on to the next chip or to the Filter button.\n\nThe number of results is read out when it changes.\n\nOn a phone the chips scroll sideways in a row of their own. Set --bleed to the padding there is around the bar, as in className=\"[--bleed:1.5rem]\", and they run out to the edges of the screen.",
    props: [
      { name: "filters", type: "{ id: string; label: string; options: { value: string; label: string; count?: number }[]; multiple?: boolean; icon?: ReactNode }[]", description: "What to narrow by. A label is one or two words, such as Status: the sentence in its chip starts with it. Several options of a filter can be on, unless multiple is false. count shows at the end of an option's row, and icon before the label in the list of filters." },
      { name: "value", type: "Record<string, string[]>", description: "The options that are on, by the id of their filter. A filter that is missing or empty is off. Required." },
      { name: "onValueChange", type: "(value: Record<string, string[]>) => void", description: "Called with the filters that are on whenever one changes. Those that are off are left out. Required." },
      { name: "results", type: "number", description: "How many are left. Said at the end of the bar, as \"24 results\", and read out when it changes." },
      { name: "locale", type: "string", default: '"en-US"', description: "Locale of that number." },
      { name: "children", type: "ReactNode", description: "Goes before the filters, such as a search field." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, on the root." },
    ],
    tags: ["filter", "facets", "chips", "table", "list", "toolbar"],
    previewHeight: 480,
  },
  {
    name: "wheel-picker",
    kind: "component",
    title: "Wheel Picker",
    description: "A wheel of options that spins with a flick, slows down and stops with one in the middle.",
    category: "inputs",
    file: ui("wheel-picker"),
    example: example("wheel-picker"),
    dependencies: ["motion"],
    whenToUse:
      "Choosing one value from a short, ordered list that people can picture, such as an hour, a size or a day this week, most of all on a phone. Best with 5 to 60 options. For an exact date far away use a date field or Event Calendar, for a long or unordered list Animated Combobox, and for two or three options Segmented Control.\n\nPut several in a WheelPickerGroup for a time or a date.\n\nDrag, flick, scroll or press a row; arrow keys, Page Up, Page Down, Home and End turn it too, and screen readers hear a spin button with the label as its value.\n\nA finger on the wheel turns it instead of scrolling the page, so keep it narrow.",
    props: [
      { name: "options", type: "{ value: string; label?: string }[]", description: "The rows, in order. label is what a row shows, and defaults to the value." },
      { name: "aria-label", type: "string", description: "Required. What the wheel sets, such as \"Hour\"." },
      { name: "defaultValue", type: "string", description: "The value it starts on. Defaults to the first option." },
      { name: "value", type: "string", description: "Controlled value." },
      { name: "onValueChange", type: "(value: string) => void", description: "Called with the new value once the wheel has come to rest, or at once from the keyboard." },
      { name: "name", type: "string", description: "Sends the value with a form under this name." },
      classNameProp,
    ],
    tags: ["picker", "wheel", "time", "date", "select", "ios"],
  },
  {
    name: "mix-slider",
    kind: "component",
    title: "Mix Slider",
    description:
      "Splits a whole between several parts: one bar with an edge to drag between each two of them, so that they always add up, over a legend with the figures.",
    category: "inputs",
    file: ui("mix-slider"),
    example: example("mix-slider"),
    dependencies: ["motion"],
    whenToUse:
      "Sharing out something fixed between two and eight parts: the kinds of content in a month, a budget between channels, the weights in a score. For a single number use a plain slider, which is what shadcn's is. To show shares that nobody changes, use Donut Chart, or this with readOnly.\n\nIt takes the place of a row of sliders that have to be made to add up to 100. Here they cannot do anything else, because what one part gains the part beside it gives.\n\nDragging an edge past a part that has no more to give pushes the next edge along, and dragging back before letting go returns what it took. Double-click an edge, or press the button that shows over it, to make its two sides even.\n\nPass target for a mix to aim at: it shows as a thin bar under the first, and the legend says how far off each part is.\n\nEach edge is a slider for the keyboard: arrows move it by a step, Page Up and Page Down by ten, Home and End all the way, and Enter makes its sides even. Screen readers hear both sides, such as \"Product news 40%, Guides 35%\".\n\nOn a phone an edge can be pressed up to 22px to either side of it, the nearest one wins where they are closer than that, and two taps make its sides even.\n\nA part's name shows in the bar where it fits and in the legend always. Colours come from --chart-1 to --chart-5, with fallbacks for themes that lack them.",
    props: [
      { name: "parts", type: "{ id: string; label: string; color?: string }[]", description: "What the whole is split between, in order. Colours default to --chart-1, --chart-2 and on." },
      { name: "label", type: "string", description: "Names the slider for screen readers. Required. It is not shown, so put a visible heading near it." },
      { name: "value", type: "Record<string, number>", description: "Controlled: how much each part has, by its id. A change from outside springs into place. A mix that does not add up to the total is scaled until it does." },
      { name: "defaultValue", type: "Record<string, number>", description: "Uncontrolled: how much each part has at first. Without it they share the total evenly." },
      { name: "onValueChange", type: "(value: Record<string, number>) => void", description: "Called with every part's amount whenever one changes, also during a drag. They add up to the total every time." },
      { name: "total", type: "number", default: "100", description: "What the parts add up to: 100 percent, 20 posts, 5000 dollars." },
      { name: "step", type: "number", default: "1", description: "The smallest change. It has to go into the total a whole number of times." },
      { name: "min", type: "number", default: "0", description: "The least that each part keeps." },
      { name: "formatValue", type: "(value: number) => string", description: "Formats an amount in the bar, in the legend and for screen readers. Defaults to a percentage when the total is 100, and to the plain number when it is not." },
      { name: "target", type: "Record<string, number>", description: "The mix that was meant: a thin second bar, and how far off each part is in the legend." },
      { name: "readOnly", type: "boolean", default: "false", description: "Shows the mix without edges to drag." },
      { name: "disabled", type: "boolean", default: "false", description: "The same, but dimmed, and a form leaves it out." },
      { name: "name", type: "string", description: "Submits with a form, as one hidden input for each part: name=\"mix\" sends mix.guides=35 for the part whose id is guides." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, on the root." },
    ],
    tags: ["slider", "split", "allocation", "percentage", "budget", "form"],
    previewHeight: 440,
  },

  {
    name: "animated-checkbox",
    kind: "component",
    title: "Animated Checkbox",
    description:
      "A checkbox whose tick draws itself, with a dash for partly checked and a line that draws through a finished task.",
    category: "inputs",
    file: ui("animated-checkbox"),
    example: example("animated-checkbox"),
    whenToUse:
      "Choices sent with a form, lists of things to do, and picking rows. For a setting that takes effect at once, use Animated Switch.\n\nIt is a real checkbox, so name, value, defaultChecked, required, reset and a ref work as on any input, and so does the page before its JavaScript arrives. Space checks it, and so does a press anywhere on its row, which is at least 44px tall on a touch screen.\n\nIn a list of things to do, strike draws a line through the label, over as many lines as it takes.\n\nFor one that selects all, pass indeterminate while only some are checked: it shows a dash, and a press checks them all.\n\nWhen something is wrong, set aria-invalid and say what in the description, which turns red with the box. A required one that was left out does that by itself.\n\nWith reduced motion nothing is drawn.\n\nshadcn/ui's checkbox is the box alone, to label yourself. This one is named so that it does not overwrite that.",
    props: [
      { name: "label", type: "ReactNode", description: "What it is about. Pressing it presses the box. Required." },
      { name: "description", type: "ReactNode", description: "A quieter line under the label. It turns the colour of an error when the box is invalid." },
      { name: "indeterminate", type: "boolean", default: "false", description: "Neither checked nor not, such as all of a list that is only checked in part. Shows a dash." },
      { name: "strike", type: "boolean", default: "false", description: "Draws a line through the label once it is checked." },
      { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Called when it is checked or cleared." },
      { ...classNameProp, description: "Extra classes for the row, merged last so they win." },
      { name: "...props", type: "ComponentProps<'input'>", description: "Every other input prop, such as name, value, checked, defaultChecked, required, disabled, aria-invalid or ref, goes to the input." },
    ],
    tags: ["checkbox", "todo", "select all", "form"],
    previewHeight: 320,
  },
  {
    name: "animated-switch",
    kind: "component",
    title: "Animated Switch",
    description:
      "A switch whose thumb stretches toward where it is going while it is pressed, then springs there, and shows a ring while the change is saved.",
    category: "inputs",
    file: ui("animated-switch"),
    example: example("animated-switch"),
    whenToUse:
      "A setting that takes effect at once, alone or in a list of settings. For a choice that is sent with the rest of a form, use Animated Checkbox.\n\nIt is a real checkbox with role=\"switch\", so name, defaultChecked, reset, a ref and Space work as on any input, and so does the page before its JavaScript arrives.\n\nThe label comes first and the switch at the end, as in a list of settings. side=\"start\" turns that round, and dir=\"rtl\" mirrors it.\n\nA press anywhere on the row works, and on a touch screen the row is at least 44px tall.\n\nWhile the change is on its way to your server, set pending: a ring turns in the thumb and presses do nothing, so that one change never overtakes another. If it fails, set checked back.\n\nWith reduced motion the thumb neither stretches nor slides.\n\nshadcn/ui's switch is the switch alone, to label yourself. This one is named so that it does not overwrite that.",
    props: [
      { name: "label", type: "ReactNode", description: "What it turns on and off. Pressing it presses the switch. Required." },
      { name: "description", type: "ReactNode", description: "A quieter line under the label." },
      { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Called when it is switched on or off." },
      { name: "pending", type: "boolean", default: "false", description: "The change is being saved: a ring turns in the thumb, and presses do nothing until it ends." },
      { name: "side", type: '"end" | "start"', default: '"end"', description: "Where the switch is: after the label, as in a list of settings, or before it." },
      { name: "size", type: '"sm" | "md"', default: '"md"', description: "20 or 24px tall." },
      { ...classNameProp, description: "Extra classes for the row, merged last so they win." },
      { name: "...props", type: "ComponentProps<'input'>", description: "Every other input prop, such as name, checked, defaultChecked, disabled or ref, goes to the input." },
    ],
    tags: ["switch", "toggle", "settings", "form"],
    previewHeight: 320,
  },

  // ─── Charts and data ──────────────────────────────────────────────────────
  {
    name: "bar-chart",
    kind: "component",
    title: "Bar Chart",
    description:
      "Grouped bars, one group per period and one bar per series, that grow in once on first view, with round axis ticks, a legend, a tooltip per group and arrow keys to step through the groups.",
    category: "charts",
    file: ui("bar-chart"),
    example: example("bar-chart"),
    dependencies: ["motion"],
    whenToUse:
      "Comparing a few series across periods or categories, such as income against spending per month or sign-ups per plan per quarter. For a trend over many dates use Area Chart, for the parts of one whole use Donut Chart, and for a small trend inside a table row use Sparkline.\n\nNegative values hang below a zero line.\n\nIt needs no chart library: bars are HTML sized in percentages, so the server HTML is already right at any width, and period labels thin out on narrow screens through container queries.\n\nKeyboard users tab to the plot and step through the groups with the arrow keys, Home and End, and each group is announced; screen readers also get the numbers as a table.\n\nColours come from --chart-1 to --chart-5, with fallbacks for themes that lack them.",
    props: [
      {
        name: "data",
        type: "BarGroup[]",
        description:
          "Groups from left to right, such as months: { label, values, partial? }, where values maps each key's id to a number. Set partial on a period still under way, such as this month so far: its bars are hatched, the legend explains the hatching, and the tooltip and the table add partialLabel to its name.",
      },
      {
        name: "keys",
        type: "BarKey[]",
        description: "The bars in each group, in order: { id, label, color? }. Colours default to --chart-1, --chart-2 and on. A key missing from a group counts as 0.",
      },
      { name: "label", type: "string", description: "Accessible name of the chart, also the caption of the table screen readers get." },
      {
        name: "formatValue",
        type: "(value: number) => string",
        description: "Formats values in the tooltip, the table and on the axis. Defaults to currency, compact on the axis. Functions can only be passed from a client component; currency and locale work anywhere.",
      },
      {
        name: "height",
        type: "number",
        default: "240",
        description: "Height of the plot in px. Given more height, such as flex-1 in a taller card, the plot grows to fill it.",
      },
      { name: "currency", type: "string", default: '"USD"', description: "Currency of the default format." },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description:
          `Locale of the default format. ${localeNote}`,
      },
      {
        name: "partialLabel",
        type: "string",
        default: '"so far"',
        description: 'What a partial group is called: in the legend, and after its name in the tooltip and the table, as in "Dec, so far".',
      },
      classNameProp,
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, on the root." },
    ],
    tags: ["chart", "bar chart", "dashboard", "finance", "data"],
    previewHeight: 520,
  },
  {
    name: "donut-chart",
    kind: "component",
    title: "Donut Chart",
    description:
      "A ring of slices with small gaps that sweeps in once on first view, with the total in the hole and a legend of values and shares, where hovering or focusing a slice dims the others and shows it in the hole.",
    category: "charts",
    file: ui("donut-chart"),
    example: example("donut-chart"),
    dependencies: ["motion"],
    whenToUse:
      "Showing how one total splits into a handful of parts, such as this month's spending by category or a portfolio by asset class. Keep it to about eight slices and fold the rest into Other. To compare values across periods use Bar Chart, and for a trend over time use Area Chart.\n\nSlices too small to see are drawn at a minimum width so they stay visible, and the legend gives each exact value and share.\n\nIt needs no chart library: the ring is an SVG with a fixed viewBox and every label is HTML, so the server HTML is already right at any size.\n\nThe legend is the accessible list, one tab stop with the arrow keys between rows, and touch users tap a slice or a row.\n\nColours come from --chart-1 to --chart-5, then tints and shades of them, with fallbacks for themes that lack them.\n\nTo list the slices your own way, such as with a change against last month, set legend to false, pass active from your list's hover and focus, and hear the ring's own hover and taps through onActiveChange, as Spending Breakdown does.",
    props: [
      {
        name: "data",
        type: "Slice[]",
        description: "The parts, clockwise from 12 o'clock: { id, label, value, color? }. Zero and negative values are listed but get no slice.",
      },
      { name: "label", type: "string", description: "Accessible name of the chart." },
      { name: "centerLabel", type: "ReactNode", description: "What the hole shows while no slice is highlighted. Defaults to the formatted total." },
      {
        name: "formatValue",
        type: "(value: number) => string",
        description: "Formats values in the legend and the hole. Defaults to currency. Functions can only be passed from a client component; currency and locale work anywhere.",
      },
      { name: "size", type: "number", default: "200", description: "Width of the donut in px. It shrinks to fit a narrower container." },
      { name: "currency", type: "string", default: '"USD"', description: "Currency of the default format." },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description:
          `Locale of the default format and the shares. ${localeNote}`,
      },
      { name: "legend", type: "boolean", default: "true", description: "Show the list of slices beside the ring. Turn it off when the page lists the slices itself." },
      {
        name: "active",
        type: "string | null",
        description: "Controlled: the id of the highlighted slice, or null for none. Leave it out and the chart keeps track itself.",
      },
      {
        name: "onActiveChange",
        type: "(id: string | null) => void",
        description: "Called when hovering, focusing or tapping in the chart asks to highlight a slice, and with null when that ends.",
      },
      classNameProp,
      { name: "...props", type: "ComponentProps<'figure'>", description: "Any native figure attribute, on the root." },
    ],
    tags: ["chart", "donut chart", "pie chart", "dashboard", "finance", "data"],
    previewHeight: 420,
  },
  {
    name: "area-chart",
    kind: "component",
    title: "Area Chart",
    description:
      "A responsive chart for one or more series over time, drawn as soft areas or lines, with a crosshair tooltip that lists every series at a date, by pointer or arrow keys. It can put the period before behind the line and mark what happened on the way.",
    category: "charts",
    file: ui("area-chart"),
    example: example("area-chart"),
    dependencies: ["motion"],
    whenToUse:
      "Balances, portfolio value, revenue or usage over time, where the shape of the change matters. For a small trend in a table row or a stat card, use Sparkline; for amounts side by side by month or category, use a bar chart.\n\nAreas fill down to zero, so their axis starts at zero and compares sizes; pick variant=\"line\" for a series far from zero, such as a balance over a month, or for three or more series that would cover each other.\n\nIt renders finished on the server at any width: round value ticks, as many dates as fit without touching, no measuring first.\n\nHover or tab to it for the crosshair; arrow keys, Page Up, Page Down, Home and End move it, screen readers hear each date, and the data is also in a hidden table.\n\nValues default to compact dollars on the axis and whole dollars in the tooltip, so pass formatValue for anything that is not money.\n\nColours come from --chart-1 to --chart-5 with fallbacks for themes without them.",
    props: [
      { name: "series", type: "{ id: string; label: string; points: { date: string; value: number }[]; color?: string }[]", description: "One or more series, drawn in order. Dates are ISO strings such as 2026-11-03 or 2026-11-03T09:30, read as UTC unless they carry an offset, in any order. A series with no reading on a date skips it. color is any CSS colour and defaults to --chart-N." },
      { name: "label", type: "string", description: "What the chart shows, such as \"Portfolio value, last 12 months\". Screen readers hear it, and it captions the hidden data table." },
      { name: "variant", type: '"area" | "line"', default: '"area"', description: "Soft areas filled down to zero, with an axis that starts at zero, or lines with an axis that fits the data." },
      { name: "formatValue", type: "(value: number) => string", description: "Formats values on the axis, in the tooltip and in the table. Defaults to compact currency on the axis ($40K) and whole currency elsewhere ($41,250), or cents when the data has them." },
      { name: "formatDate", type: "(date: string) => string", description: "Formats the ISO dates on the axis, in the tooltip and in the table. Defaults to a format picked from the spacing of the dates (months, days or hours), in UTC." },
      { name: "height", type: "number", default: "240", description: "Height in px, date labels included. The legend adds to it." },
      { name: "minRange", type: "number", default: "0", description: "The least difference the height stands for, in the values' own units, so a small change looks small. Without it, lines fit the data however close together it is." },
      { name: "yAxis", type: "boolean", default: "true", description: "Value labels on the left." },
      { name: "grid", type: "boolean", default: "true", description: "Horizontal grid lines at each value label. Zero gets a stronger line." },
      { name: "legend", type: "boolean", description: "A legend above the chart. Shown by default for two or more series, or with compare." },
      {
        name: "compare",
        type: "{ label: string; points: { date: string; value: number }[] }",
        description:
          'The same measure over an earlier period, such as "The 6 months before", drawn behind the first series as a fainter dashed line. Pass its readings with their own dates: the chart moves them forward so the first lines up with its first date, and drops any past its last. The tooltip gives the earlier reading with its date and the change since then, and the screen reader table gets a column for it.',
      },
      {
        name: "annotations",
        type: "{ date: string; label: string }[]",
        description:
          "Moments marked on the first series, such as a bonus or a launch, each at the nearest date the chart shows. Each gets a ring and a dotted line down to the axis, and its words above it once the plot is 24rem wide and the one after it is far enough away. The tooltip and the screen reader table always say them. Keep them few and short.",
      },
      { name: "currency", type: "string", default: '"USD"', description: "Currency for the default value format." },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description:
          `Locale for the default value and date formats. ${localeNote} ${dateNote}`,
      },
      classNameProp,
      { name: "...props", type: "ComponentProps<'div'>", description: "Other attributes go to the root element." },
    ],
    tags: ["chart", "time series", "line chart", "dashboard", "finance"],
  },
  {
    name: "dot-chart",
    kind: "component",
    title: "Dot Chart",
    description:
      "One series over time drawn as columns of dots, taller for more. Pointing at a date turns its column solid and fades what came after, and a new range grows or shrinks every column from where it stands.",
    category: "charts",
    file: ui("dot-chart"),
    example: example("dot-chart"),
    dependencies: ["motion"],
    whenToUse:
      "The one figure a dashboard opens with, such as a balance, revenue or active users over time, where the chart should have a character of its own. For several series, values below zero, last year behind this one or marked moments use Area Chart, for periods side by side Bar Chart, and for a trend in a table row Sparkline. One per page is enough.\n\nIt shows amounts from zero in steps of one dot, so it is for the shape of a change and not for small differences.\n\nPass new points for another range, such as from a Segmented Control over it, and the columns move to them.\n\nThere are 40, 72 or 112 columns, whichever suits the width, and each shows the reading nearest its date, never an average, so with more readings than columns some are left out of the drawing. The hidden table has them all.\n\nThe server renders it finished at any width.\n\nHover or tab to it for a reading; the arrow keys, Page Up, Page Down, Home and End move it, and screen readers hear each one.\n\nWith reduced motion the columns change at once.",
    props: [
      { name: "points", type: "{ date: string; value: number }[]", description: "The readings, in any order. Dates are ISO strings such as 2026-11-03 or 2026-11-03T09:30, read as UTC unless they carry an offset. Values are 0 or more: one below zero draws no dots. Keep the array the same between renders, outside the component or in useMemo." },
      { name: "label", type: "string", description: "What the chart shows, such as \"Total cash, last 12 months\". Screen readers hear it, and it captions the hidden data table." },
      { name: "formatValue", type: "(value: number) => string", description: "Formats values on the axis, in the tooltip and in the table. Defaults to compact currency on the axis ($400K) and whole currency elsewhere ($384,000), or cents when the data has them." },
      { name: "formatDate", type: "(date: string) => string", description: "Formats the ISO dates on the axis, in the tooltip and in the table. Defaults to a format picked from the spacing of the dates (months, days or hours), in UTC." },
      { name: "height", type: "number", default: "240", description: "Height in px, date labels included, rounded down to whole dots." },
      { name: "yAxis", type: "boolean", default: "true", description: "Value labels on the left." },
      { name: "color", type: "string", default: '"var(--chart-1, var(--primary))"', description: "Any CSS colour for the dots. The column being read is always in the text colour." },
      { name: "currency", type: "string", default: '"USD"', description: "Currency for the default value format." },
      { name: "locale", type: "string", default: '"en-US"', description: `Locale for the default value and date formats. ${localeNote} ${dateNote}` },
      classNameProp,
      { name: "...props", type: "ComponentProps<'div'>", description: "Other attributes go to the root element." },
    ],
    tags: ["chart", "dot matrix", "time series", "dashboard", "finance"],
  },
  {
    name: "sparkline",
    kind: "component",
    title: "Sparkline",
    description:
      "A tiny trend line with no axes that fills the box you size it to, coloured by whether the values went up, went down or stayed flat.",
    category: "charts",
    file: ui("sparkline"),
    example: example("sparkline"),
    whenToUse:
      "Beside a number in a stat card, a table row or a watchlist, to show which way it has been going. It has no axes, hover or keyboard, so for values people need to read, use Area Chart.\n\nSize it with classes, such as h-8 w-24, or w-full in a card.\n\nThe colour follows the last value against the first: --positive for up, or --primary in a theme without it, --destructive for down and --muted-foreground for flat. Set trend when the number beside it covers another period, and color when up is bad news, such as spending.\n\nWith a label it is an image whose name says the direction in words; without one it is hidden from screen readers, so keep the number and its change in text nearby.\n\nIt uses no hooks, so it renders in React Server Components.",
    props: [
      { name: "values", type: "number[]", description: "The readings, oldest first. Values that are not finite numbers are skipped." },
      { name: "variant", type: '"line" | "area"', default: '"line"', description: "A line, or a line over a fill that fades downward." },
      { name: "trend", type: '"auto" | "up" | "down" | "flat"', default: '"auto"', description: "The direction it shows, which picks the colour and the words screen readers hear. auto compares the last value with the first." },
      { name: "color", type: "string", description: "Any CSS colour, in place of the trend's: var(--destructive) for a figure where up is bad, such as spending." },
      { name: "minRange", type: "number", default: "0", description: "The least difference the height stands for, in the values' own units, so a small change looks small. Without it, any change fills the box." },
      { name: "label", type: "string", description: "What it shows, such as \"Cash balance, last 12 weeks\". Screen readers hear it with the direction. Leave it out when the sparkline is decoration." },
      { ...classNameProp, description: "Size and extra classes, merged last so they win. Defaults to h-8 w-full." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Other attributes go to the root element." },
    ],
    tags: ["sparkline", "trend", "kpi", "dashboard", "finance"],
  },
  {
    name: "data-table",
    kind: "component",
    title: "Data Table",
    description:
      "A table of records with sortable columns, pages, loading and empty states, and rows that open, can be checked and can hold a problem to settle right under them. On narrow screens it scrolls sideways inside its own frame.",
    category: "charts",
    file: ui("data-table"),
    example: example("data-table"),
    whenToUse:
      "Records people scan, sort and open: transactions, holdings, invoices, orders, members. To compare plans feature by feature, use the Comparison Table block.\n\nIt is a real table with a caption and column and row headers, so screen readers move cell by cell and hear the headers. The caption names the table for screen readers and is not shown, so put a visible heading near it.\n\nA column with sortValue sorts from a button in its header, with aria-sort and an arrow for the direction. Its first press sorts numbers from high to low and text from A to Z, and the next press reverses it. Sorting is stable, so rows with equal values keep the order you passed. Leave it uncontrolled with defaultSort, or control it with sort and onSortChange.\n\nRows come in pages of pageSize with Previous and Next. A new page or a new sort is announced politely, and the sorted column lights up once, except with reduced motion.\n\nGive number columns align: \"end\" for end alignment and tabular figures, and hideBelow to drop a minor column on small screens. When the columns do not fit, the table scrolls sideways inside its frame, never the page.\n\npinFirstColumn keeps the first column in view, and maxHeight scrolls the rows under a header that stays put.\n\nThe first column names each row. With onRowClick its cell becomes a button. Enter on that button opens the row, and so does a click anywhere else on the row. Keep links and buttons out of that first cell.\n\nWith onSelectedChange each row also has a checkbox, the header has one for the page, Shift and a click checks every row from the one before, and what to do with them shows over the header, which moves nothing under the pointer.\n\nrenderDetail puts something under a row, such as a DataTableNotice: what is wrong, the buttons that settle it, and Undo once it is settled, so nobody leaves the table to fix one line. Keep it to the few rows that need someone, and open a panel or a page from onRowClick for the full record.\n\nWhen a button in a notice is pressed, change the notice in place and update the counts around the table from the same state. Its new text is read out and focus moves to its new button.\n\nIt sorts and pages the rows you pass, so filter them first, as with a Filter Bar over it. For thousands of rows, page on the server and pass one page at a time.",
    props: [
      { name: "columns", type: "Column<Row>[]", description: "The columns, in order. The first one names each row, so its cells are row headers." },
      { name: "rows", type: "Row[]", description: "The records. They are sorted and paged for you, so pass them already filtered." },
      { name: "getRowId", type: "(row: Row) => string", description: "A stable id for each row, used as its key." },
      { name: "caption", type: "string", description: "Names the table for screen readers. It is not shown." },
      { name: "sort", type: '{ id: string; direction: "asc" | "desc" } | null', description: "Controlled sort. null keeps the rows in the order given." },
      { name: "defaultSort", type: '{ id: string; direction: "asc" | "desc" } | null', default: "null", description: "The sort to start with when uncontrolled." },
      { name: "onSortChange", type: "(sort: DataTableSort) => void", description: "Called when a header is pressed, with the sort it asks for." },
      { name: "pageSize", type: "number", default: "10", description: "Rows per page. Previous and Next appear once there is more than one page. Infinity puts every row on one page." },
      { name: "empty", type: "ReactNode", default: '"No results."', description: "Shown in place of the rows when there are none." },
      { name: "loading", type: "boolean", default: "false", description: "Shows up to ten placeholder rows in place of the rows and marks the table busy." },
      { name: "onRowClick", type: "(row: Row) => void", description: "Opens a row. Enter on the button its first cell becomes calls it, and so does a click anywhere on the row away from other links and buttons." },
      { name: "selected", type: "string[]", default: "[]", description: "The ids of the rows that are checked." },
      { name: "onSelectedChange", type: "(ids: string[]) => void", description: "Puts a checkbox in each row, and is called with the ids of all that are checked when one changes." },
      { name: "selectedActions", type: "ReactNode", description: "What to do with the rows that are checked, such as a button. It shows over the header while there are any, with how many there are and Clear." },
      { name: "activeRowId", type: "string", description: "The id of the current row, such as the one open beside the table. It is highlighted, and brought into view, page and all, when it changes." },
      { name: "renderDetail", type: "(row: Row) => ReactNode", description: "What sits under a row, such as a DataTableNotice. Return null for a row with nothing to say." },
      { name: "expanded", type: "string[]", description: "The ids of the rows whose detail is open. Without it, every row that has a detail shows it." },
      { name: "onExpandedChange", type: "(ids: string[]) => void", description: "Puts a button that opens and closes the detail beside the name of each row that has one, and is called with the ids of all that are open. Keep them in state and pass them as expanded." },
      { name: "rowClassName", type: "(row: Row) => string | undefined", description: "Classes for a row, such as text-muted-foreground for one that no longer counts." },
      { name: "pinFirstColumn", type: "boolean", default: "false", description: "Keeps the first column in view while the table scrolls sideways." },
      { name: "maxHeight", type: "number | string", description: "Past this height the rows scroll inside the frame, under a header that stays put." },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description:
          "Locale for sorting text and for the row counts. Rows sorted by text hydrate in the server's order and then take the browser's, so a browser that sorts the locale another way causes no hydration error.",
      },
      { ...classNameProp, description: "Extra classes for the frame, merged last so they win." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any other div attribute, on the frame." },
      { name: "DataTableNotice title", type: "ReactNode", description: "What happened, in a few words, such as \"Charged twice, 4 minutes apart\"." },
      { name: "DataTableNotice description", type: "ReactNode", description: "What it means, or what comes next." },
      { name: "DataTableNotice actions", type: "ReactNode", description: "The buttons that settle it, and Undo once it is settled." },
      { name: "DataTableNotice tone", type: '"default" | "success"', default: '"default"', description: "success once it is settled: a tint of --positive, or of a green made from --destructive in a theme without it, as in Status Badge." },
      { name: "Column id", type: "string", description: "Unique among the columns. A sort names its column by this id." },
      { name: "Column header", type: "string", description: "The header text. Sort announcements name the column by it too." },
      { name: "Column cell", type: "(row: Row) => ReactNode", description: "What the column shows for a row. A browser may format a number or a date another way than the server did, so return it as plain text, or put suppressHydrationWarning on the element around it." },
      { name: "Column sortValue", type: "(row: Row) => string | number", description: "Makes the column sortable: numbers by size, text in the locale's order. Return Date.parse(date) to sort dates newest first. NaN sorts last in both directions." },
      { name: "Column align", type: '"start" | "end"', default: '"start"', description: "end lines the column up at the end with tabular figures, for numbers." },
      { name: "Column className", type: "string", description: "Classes for the column's header and body cells, such as a width or whitespace-normal." },
      { name: "Column hideBelow", type: '"sm" | "md" | "lg"', description: "Hides the column on screens narrower than this breakpoint." },
    ],
    tags: ["table", "data grid", "sort", "pagination", "selection", "bulk actions", "expandable rows", "finance", "dashboard"],
    previewHeight: 760,
  },

  // ─── Overlays ─────────────────────────────────────────────────────────────
  {
    name: "animated-tooltip",
    kind: "component",
    title: "Animated Tooltip",
    description:
      "A short label that grows out of its trigger on hover or keyboard focus, with an arrow pointing back at it, and flips to stay on screen.",
    category: "overlays",
    file: ui("animated-tooltip"),
    example: example("animated-tooltip"),
    dependencies: ["motion"],
    whenToUse:
      "Naming icon-only buttons and adding a hint or keyboard shortcut to a control. Keep it to a few words of plain text: nothing inside a tooltip can be clicked or focused, and a tap never opens it, so anything people must read or act on belongs on the page or in an Animated Popover.\n\nIt opens after a short rest on hover and at once on keyboard focus, closes on leave, blur and Escape, and screen readers hear it as the trigger's description. Moving along a row of triggers skips the delay, so a toolbar reads quickly.\n\nWrap one focusable element.\n\nNamed so it does not clash with shadcn's own tooltip.",
    props: [
      { name: "content", type: "ReactNode", description: "What the tooltip says: a few words, perhaps a shortcut. No links or buttons." },
      { name: "side", type: '"top" | "bottom" | "left" | "right"', default: '"top"', description: "Preferred side. Flips to the opposite side when there is no room." },
      { name: "delay", type: "number", default: "300", description: "Milliseconds the pointer rests on the trigger before it opens. Keyboard focus opens it at once." },
      { name: "children", type: "ReactNode", description: "One focusable element, such as an icon button. Text is wrapped in a focusable span." },
      { name: "className", type: "string", description: "Extra classes for the tooltip, merged last so they win." },
    ],
    tags: ["tooltip", "hint", "hover", "shortcut"],
    previewHeight: 260,
  },
  {
    name: "animated-popover",
    kind: "component",
    title: "Animated Popover",
    description:
      "A panel that grows out of the button that opens it, flips to stay on screen, and closes on Escape or a press outside.",
    category: "overlays",
    file: ui("animated-popover"),
    example: example("animated-popover"),
    dependencies: ["motion"],
    whenToUse:
      "A few controls or details that belong to one button and do not need a whole dialog: a time to pick, a share panel, the source behind a citation. For a word or two on hover use Animated Tooltip.\n\nIt sits in the top layer, so nothing clips it, inside a dialog too.\n\nFocus moves to the first thing in it, or to the panel itself on a touch screen, so that no keyboard comes up. Tab goes on past it and closes it, and Escape closes it and hands focus back.\n\nTo hang one panel from any element, such as the citation that was pressed, pass anchor instead of trigger: it is open while there is one, and onOpenChange(false) asks you to let go of it.\n\nFreeUI's own fields work in it. shadcn/ui's select, date picker and menus do not, so for those use Morph Dialog.\n\nNative popover and no Radix or Base UI. Named so it does not clash with shadcn's own popover.",
    props: [
      { name: "trigger", type: "ReactElement", description: "The button that opens it. It gets onClick and the aria attributes that say it opens a panel." },
      { name: "anchor", type: "Element | null", description: "Without a trigger, what the panel hangs from. It is open while there is one." },
      { name: "label", type: "string", description: "Names the panel for screen readers. Required." },
      { name: "children", type: "ReactNode | ((close: () => void) => ReactNode)", description: "What is in it. A function is handed a way to close it, which hands focus back." },
      { name: "open", type: "boolean", description: "Controlled: whether it is open." },
      { name: "defaultOpen", type: "boolean", default: "false", description: "Uncontrolled: whether it starts open." },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it opens or closes." },
      { name: "side", type: '"top" | "bottom" | "left" | "right"', default: '"bottom"', description: "Preferred side. Flips to the opposite side when there is no room." },
      { name: "align", type: '"start" | "center" | "end"', default: '"start"', description: "Which edge of the trigger it lines up with." },
      { name: "className", type: "string", description: "Extra classes for the panel, such as its width, merged last so they win. It is w-72 with p-4 by default." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, on the panel." },
    ],
    tags: ["popover", "panel", "dropdown", "menu", "floating"],
    previewHeight: 420,
  },
  {
    name: "morph-dialog",
    kind: "component",
    title: "Morph Dialog",
    description:
      "A dialog that grows out of the button that opens it and goes back into it when it closes, so people see where it came from.",
    category: "overlays",
    file: ui("morph-dialog"),
    example: example("morph-dialog"),
    dependencies: ["motion"],
    whenToUse:
      "A decision or a short task that belongs to one button: confirming, returning something with a reason, editing one record. For a few controls beside a button use Animated Popover, and for details to read with room to scroll use Animated Drawer.\n\nIn a list or a set of cards, growing out of the button and going back into it shows which one it was about, and a dialog that is closed costs no more than its button.\n\nThe page behind is out of reach, and Escape, Android's Back, Close and a press on the backdrop close it. Focus goes to the first field, or else to the dialog, and comes back to the button, or to the button of the menu it was opened from.\n\nLong content scrolls between a title and buttons that stay. On a phone it keeps 1rem from the edges and moves out of the keyboard's way.\n\nWith reduced motion it only fades.\n\nWhile a request runs, pass locked so that it cannot be closed halfway. Give children or footer a function to get a way to close it.\n\nTo open it from somewhere else, use open and onOpenChange; with no trigger it fades in.\n\nIf what is in it loads with Suspense, put a boundary inside, as it closes when one around it falls back.\n\nIt needs no Radix or Base UI. shadcn/ui's own select, date picker, menus and toasts work in it. Named so that it does not overwrite shadcn's own dialog.",
    props: [
      { name: "trigger", type: "ReactElement", description: "The button that opens it: one element, which gets onClick, an id and aria-haspopup. Leave it out to open the dialog through open." },
      { name: "title", type: "ReactNode", description: "The heading, which also names the dialog. Required." },
      { name: "description", type: "ReactNode", description: "A quieter line under the title." },
      { name: "children", type: "ReactNode | ((close: () => void) => ReactNode)", description: "What is in it. It scrolls when there is too much of it. A function is handed a way to close the dialog." },
      { name: "footer", type: "ReactNode | ((close: () => void) => ReactNode)", description: "Buttons that stay in view at the bottom. A function is handed a way to close the dialog." },
      { name: "open", type: "boolean", description: "Controlled: whether it is open." },
      { name: "defaultOpen", type: "boolean", default: "false", description: "Uncontrolled: whether it starts open." },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it opens or closes." },
      { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "24, 32 or 42rem wide, where there is room." },
      { name: "locked", type: "boolean", default: "false", description: "A request is under way: Escape, the backdrop, Close and the close it hands out do nothing until it ends." },
      { name: "className", type: "string", description: "Extra classes for the panel, such as its width, merged last so they win." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any other div attribute. They go to the dialog, which fills the screen around the panel." },
    ],
    tags: ["dialog", "modal", "confirm", "form", "popup"],
    previewHeight: 360,
  },
  {
    name: "animated-drawer",
    kind: "component",
    title: "Animated Drawer",
    description:
      "A panel that slides in from the side of a wide screen and up from the bottom of a phone, where a finger can throw it away.",
    category: "overlays",
    file: ui("animated-drawer"),
    example: example("animated-drawer"),
    dependencies: ["motion"],
    uses: ["morph-dialog"],
    whenToUse:
      "The details of one thing in a list, a longer form, filters or a cart: more than a dialog holds, without leaving the page. For a short question use Morph Dialog, and for a few controls beside a button Animated Popover.\n\nOn a wide screen it slides in from the side at full height.\n\nBelow 40rem it is a sheet at the bottom, at most 85% as tall as the screen, that a finger pulls down and throws away: by its top at any time, and by its content once that is scrolled to the top, so that scrolling and pulling never mix.\n\nA flick or a third of its height closes it, and otherwise it springs back. If something inside is dragged, such as a card on a board, give that touch-action: none.\n\nIt is built on Morph Dialog, so shadcn/ui's own select, date picker, menus and toasts work in it. Its name overwrites neither shadcn/ui's drawer nor its sheet.\n\nEscape, Android's Back, Close and a press on the backdrop close it, focus goes to the first field, or else into the drawer, and comes back to the button, and its title and buttons stay while the rest scrolls.\n\nIt stays clear of a phone's keyboard and home indicator. With reduced motion it fades.",
    props: [
      { name: "trigger", type: "ReactElement", description: "The button that opens it: one element, which gets onClick, an id and aria-haspopup. Leave it out to open the drawer through open." },
      { name: "title", type: "ReactNode", description: "The heading, which also names the drawer. Required." },
      { name: "description", type: "ReactNode", description: "A quieter line under the title." },
      { name: "children", type: "ReactNode | ((close: () => void) => ReactNode)", description: "What is in it. It scrolls when there is too much of it. A function is handed a way to close the drawer." },
      { name: "footer", type: "ReactNode | ((close: () => void) => ReactNode)", description: "Buttons that stay in view at the bottom. A function is handed a way to close the drawer." },
      { name: "open", type: "boolean", description: "Controlled: whether it is open." },
      { name: "defaultOpen", type: "boolean", default: "false", description: "Uncontrolled: whether it starts open." },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it opens or closes." },
      { name: "side", type: '"right" | "left"', default: '"right"', description: "The side of a wide screen that it slides in from." },
      { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "20, 26 or 36rem wide, on a wide screen." },
      { name: "locked", type: "boolean", default: "false", description: "A request is under way: Escape, the backdrop, Close, a finger and the close it hands out do nothing until it ends." },
      { name: "className", type: "string", description: "Extra classes for the panel, merged last so they win. A width of its own goes on a wide screen alone: sm:w-96." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any other div attribute. They go to the dialog, which fills the screen around the panel." },
    ],
    tags: ["drawer", "sheet", "bottom sheet", "side panel", "swipe"],
    previewHeight: 320,
  },
  {
    name: "toast-stack",
    kind: "component",
    title: "Toast Stack",
    description:
      "Short notifications that stack in a corner of the screen, fan out into a list on hover and close by themselves, with a button or a sideways swipe.",
    category: "overlays",
    file: ui("toast-stack"),
    example: example("toast-stack"),
    dependencies: ["motion"],
    whenToUse:
      "Brief feedback after something the person did: copied, saved, published, failed, with an Undo when the action can be reversed. When the feedback belongs on the button that was pressed, Async Button or Copy Button shows it in place.\n\nRender one Toaster near the root of the app, then call toast() from any event handler, even outside React.\n\nA toast closes by itself after four seconds, or ten when it has an action such as Undo, and the time stops while the pointer or the keyboard focus is on the stack. So anything that needs a decision or must not be missed belongs in a Morph Dialog or inline on the page.\n\nErrors are announced with role=\"alert\", everything else politely.\n\nNamed so it does not clash with shadcn's toast and sonner.",
    props: [
      { name: "position", type: '"bottom-right" | "bottom-center" | "top-right" | "top-center"', default: '"bottom-right"', description: "Toaster: the corner the toasts stack in." },
      { name: "hotkey", type: "boolean", default: "true", description: "Toaster: Alt+T moves focus to the newest toast, which opens the stack and pauses it, so keyboard users can reach its buttons." },
      { name: "className", type: "string", description: "Toaster: extra classes for the fixed container, merged last so they win." },
      { name: "toast(message, options?)", type: "(message: ReactNode, options?: ToastOptions) => number", description: "Shows a toast and returns its id. Call it from anywhere once a Toaster is on the page." },
      { name: "options.description", type: "ReactNode", description: "A second, quieter line under the message." },
      { name: "options.type", type: '"default" | "success" | "error"', default: '"default"', description: "Adds a check or a warning icon. Errors are announced with role=\"alert\"." },
      { name: "options.duration", type: "number", default: "4000, or 10000 with an action", description: "Milliseconds before the toast closes by itself. Infinity keeps it until dismissed. Timers pause while the stack is open." },
      { name: "options.action", type: "{ label: ReactNode; onClick: () => void }", description: "A button such as Undo. A toast with one stays ten seconds by default, so there is time to reach it, and closes after onClick runs." },
      { name: "toast.dismiss(id?)", type: "(id?: number) => void", description: "Closes one toast, or every toast when called without an id." },
    ],
    tags: ["toast", "notification", "snackbar", "feedback"],
    previewHeight: 260,
  },
  {
    name: "command-palette",
    kind: "component",
    title: "Command Palette",
    description:
      "A search dialog, opened with ⌘K or Ctrl+K, that ranks pages and actions as you type and goes to the page or runs the action you pick.",
    category: "overlays",
    file: ui("command-palette"),
    example: example("command-palette"),
    whenToUse:
      "Apps and docs sites with more pages and actions than a header or sidebar can show. A palette suits people who know the name of what they want, because a few letters and Enter are faster than opening menus. With only a handful of pages, visible links are quicker. Keep the main links visible even with a palette. To run an action with a key of its own, use Hotkeys.\n\nPut CommandPaletteTrigger inside it as children, for example in the header. The trigger shows ⌘K or Ctrl K for the platform and opens the palette.\n\nItems with an href are real links, so a modifier click opens a new tab. Enter and a plain click call onNavigate, which defaults to a full page load with window.location.assign. In Next.js, pass onNavigate={(href) => router.push(href)} to navigate on the client. Items with onSelect run an action instead.\n\nshadcn/ui's command is the cmdk list that you place in your own dialog. This one comes assembled: a native dialog with its shortcut, a trigger, ranking by label, keywords and description, grouped results, and a result count for screen readers, with no cmdk or Radix package. Named so it does not clash with shadcn's own command.",
    props: [
      { name: "items", type: "{ label: string; href?: string; onSelect?: () => void; group?: string; description?: string; keywords?: string; icon?: ReactNode; shortcut?: string }[]", description: "What the palette lists. Items that share a group sit under its heading. href makes an item a link, onSelect runs an action, keywords match without being shown, and shortcut is shown but not bound." },
      { name: "open", type: "boolean", description: "Controlled open state." },
      { name: "defaultOpen", type: "boolean", default: "false", description: "Open on first render when uncontrolled." },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when the palette opens or closes, by any means." },
      { name: "hotkey", type: "boolean", default: "true", description: "⌘K or Ctrl+K toggles the palette, and / opens it when focus is not in a text field. A keydown handler that called preventDefault first, such as an editor's own ⌘K, keeps the key." },
      { name: "placeholder", type: "string", default: '"Type a command or search…"', description: "Placeholder and accessible name of the search input." },
      { name: "emptyMessage", type: "ReactNode", default: '"No results found."', description: "Shown when nothing matches." },
      { name: "onNavigate", type: "(href: string) => void", default: "window.location.assign", description: "Called with an item's href on Enter or a plain click. Pass the router's push in client-routed apps." },
      { name: "children", type: "ReactNode", description: "Where the trigger goes. A CommandPaletteTrigger anywhere inside opens this palette." },
      { ...classNameProp, description: "Extra classes for the dialog panel, merged last so they win." },
      { name: "...props", type: "ComponentProps<'dialog'>", description: "Other dialog attributes, such as aria-label (default \"Command palette\"), go to the dialog." },
      { name: "Trigger label", type: "ReactNode", default: '"Search"', description: "CommandPaletteTrigger: the visible text. The shortcut beside it is chosen for the platform after mount and hidden on touch screens. Other button props go to the button." },
    ],
    tags: ["command", "search", "cmdk", "shortcut", "dialog"],
    previewHeight: 260,
  },

  // ─── Feedback ─────────────────────────────────────────────────────────────
  {
    name: "status-badge",
    kind: "component",
    title: "Status Badge",
    description:
      "How something is going, in a word with a mark. Each tone has a mark of its own shape, and when the status changes the badge glides from one word to the next.",
    category: "feedback",
    file: ui("status-badge"),
    example: example("status-badge"),
    dependencies: ["motion"],
    whenToUse:
      "The state of one thing in a list or at the head of its page: a draft in review, a payment that failed, a build that is running. shadcn's Badge is a plain label with no states: use that for a category or a count.\n\nThere are five tones, each with a mark of another shape, an empty ring, a dot, a tick, a triangle and a cross, so it reads without colour. Map your states onto them and keep the word to one or two.\n\nWhen the word or the tone changes, the old word rolls away and the badge grows or shrinks to the new one. live makes the mark breathe, for what is happening now.\n\nGreen and amber are the theme's red, turned, unless it names --positive and --warning.",
    props: [
      { name: "children", type: "string", description: "What it is, in a word or two, such as \"In review\"." },
      { name: "tone", type: '"neutral" | "info" | "success" | "warning" | "danger"', default: '"neutral"', description: "How it is going. It sets the colour and the shape of the mark." },
      { name: "mark", type: "boolean", default: "true", description: "The mark before the word. Without it only the colour tells the tones apart, so leave it on for anything people act on." },
      { name: "live", type: "boolean", default: "false", description: "It is happening now: the mark breathes, except with reduced motion." },
      { name: "size", type: '"sm" | "md"', default: '"md"', description: "20px or 24px tall." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'span'>", description: "Any native span attribute." },
    ],
    tags: ["badge", "status", "tag", "pill", "label", "state"],
  },
  {
    name: "receipt-printer",
    kind: "component",
    title: "Receipt Printer",
    description: "A receipt that prints out of a slot line by line, and tears off when it is pulled.",
    category: "feedback",
    file: ui("receipt-printer"),
    example: example("receipt-printer"),
    dependencies: ["motion"],
    whenToUse:
      "The moment after a purchase, a booking or a donation, where the summary of what happened is worth a second of attention. For an invoice people work with, or more than about eight lines, use Data Table.\n\nIt prints once, the first time it is seen; hold it back with ready while the payment goes through.\n\nPull the paper, or press the button under it, to tear it off; onTear can offer the PDF. The text is on the page from the start for screen readers and never leaves it, so tearing loses nothing.\n\nValues come already formatted. Change the key to print again.\n\nReduced motion shows the whole receipt at once.",
    props: [
      { name: "heading", type: "ReactNode", description: "The top of the receipt: who it is from, and the date or order number." },
      { name: "lines", type: "{ id: string; label: ReactNode; value: ReactNode; detail?: ReactNode }[]", description: "One row each, with the figure at the end and an optional smaller second line." },
      { name: "total", type: "{ label: ReactNode; value: ReactNode }", description: "The last line, in bold under a rule." },
      { name: "footer", type: "ReactNode", description: "The foot of the receipt, such as a thank-you or a barcode." },
      { name: "ready", type: "boolean", default: "true", description: "Holds the paper back until it is true." },
      { name: "tearLabel", type: "string | null", default: '"Tear off"', description: "The word on the button that tears the receipt off. null leaves the button out." },
      { name: "onTear", type: "() => void", description: "Called once the receipt is torn off." },
      classNameProp,
    ],
    tags: ["receipt", "payment", "order", "confirmation", "print", "tear"],
  },
  {
    name: "auto-skeleton",
    kind: "component",
    title: "Auto Skeleton",
    description:
      "A loading state drawn from the thing that is loading: each line of its text becomes a bar and each picture and button a block, right where they will be.",
    category: "feedback",
    file: ui("auto-skeleton"),
    example: example("auto-skeleton"),
    whenToUse:
      "Cards, lists and panels whose data takes a moment. Do not use it for what takes under half a second, which only flickers. Data Table has its own placeholder rows, through its loading prop.\n\nWrap what will be there, filled with sample data about as long as the real thing, and pass loading. There is no second layout to draw and to keep in step, which is what a set of Skeleton boxes is.\n\nPictures, icons, buttons and fields become blocks, with the corners they have, and every line of text a bar. Backgrounds and borders stay, so a card keeps its frame. Put data-bone on anything else that should be one block.\n\nUntil it has loaded it is inert, and screen readers hear the label once.\n\nOne sheen passes over all of it, except with reduced motion.",
    props: [
      { name: "loading", type: "boolean", description: "Whether the skeleton shows. When it turns false, the thing itself fades in." },
      { name: "children", type: "ReactNode", description: "The thing itself. While it loads, give it sample data, such as person ?? SAMPLE." },
      { name: "label", type: "string", default: '"Loading"', description: "What screen readers hear meanwhile." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, on the element around it." },
    ],
    tags: ["skeleton", "loading", "placeholder", "shimmer"],
    previewHeight: 520,
  },

  // ─── Layout ───────────────────────────────────────────────────────────────
  {
    name: "marquee",
    kind: "motion",
    title: "Marquee",
    description: "An endless, seamless loop of content that scrolls horizontally or vertically.",
    category: "loops",
    file: ui("marquee"),
    example: example("marquee"),
    whenToUse:
      "Logo clouds, testimonial walls and tag strips. Duplicated copies are hidden from screen readers and keyboard focus. CSS-only; pauses for reduced motion.",
    props: [
      { name: "reverse", type: "boolean", default: "false", description: "Scroll the other way." },
      { name: "pauseOnHover", type: "boolean", default: "false", description: "Pause while hovered." },
      { name: "vertical", type: "boolean", default: "false", description: "Scroll vertically." },
      { name: "repeat", type: "number", default: "4", description: "Copies of the children. Raise it for short content." },
      { name: "duration", type: "number", default: "40", description: "Seconds per loop." },
      { name: "gap", type: "string", default: '"1rem"', description: "Space between items, any CSS length." },
      { name: "fade", type: "boolean", default: "true", description: "Fade the edges into the background." },
      classNameProp,
    ],
    tags: ["logos", "loop", "css-only"],
    previewHeight: 260,
  },
  {
    name: "orbit",
    kind: "motion",
    title: "Orbit",
    description: "Logos, avatars or icons circling a centre on one or more rings at a steady pace, staying upright as they go.",
    category: "loops",
    file: ui("orbit"),
    example: example("orbit"),
    whenToUse:
      "An integrations or team section where the point is that many things connect to one: your logo in the centre, the tools or people around it. Keep to two rings and about a dozen items. For a row of logos, use Marquee.\n\nPut OrbitRing children inside Orbit, one per ring, and anything else, such as a logo, in the centre. Items on a ring are spaced evenly; rings can turn at different speeds and directions.\n\nOrbit is a square that fills its width up to max-w-80, and ring radii are shares of it, so it scales down on small screens; size it with className, such as max-w-md.\n\nEvery ring pauses while the pointer is over the orbit or focus is inside it, so links on it can be clicked. Reduced motion holds the items still, evenly spaced on their rings.\n\nGive logos alt text or a label, or hide decorative ones from screen readers.\n\nCSS only, so it works in Server Components.",
    props: [
      { name: "pauseOnHover", type: "boolean", default: "true", description: "Stop every ring while the pointer is over the orbit or focus is inside it." },
      { name: "OrbitRing radius", type: "number", default: "0.75", description: "Radius as a share of half the orbit's width. 1 touches the edge." },
      { name: "OrbitRing duration", type: "number", default: "40", description: "Seconds for one full turn." },
      { name: "OrbitRing reverse", type: "boolean", default: "false", description: "Turn anticlockwise." },
      { name: "OrbitRing startAngle", type: "number", default: "0", description: "Degrees clockwise from the top where the first item sits." },
      { name: "OrbitRing path", type: "boolean", default: "true", description: "Draw the ring as a hairline circle." },
      classNameProp,
    ],
    tags: ["integrations", "logos", "avatars", "loop", "css-only"],
    previewHeight: 340,
  },
  {
    name: "float",
    kind: "motion",
    title: "Float",
    description: "A wrapper that makes its content bob gently up and down, and tilt a degree if asked.",
    category: "loops",
    file: ui("float"),
    example: example("float"),
    whenToUse:
      "To give a still hero scene a little life: a product shot, floating cards or a sticker beside the headline. Use it on two or three things per page at most, never on text people read or on controls people click. For movement that follows the scroll, use Parallax.\n\nGive several floats different delays so they fall out of step; the delay shifts the cycle rather than waiting, so all of them move from the first frame.\n\nThe animation moves transform only, so Tailwind translate and rotate classes on the same element still apply. Float is a block-level div; add inline-block or w-fit to wrap inline content.\n\nReduced motion holds the content where the layout put it.\n\nCSS only, so it works in Server Components.",
    props: [
      { name: "distance", type: "number", default: "6", description: "Pixels the content rises at the top of each bob." },
      { name: "rotate", type: "number", default: "0", description: "Degrees it tilts at the top of each bob." },
      { name: "duration", type: "number", default: "5", description: "Seconds for one bob, up and back down." },
      { name: "delay", type: "number", default: "0", description: "Seconds into the cycle it starts, so several floats fall out of step." },
      classNameProp,
    ],
    tags: ["hero", "idle", "loop", "css-only"],
  },
  {
    name: "pulse-ring",
    kind: "motion",
    title: "Pulse Ring",
    description: "A dot with rings that grow out of it and fade, for a live badge, a recording light or a place on a map.",
    category: "loops",
    file: ui("pulse-ring"),
    example: example("pulse-ring"),
    whenToUse:
      "To mark something happening right now: a live stream, a call that is recording, a person's location or a new item on a map. Use one or two per screen: many pulsing dots compete for attention. For a status that is not live, such as Paid or Draft, use Status Badge.\n\nColour it with a theme token, such as var(--destructive) for live or recording. The box is the size of the dot and the rings spill out of it, so leave room around it.\n\nWithout a label it is hidden from screen readers, so put the meaning in nearby text, such as Live; with a label it is read as an image with that name.\n\nReduced motion holds the rings still as a fading set of circles. CSS only, so it works in Server Components.",
    props: [
      { name: "size", type: "string", default: '"0.625rem"', description: "Diameter of the centre dot, any CSS length." },
      { name: "count", type: "number", default: "2", description: "Rings in flight at once." },
      { name: "color", type: "string", default: '"var(--primary)"', description: "Colour of the dot and rings, ideally a theme token." },
      { name: "spread", type: "number", default: "3", description: "How many times the dot's size a ring grows to." },
      { name: "duration", type: "number", default: "2.4", description: "Seconds for one ring to grow and fade." },
      { name: "label", type: "string", description: "What it means, for screen readers. Without it the marker is hidden from them." },
      classNameProp,
    ],
    tags: ["live", "recording", "map", "status", "loop", "css-only"],
  },
  {
    name: "velocity-marquee",
    kind: "motion",
    title: "Velocity Marquee",
    description: "A marquee row whose pace follows the scroll: faster as the page scrolls down, backwards on a quick scroll up, then back to a steady drift.",
    category: "loops",
    file: ui("velocity-marquee"),
    example: example("velocity-marquee"),
    dependencies: ["motion"],
    whenToUse:
      "A large line of words or logos between sections of a marketing page, where tying it to the scroll makes the page feel responsive. It needs JavaScript on every frame; for a steady loop, such as a logo cloud or testimonials, or inside a Server Component, use Marquee, which is CSS only.\n\nScrolling down speeds the row along its own direction; a quick scroll up slows it and turns it around; a spring brings it back to speed when the scrolling stops, and the pace is capped so a hard fling never blurs it.\n\nTo follow a scrolling element instead of the page, pass its ref as container.\n\nRows off-screen skip their frames, and a row holds still while hovered or while something in it has focus.\n\nDuplicated copies are hidden from screen readers and keyboard focus. Reduced motion holds the row still.",
    props: [
      { name: "speed", type: "number", default: "40", description: "Pixels per second while the page is still." },
      { name: "reverse", type: "boolean", default: "false", description: "Drift to the right. Scrolling down then speeds it to the right." },
      { name: "sensitivity", type: "number", default: "0.15", description: "Pixels per second added per pixel per second of scrolling." },
      { name: "container", type: "RefObject<HTMLElement | null>", description: "A scrolling element to follow instead of the page." },
      { name: "repeat", type: "number", default: "4", description: "Copies of the children. Raise it for short content." },
      { name: "gap", type: "string", default: '"2rem"', description: "Space between items, any CSS length." },
      { name: "fade", type: "boolean", default: "true", description: "Fade the edges into the background." },
      classNameProp,
    ],
    tags: ["scroll", "velocity", "marquee", "loop"],
    previewHeight: 400,
  },
  {
    name: "loader",
    kind: "motion",
    title: "Loader",
    description: "A small loading indicator in four shapes, dots, bars, a ring or a pulse, sized by the font size and drawn in the text colour.",
    category: "loops",
    file: ui("loader"),
    example: example("loader"),
    whenToUse:
      "Short waits whose length is unknown: inside a button while it saves, next to a list that is fetching, or in an empty panel. For content whose shape is known, a skeleton reads better; for a wait with a known length, show progress; for a button that saves, Async Button already has one.\n\nIt is 1em square in currentColor, so text-sm or text-3xl and text-muted-foreground size and colour it.\n\nIt has role status and a screen-reader label, Loading by default; name the task when it helps, such as Publishing the plan.\n\nReduced motion swaps the movement for a slow fade. CSS only, so it works in Server Components.",
    props: [
      { name: "variant", type: '"dots" | "bars" | "ring" | "pulse"', default: '"dots"', description: "The shape of the indicator." },
      { name: "label", type: "string", default: '"Loading"', description: "What is loading, for screen readers." },
      classNameProp,
    ],
    tags: ["loading", "spinner", "status", "loop", "css-only"],
  },
  {
    name: "animated-accordion",
    kind: "component",
    title: "Animated Accordion",
    description:
      "Questions or sections that expand in place: the height glides open, the plus turns into a minus, and arrow keys move between headings.",
    category: "layout",
    file: ui("animated-accordion"),
    example: example("animated-accordion"),
    dependencies: ["motion"],
    whenToUse:
      "FAQs, settings groups and long feature lists where people scan the headings and open only what they need. Under three items, plain text reads better. Closed answers stay in the HTML, so search engines still see them. Compose AnimatedAccordionItem, AnimatedAccordionTrigger and AnimatedAccordionContent inside it. Named so it does not clash with shadcn's own accordion.",
    props: [
      { name: "type", type: '"single" | "multiple"', default: '"single"', description: "Keep at most one item open, or let any number stay open." },
      { name: "value", type: "string[]", description: "Controlled list of open item values." },
      { name: "defaultValue", type: "string[]", default: "[]", description: "Items open on first render when uncontrolled." },
      { name: "onValueChange", type: "(value: string[]) => void", description: "Called with the open item values after each change." },
      { name: "variant", type: '"lines" | "cards"', default: '"lines"', description: "Hairline rows, or one card per item." },
      { name: "Item value", type: "string", description: "Required on AnimatedAccordionItem. Unique within the accordion." },
      { name: "Trigger headingLevel", type: "2 | 3 | 4 | 5 | 6", default: "3", description: "Heading level wrapping each trigger button." },
      classNameProp,
    ],
    tags: ["faq", "disclosure", "collapsible"],
    previewHeight: 380,
  },
  {
    name: "split-view",
    kind: "component",
    title: "Split View",
    description:
      "A list beside what is open in it, as in a mail app, with an edge to drag. On a phone one of the two shows at a time, and it slides between them.",
    category: "layout",
    file: ui("split-view"),
    example: example("split-view"),
    dependencies: ["motion"],
    whenToUse:
      "Choosing from a list and reading what is chosen: an inbox, a queue to review, support tickets, settings. shadcn/ui's Resizable divides a screen into any number of panes, with a package that does that, and leaves them side by side on a phone; this is for two, and becomes one. For something that opens over the page and is closed again, use Morph Dialog or Animated Drawer.\n\nKeep which one is open in your own state, and set open once something is chosen: on a phone it says that the detail is the one to show.\n\nIt goes by the width of its own box rather than the window's, and by CSS alone, so it is right in the static HTML and nothing moves as the page loads. From 42rem the two are side by side.\n\nThe edge between them can be dragged, or moved with the left and right arrow keys, Home and End, and a double click puts it back where it began.\n\nUnder 42rem, as on a phone, one shows at a time. Opening slides to the detail and takes focus there. Back, or a swipe from the edge, slides to the list, scrolled as it was, with focus on what was used last in it. The side that is away is out of reach of the keyboard and of screen readers.\n\nIt fills its parent, so give that a height, and each side scrolls by itself. Give what you pass as detail a key, such as the id of what is open, and each starts at its top.\n\nEach side is a CSS container, so what is in it can go by the side's own width. Classes with @2xl/split: apply only where the two are side by side, such as the one that marks the row that is open.",
    props: [
      { name: "list", type: "ReactNode", description: "What there is to open, such as the messages in an inbox." },
      {
        name: "detail",
        type: "ReactNode",
        description: "What is open. Give it a key, and each starts at its top.",
      },
      {
        name: "open",
        type: "boolean",
        description: "On a phone, whether the detail is the one showing. Side by side, both show whatever it is. Required.",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "Called with false when someone goes back to the list, with the button or a swipe. Required.",
      },
      { name: "backLabel", type: "string", default: '"Back"', description: "On a phone, the button that goes back to the list." },
      { name: "listLabel", type: "string", default: '"List"', description: "Names the list for screen readers." },
      { name: "detailLabel", type: "string", default: '"Details"', description: "Names the detail for screen readers." },
      {
        name: "defaultSize",
        type: "number",
        default: "360",
        description: "Width of the list side by side, in px, until someone drags its edge.",
      },
      { name: "minSize", type: "number", default: "260", description: "The narrowest the list can be dragged, in px." },
      {
        name: "maxSize",
        type: "number",
        default: "560",
        description: "The widest the list can be dragged, in px. The detail always keeps 288.",
      },
      { name: "resizable", type: "boolean", default: "true", description: "Whether the edge between the two can be dragged." },
      { ...classNameProp, description: "Extra classes for the box, such as a background, merged last so they win." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any other div attribute." },
    ],
    tags: ["split", "master-detail", "resizable", "panes", "layout", "inbox"],
    previewHeight: 560,
  },

  // ─── Media ────────────────────────────────────────────────────────────────
  {
    name: "photo",
    kind: "component",
    title: "Photo",
    description:
      "A photo that fills its box, with a night version for dark mode and a tall crop for phones, that never shows a broken image.",
    category: "media",
    file: ui("photo"),
    example: example("photo"),
    whenToUse:
      "Any photo that fills a box of its own size, such as a hero, a card or a tile, where an img would need object-fit and a fallback. For photos people page through or open larger, use Bento Gallery.\n\nPass night for a version shot in the evening, which dark mode shows in place of the day photo: a photo made darker is not the same, and reads as a mistake. Pass portrait for a tall crop on phones, below 640px wide.\n\nOnly the version on screen is downloaded, and one that fails to load leaves the muted fill.\n\nGive the box its size with classes, such as aspect-[4/3] or absolute inset-0, and set position to the point that should stay in frame when it crops.\n\nWith alt it is announced as an image; without, it is decoration, which suits a photo beside words that say the same.\n\nPass priority to the one photo on the first screen.\n\nWorks in Server Components.",
    props: [
      { name: "photo", type: "{ src: string; night?: string; portrait?: string; alt?: string; position?: string }", description: "The photo, its night and phone versions, what it shows, and the point to keep in frame as background-position." },
      { name: "priority", type: "boolean", default: "false", description: "Loads the photo with high priority before the stylesheet asks for it. For the one photo on the first screen." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute." },
    ],
    tags: ["image", "photo", "dark mode", "responsive", "background"],
  },
  // ─── AI ───────────────────────────────────────────────────────────────────
  {
    name: "streaming-text",
    kind: "component",
    title: "Streaming Text",
    description:
      "Renders an AI answer as it streams in: each new chunk fades in after the text already shown, with light Markdown and a caret while more is coming.",
    category: "ai",
    file: ui("streaming-text"),
    example: example("streaming-text"),
    whenToUse:
      "Chat replies and AI answers that arrive in chunks. No links, headings or tables: use a full Markdown renderer for documents.\n\nPass everything received so far as text and keep streaming true until the stream ends; only the appended part animates, and replaced text renders without animation.\n\nIf Stop cuts the reply short, set stopped instead, so bold or code left open keeps its look. A finished reply renders as written, so an unmatched ** or backtick shows as text.\n\nIt understands paragraphs, line breaks, bullet and numbered lists, inline code, bold and fenced code blocks, and renders everything as text, so model output cannot inject HTML.\n\nTo turn citation markers such as [2] into links to sources, pass renderCitation, as AI Answer does.\n\nIt has no live region; announce the start and end of an answer from the parent.",
    props: [
      { name: "text", type: "string", description: "Everything received so far. Append each chunk to it; only the new part fades in." },
      { name: "streaming", type: "boolean", default: "false", description: "More text may still come. Shows a caret after the last character and sets aria-busy." },
      {
        name: "stopped",
        type: "boolean",
        default: "false",
        description:
          "The reply was cut off before it finished, as by a Stop button. It keeps the look it had while streaming, so bold or code left open still shows as bold or code, not as ** or a backtick. Without it, a finished reply renders as written.",
      },
      {
        name: "renderCitation",
        type: "(id: string) => ReactNode",
        description:
          "Renders each citation marker such as [2] outside code, given the number inside it, for example as a link to the source. While streaming, a marker appears only once its closing bracket arrives. Without it, markers stay plain text.",
      },
      classNameProp,
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute." },
    ],
    tags: ["ai", "chat", "markdown", "streaming"],
    previewHeight: 400,
  },
  {
    name: "model-picker",
    kind: "component",
    title: "Model Picker",
    description:
      "A compact button that names the AI model answering and opens a list of models, each with a short description and an optional badge, with a check on the chosen one.",
    category: "ai",
    file: ui("model-picker"),
    example: example("model-picker"),
    dependencies: ["motion"],
    whenToUse:
      "Choosing which AI model answers, in a chat composer's toolbar or a settings row. For two to five options that switch a view in place, use Segmented Control; to search pages and actions, use Command Palette.\n\nThe list grows out of the button, opens above it when there is no room below (as at the bottom of a chat screen), and sits in the top layer, so no overflow container or modal dialog clips it.\n\nArrows, Home, End and typing a name move through it, Enter or Space chooses, Escape and Tab close, and focus returns to the button.\n\nWorks controlled or uncontrolled.",
    props: [
      {
        name: "models",
        type: "{ id: string; name: string; description?: string; badge?: string }[]",
        description: "The models, in list order. `description` is a muted line under the name; `badge` is a small pill after it.",
      },
      { name: "value", type: "string", description: "Controlled: the id of the chosen model." },
      { name: "defaultValue", type: "string", description: "Uncontrolled: the model chosen at first. Defaults to the first model." },
      { name: "onValueChange", type: "(id: string) => void", description: "Called with the id of a newly chosen model." },
      { name: "label", type: "string", default: '"Model"', description: "Accessible name of the button and its list. The button reads as \"Model: Kite\"." },
      { name: "disabled", type: "boolean", default: "false", description: "Stops the list from opening." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'button'>", description: "Any other button attribute, on the trigger." },
    ],
    tags: ["ai", "select", "dropdown", "listbox", "llm"],
    previewHeight: 380,
  },
  {
    name: "voice-orb",
    kind: "component",
    title: "Voice Orb",
    description:
      "A glowing orb in the theme's colours that shows what a voice assistant is doing: it breathes when idle, swells and sends out rings when listening, swirls inside an orbiting arc when thinking, and pulses when speaking.",
    category: "ai",
    file: ui("voice-orb"),
    example: example("voice-orb"),
    whenToUse:
      "The presence of a voice assistant: voice mode in a chat app, a call with an AI agent, the open state of a dictation button. For progress on an ordinary click, use Async Button.\n\nPass state from your speech pipeline, and level from an AnalyserNode on the microphone while listening or on the reply audio while speaking. The orb eases between values, so a level updated every frame or every 100 ms looks smooth. Without level it moves gently on its own.\n\nA new state blends in rather than jumping.\n\nIt is role=\"img\" with a label that names the state. The label follows the state but is not announced. If people need to hear state changes, show the state as text in a polite live region, and pass aria-hidden to the orb when visible text already says the state.\n\nVisitors who prefer reduced motion see a still orb whose colour and ring show the state.\n\nCSS-only, so it works in Server Components.",
    props: [
      { name: "state", type: '"idle" | "listening" | "thinking" | "speaking"', description: "What the assistant is doing. A new state blends in over about 0.7 s." },
      { name: "level", type: "number", description: "Loudness of the voice being heard or spoken, from 0 to 1. Drives the swell while listening and the pulse while speaking. Leave it out and the orb moves gently on its own." },
      { name: "size", type: "number", default: "160", description: "Diameter of the orb in px. The glow and the listening rings reach up to about half of size past each edge, so leave that much room around it." },
      { name: "label", type: "string", description: 'What screen readers hear. Defaults to the state, such as "Assistant is listening".' },
      classNameProp,
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, such as aria-hidden when visible text already says the state." },
    ],
    tags: ["voice", "assistant", "audio", "speech", "css-only"],
    previewHeight: 440,
  },
  {
    name: "text-diff",
    kind: "component",
    title: "Text Diff",
    description:
      "What changed between two versions of a text, in one text or side by side, with a way to accept or reject each change.",
    category: "ai",
    file: ui("text-diff"),
    example: example("text-diff"),
    dependencies: ["motion"],
    whenToUse:
      "Reviewing what an AI or a colleague did to some writing: a rewritten announcement, an edited reply, the next version of a policy. It is for prose, so for code use a diff made for code.\n\nWhat goes is struck through and what comes is underlined, so nothing rests on colour alone.\n\nA change is what a person would call one. Changes with only a space or a comma between them are joined, and a sentence of which little is left is shown whole. Chinese, Japanese and Thai go a character at a time. How many spaces there are does not count as a change, and neither do curly quotes.\n\nPass onResolve to let people take each change or leave it. Accept and Reject show beside a change on hover, on focus and on a tap. Buttons above accept or reject all that are left.\n\nTab goes from change to change, A, Enter or Space accepts, R, Delete or Backspace rejects, and the next change gets focus.\n\nonResolve gets the text as it stands, which the app can keep and pass back as before. Without it the changes only show.\n\nIt has no frame and no height of its own, so put it in a card, a dialog or a pane. With mode=\"split\" the two texts are side by side with their paragraphs level, and one under the other in a box narrower than 36rem, as on a phone.\n\nComparing 3,000 characters takes a few milliseconds, or about 20 in Chinese.\n\nWith reduced motion a change closes up at once.\n\nIf your theme defines --positive, such as a green, what is added takes it.",
    props: [
      { name: "before", type: "string", description: "The text as it was. A blank line begins a paragraph." },
      { name: "after", type: "string", description: "The text as it would become. When either changes, changes that were not there before fade in." },
      { name: "mode", type: '"inline" | "split"', default: '"inline"', description: "Both in one text, or side by side." },
      {
        name: "granularity",
        type: '"word" | "sentence"',
        default: '"word"',
        description: "What a change is made of: words, or whole sentences, where a rewrite is easier to read as the old sentence and the new one.",
      },
      {
        name: "onResolve",
        type: "(text: string, left: number) => void",
        description: "Adds Accept and Reject. Called after each, with the text as it stands, in which what is undecided is as it was before, and with how many changes are left.",
      },
      { ...classNameProp, description: "Extra classes for the root, merged last so they win. The text takes its size from around it." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, on the root." },
    ],
    tags: ["ai", "diff", "compare", "review", "rewrite", "track changes"],
    previewHeight: 440,
  },
  {
    name: "citation-editor",
    kind: "component",
    title: "Citation Editor",
    description:
      "A draft in which every sentence carries the sources it rests on, sentences that need one say so, and any sentence can be rewritten where it stands.",
    category: "ai",
    file: ui("citation-editor"),
    example: example("citation-editor"),
    dependencies: ["motion"],
    uses: ["animated-popover"],
    whenToUse:
      "Checking what an AI wrote before it goes out: an article, a reply or a report in which every claim needs a source. For an answer that streams in with its sources use AI Answer, and for what changed between two versions Text Diff.\n\nPass the draft sentence by sentence, each with the ids of its sources. The sentences run on as prose, with small numbered marks, numbered as the text comes to them.\n\nA mark opens its source: the title, the words quoted, a line such as who checked it, and a link.\n\nA sentence with an issue gets a wavy underline and says in words what is wrong, and a line over the draft counts them, with buttons to the previous and the next.\n\nPass onSentencesChange to make the draft editable. Without onSentencesChange it is for reading, and only the marks open.\n\nPress a sentence, or Enter when it has focus, to rewrite it. Enter or leaving it saves, Escape puts it back, and emptying it deletes it. A bar under it adds a source, from a list to search, or deletes it.\n\nTab stops at the draft once. From there Up and Down go from sentence to sentence, and Left and Right to the marks of one.\n\nAdding a source settles an issue, and taking the last one away flags the sentence. The app has the last word: it can check the sentences it is handed and set their issues before it passes them back.\n\nOnly the sentence that changes renders, so a hundred stay quick.\n\nIt has no frame and no height of its own. It goes by the width of its box, from 320px, and scrolls where a parent gives it a height.\n\nOn a phone a tap edits a sentence and brings up the keyboard.\n\nIf your theme defines --warning, such as an amber, sentences with an issue take it.",
    props: [
      { name: "title", type: "ReactNode", description: "Heading over the draft, which also names the section for screen readers." },
      {
        name: "sentences",
        type: "{ id: string; text: string; sources?: string[]; issue?: string; paragraph?: boolean }[]",
        description:
          "The draft, sentence by sentence, with stable ids. sources are the ids of what it cites, in order. issue says what is wrong in a few words, such as \"Needs a source\". paragraph begins a new one.",
      },
      {
        name: "sources",
        type: "{ id: string; title: string; quote?: string; url?: string; meta?: string }[]",
        description:
          "Everything there is to cite, which is also the list to choose from. quote is the words that bear a sentence out, and meta a quieter line, such as \"Checked by Hana Kim, valid until March\".",
      },
      {
        name: "onSentencesChange",
        type: "(sentences: CitedSentence[]) => void",
        description: "Makes the draft editable. Called with all of its sentences after each change. Those that did not change are the same objects.",
      },
      { name: "unsourced", type: "string | null", default: '"Needs a source"', description: "The issue that a sentence gets when its last source is taken off. null for none." },
      { ...classNameProp, description: "Extra classes for the section, merged last so they win, such as a frame and padding, or h-full with overflow-y-auto." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute, on the root." },
    ],
    tags: ["ai", "citations", "sources", "draft", "review", "fact-check"],
    previewHeight: 520,
  },
{
    name: "tool-call",
    kind: "component",
    title: "Tool Call",
    description:
      "One tool call in a chat or a log: how it went, how long it took, and what went in and came back behind a disclosure, with several in a row folded into one line.",
    category: "agents",
    file: ui("tool-call"),
    example: example("tool-call"),
    dependencies: ["motion"],
    uses: ["copy-button"],
    whenToUse:
      "Under a reply, in a run log, or anywhere someone needs to see what an agent actually ran. For the steps of a whole plan use Agent Steps, for one run on a time axis Run Timeline, and for a lead agent's sub-agents Agent Tree.\n\nPass name as the agent's own word for the tool, such as \"calendar.search\", and title as what it did for people, such as \"Checked the team's calendar\": the title leads and the name follows it in monospace, wrapping rather than overflowing.\n\nstatus is running, waiting (blocked on a person), done or failed, and each has a mark of its own shape with a word a screen reader hears before the name. duration is shown as you give it, such as \"1.2s\".\n\ninput and output go behind a disclosure, with a button to copy each: a string shows as it is, anything else as pretty JSON in monospace that wraps and scrolls once it is tall. children take their place as a result view of your own, such as a small table of what came back.\n\nA failed call shows error in the open, not behind the disclosure, and with onRetry offers Retry.\n\nThe disclosure keeps its own state, or you can hold it with open and onOpenChange, which is how a run page opens the newest call. A call with nothing to show is a plain row with no disclosure.\n\nToolCallGroup puts several in one line, \"Used 3 tools\", that opens to the lot; agents often run a handful of tools to answer one thing, and a chat reads better when they fold away. The calls inside drop their own border and sit in the group's, counted from the children, and label or status override what the line says.\n\nBoth the group's line and each call's title are buttons with aria-expanded and aria-controls, so the keyboard reaches everything, and a polite live region says when a call ends or fails, never while it runs.\n\nWith reduced motion the panel opens without sliding and the spinner holds still as a ring around a dot.\n\nIt fits Chat Thread's renderUnder, so the calls behind a reply sit under it.",
    usage: `// Under each reply in a chat: what the agent ran to answer it
<ChatThread
  messages={messages}
  renderUnder={(message) => {
    const calls = toolCalls[message.id] ?? []
    if (!calls.length) return null
    return (
      <ToolCallGroup status={calls.some((call) => call.status === "running") ? "running" : "done"}>
        {calls.map((call) => (
          <ToolCall
            key={call.id}
            name={call.name}
            title={call.title}
            status={call.status}
            duration={call.duration}
            input={call.input}
            output={call.output}
            error={call.error}
            onRetry={() => retry(call.id)}
          />
        ))}
      </ToolCallGroup>
    )
  }}
/>`,
    props: [
      { name: "name", type: "string", description: "What the tool is called, in the agent's own words, such as \"calendar.search\". Shown in monospace. Required." },
      { name: "title", type: "string", description: "What it did, as people read it: \"Checked the team's calendar\". Without one, the name is the label." },
      {
        name: "status",
        type: '"running" | "waiting" | "done" | "failed"',
        default: '"done"',
        description: "How it went. waiting is blocked on a person, not on the tool. Each mark has its own shape, and screen readers hear the word before the name.",
      },
      { name: "duration", type: "string", description: "How long it took, as given, such as \"1.2s\"." },
      { name: "input", type: "unknown", description: "What went in. A string shows as it is, anything else as pretty JSON. Left out, there is no Input block." },
      { name: "output", type: "unknown", description: "What came back, shown the same way. Ignored when children are given." },
      { name: "error", type: "string", description: "Why it failed. Shown in the open under the row, so nobody has to open anything to read it." },
      { name: "onRetry", type: "() => void", description: "Adds Retry to a failed call. Without it, a failed call only says why." },
      { name: "children", type: "ReactNode", description: "A result view of your own in place of the output: a table, a list of files, a map." },
      { name: "defaultOpen", type: "boolean", default: "false", description: "Open to begin with, when the app does not keep that itself." },
      { name: "open", type: "boolean", description: "Controlled: whether the input and output show, such as to open the newest call on a run page." },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when the disclosure opens or closes." },
      {
        name: "ToolCallGroup children",
        type: "ReactNode",
        description: "The calls, as Tool Call elements. They lose their own border and sit in the group's. Required.",
      },
      { name: "ToolCallGroup label", type: "string", description: "What the line says. Counted from the calls if left out: \"Used 3 tools\", or \"Using 3 tools\" while one runs." },
      {
        name: "ToolCallGroup status",
        type: '"running" | "waiting" | "done" | "failed"',
        default: '"done"',
        description: "How the run of calls is going, which draws the mark on the line.",
      },
      { name: "ToolCallGroup defaultOpen", type: "boolean", default: "false", description: "Open to begin with." },
      { name: "ToolCallGroup open", type: "boolean", description: "Controlled: whether the calls show." },
      { name: "ToolCallGroup onOpenChange", type: "(open: boolean) => void", description: "Called when the group opens or closes." },
      { ...classNameProp, description: "Extra classes for the call or the group, merged last so they win." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any other div attribute." },
    ],
    tags: ["ai", "agent", "tool", "function call", "log", "json", "chat"],
  },
{
    name: "usage-meter",
    kind: "component",
    title: "Usage Meter",
    description:
      "Tokens and spend against a budget: the cost rolling to its new value, a bar with a mark where the warning begins, and a tone that turns near the budget and again past it, in words as well as colour.",
    category: "agents",
    file: ui("usage-meter"),
    example: example("usage-meter"),
    uses: ["number-ticker", "sparkline", "status-badge"],
    whenToUse:
      "Wherever someone should see what an agent is costing while it still can be stopped: the header of an agent console, a sidebar beside a run, the usage page of an AI product. For what fills the model's context window use Context Meter, for a month's budgets by category Budget Progress, and for the figure on its own Number Ticker.\n\nPass cost and budget in the same currency; tokens shows beside the cost, formatted compact.\n\nwarnAt is the share of the budget where the tone turns, 0.8 by default: the bar carries a mark there, the badge reads Near budget, and past the budget it reads Over budget and the overage is hatched beyond a notch, so going over is a change of words and pattern, not of colour alone.\n\nbreakdown stacks the spend by model or step under the meter and lists each with its tokens and cost. history draws the earlier periods as a Sparkline, in the theme's quiet colour rather than a trend colour, because spending more is not a gain.\n\nvariant \"ticks\" draws the meter and the breakdown as rows of small upright marks, always whole ones and solid red past the budget, which suits a page with a Dot Chart; use one style across a page.\n\nsize \"sm\" is a line and a bar for a header or a sidebar, without the breakdown or the sparkline; give it a width with className.\n\nEvery figure is formatted with Intl from locale and currency, never the browser's defaults, so every prop can come from a server page.\n\nNothing in it is pressable, so it has no shortcuts: a screen reader hears the meter's standing, and a polite live region says when the spend crosses the warning or the budget, and when it comes back under, never on mount.\n\nWith reduced motion the bar jumps to its new width and the figure does not roll.",
    props: [
      { name: "cost", type: "number", description: "What has been spent so far, in currency." },
      { name: "budget", type: "number", description: "What may be spent. The meter's maximum, and what the tone turns on." },
      { name: "tokens", type: "number", description: "Tokens used so far, shown beside the cost as a compact figure such as 1.2M. Leave it out to show money alone." },
      { name: "title", type: "string", default: '"Usage"', description: "Heading of the card, which also names the meter and the announcements." },
      { name: "period", type: "string", description: 'What the budget covers, such as "March", at the end of the header. Not shown at size "sm".' },
      { name: "warnAt", type: "number", default: "0.8", description: "The share of the budget where the tone turns to a warning, from 0 to 1. The bar marks the same place while the spend is under it." },
      {
        name: "breakdown",
        type: "{ label: string; tokens?: number; cost: number }[]",
        description:
          "Where the spend went, by model or by step, as a stacked bar and a list under the meter. Shares are of this list's own total, so it need not add up to cost. Each label must be unique. Not shown at size \"sm\".",
      },
      { name: "history", type: "number[]", description: 'What earlier periods cost, oldest first, as a sparkline. Two or more readings are needed. Not shown at size "sm".' },
      { name: "variant", type: '"bar" | "ticks"', default: '"bar"', description: "Solid bars, or rows of small upright marks. Ticks fill by whole marks, so a share too small for one shows in the list and not in the bar." },
      { name: "size", type: '"sm" | "md"', default: '"md"', description: '"md" is a card. "sm" is a label, the figures and a thin bar, with no card around them, to sit in a header or a sidebar.' },
      { name: "currency", type: "string", default: '"USD"', description: "ISO 4217 currency of cost, budget and every amount in the breakdown." },
      { name: "locale", type: "string", default: '"en-US"', description: `Locale of every number. ${localeNote}` },
      { name: "actions", type: "ReactNode", description: 'Controls at the end of the header, such as a link to the bill. Not shown at size "sm".' },
      { ...classNameProp, description: 'Extra classes for the section, merged last so they win. Set the width of the "sm" size here.' },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute, on the root." },
    ],
    tags: ["ai", "agent", "usage", "tokens", "cost", "budget", "meter"],
  },
{
    name: "context-meter",
    kind: "component",
    title: "Context Meter",
    description:
      "What fills a model's context window: a bar split by kind, how full it is as a percentage, and everything in it grouped by kind, where what can be dropped has a button to drop it.",
    category: "agents",
    file: ui("context-meter"),
    example: example("context-meter"),
    dependencies: ["motion"],
    uses: ["animated-popover", "status-badge"],
    whenToUse:
      "Wherever someone has to see why a model is running out of room, and take something out of the prompt: a chat sidebar, an agent console, the settings of a long-running thread. For spend against a budget use Usage Meter, and for the steps of a run Agent Steps.\n\nPass limit as the window's size in tokens and items as everything in it, each with a kind from contextKinds (system, instructions, tools, files, messages, other). Rows are grouped by kind in that order, the order a prompt is built in, and keep the order you passed them within a group, so nothing jumps as tokens change.\n\nThe bar gives each kind its own colour, and each group heading and row repeats its size in words, so the split never rests on colour alone.\n\nwarnAt is the share where the tone turns, 0.85 by default: the badge reads Nearly full, and past the limit it reads Over the limit and the bar marks where the window ended.\n\nPass onRemove and mark an item removable to put a button on its row; take the item out of items when it is called, and focus moves to the row that took its place.\n\nsize \"sm\" is a ring and a line, for a header, that open the whole breakdown in an Animated Popover.\n\nFigures are formatted with Intl from locale, never the browser's defaults, so every prop can come from a server page.\n\nA polite live region says when the window crosses the warning or the limit, and when it has room again, never on mount.\n\nWith reduced motion the bar jumps to its new widths and a dropped row fades instead of collapsing.",
    props: [
      { name: "limit", type: "number", description: "The size of the model's context window, in tokens. The meter's maximum." },
      {
        name: "items",
        type: '{ id: string; label: string; kind: "system" | "instructions" | "tools" | "files" | "messages" | "other"; tokens: number; removable?: boolean }[]',
        description:
          "Everything in the window. id is stable and unique, label is what it is called, such as a file name, tokens is its size. removable adds a button to drop it, which also needs onRemove.",
      },
      {
        name: "onRemove",
        type: "(id: string) => void",
        description: "Called with the id when a removable item's button is pressed. Take the item out of items; without it no row gets a button.",
      },
      { name: "warnAt", type: "number", default: "0.85", description: "The share of the window where the tone turns to a warning, from 0 to 1." },
      { name: "size", type: '"sm" | "md"', default: '"md"', description: '"md" is a card with the bar and the list. "sm" is a ring and "68% of 200K" that open the same breakdown in a popover.' },
      { name: "title", type: "string", default: '"Context"', description: 'Heading of the card, which also names the meter and the announcements. At size "sm" it names the popover.' },
      { name: "locale", type: "string", default: '"en-US"', description: `Locale of every number. ${localeNote}` },
      { ...classNameProp, description: "Extra classes for the section, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute, on the root." },
    ],
    tags: ["ai", "agent", "context", "tokens", "window", "meter", "prompt"],
  },

  // ─── Blocks ───────────────────────────────────────────────────────────────
  {
    name: "navbar-plain",
    kind: "block",
    title: "Plain Navbar",
    description:
      "A navigation bar that stays a bar: the name, a row of links and one action on a ruled line, with a Menu button that lists the links on small screens.",
    category: "navigation",
    file: block("navbar-plain"),
    example: example("navbar-plain"),
    whenToUse:
      "The top of any site, when the bar should not draw attention to itself: a portfolio, a studio, docs, or a product site that keeps to its own look. Prefer Floating Navbar when the bar should change as the page scrolls.\n\nIt takes the same brand, links, signIn and cta as Floating Navbar, so either can replace the other.\n\nKeep it to five links or fewer.\n\nsticky keeps it at the top of the window and gives html the scroll padding that anchor links need; without it the bar scrolls away with the page.\n\nOn small screens a Menu button lists the links under the bar, and the list closes on Escape, on a click or focus outside it and when the screen widens.",
    props: [
      { name: "brand", type: "{ label: string; href: string }", description: "The name; links home." },
      { name: "logo", type: "ReactNode", description: "A mark before the name, about 20px square." },
      { name: "links", type: "{ label: string; href: string }[]", description: "Main navigation links." },
      { name: "signIn", type: "{ label: string; href: string } | null", description: "Quiet link before the main action. null hides it." },
      { name: "cta", type: "{ label: string; href: string } | null", description: "The main action, a plain button. null hides it." },
      { name: "sticky", type: "boolean", default: "false", description: "Keep the bar at the top of the window as the page scrolls." },
    ],
    tags: ["header", "navigation", "plain", "mobile-menu"],
  },
  {
    name: "navbar-floating",
    kind: "block",
    title: "Floating Navbar",
    description:
      "A full-width navigation bar that tucks into a floating pill once the page scrolls, with a menu panel on small screens.",
    category: "navigation",
    file: block("navbar-floating"),
    example: example("navbar-floating"),
    dependencies: ["motion"],
    uses: ["shine-button"],
    whenToUse:
      "The top of a marketing site, above the hero. Keep it to five links or fewer plus one main action. For a bar that stays a bar, with the same props, use Plain Navbar.\n\nIt follows the window, or the nearest scrolling container if it sits inside one.\n\nIt sets scroll-padding-top on html to 5rem, its height plus a small gap, so anchor links and keyboard focus land below the bar instead of under it. Sections need no scroll margin of their own. Inside a scrolling container, give that container scroll-pt-20.\n\nThe menu closes on Escape, on a click or focus outside it and when the screen widens.\n\nThe main action is a plain button; `shine` makes it a Shine Button, which is decoration: use it in one place on a site at most.",
    props: [
      { name: "brand", type: "{ label: string; href: string }", description: "Name next to the mark; links home." },
      { name: "links", type: "{ label: string; href: string }[]", description: "Main navigation links." },
      { name: "signIn", type: "{ label: string; href: string } | null", description: "Quiet link before the main action. null hides it." },
      { name: "cta", type: "{ label: string; href: string }", description: "Main action, a plain button." },
      { name: "threshold", type: "number", default: "24", description: "Pixels scrolled before the bar floats." },
      { name: "shine", type: "boolean", default: "false", description: "Makes the main action a Shine Button, with a band of light across it on hover." },
    ],
    tags: ["header", "navigation", "sticky", "mobile-menu"],
  },
  {
    name: "hero-grid",
    kind: "block",
    title: "Hero with Grid",
    description:
      "A centred hero on a fading grid: announcement pill, a headline that reveals word by word, two actions and, when there is some, a line of proof.",
    category: "hero",
    file: block("hero-grid"),
    example: example("hero-grid"),
    uses: ["grid-background", "shine-button", "text-reveal"],
    whenToUse:
      "The top of a product or SaaS landing page.\n\nKeep the title under ten words and the description under thirty.\n\nPass `proof` only when it is true, with the faces of the `people` it is about if you have them.\n\nThe grid is the hero's decoration, so it counts as the site's one decorative background; `glow` adds a wash of the primary colour behind it.\n\nThe primary button is plain; `shine` makes it a Shine Button, which is decoration: use it in one place on a site at most.",
    props: [
      { name: "announcement", type: "{ label: string; href: string; badge?: string }", description: "Pill above the title." },
      { name: "title", type: "string", description: "Headline, revealed word by word on load." },
      { name: "description", type: "string", description: "One or two sentences under the headline." },
      { name: "primaryAction", type: "{ label: string; href: string }", description: "The main button." },
      { name: "secondaryAction", type: "{ label: string; href: string }", description: "Outline button." },
      { name: "proof", type: "string | null", default: "null", description: "A line of proof under the actions, such as who uses the product. Only when it is true." },
      { name: "people", type: "{ name: string; image?: string }[]", default: "[]", description: "The people the proof is about, as faces beside it: their photo, or initials without one." },
      { name: "glow", type: "boolean", default: "false", description: "A wash of the primary colour behind the top." },
      { name: "shine", type: "boolean", default: "false", description: "Makes the primary button a Shine Button, with a band of light across it on hover." },
    ],
    tags: ["landing", "saas", "above-the-fold"],
  },
  {
    name: "hero-showcase",
    kind: "block",
    title: "Hero with Product Showcase",
    description:
      "A hero above a product window that starts tilted back and settles flat as the page scrolls, its words centred or along the window's left edge.",
    category: "hero",
    file: block("hero-showcase"),
    example: example("hero-showcase"),
    dependencies: ["motion"],
    uses: ["shine-button"],
    whenToUse:
      "The top of a landing page when the product itself is the best argument. Prefer Hero with Grid when you have nothing to show yet.\n\nPass your screenshot, video or live UI as children; a sample launch timeline fills the window until you do.\n\nalign=\"start\" sets the words along the window's left edge, which reads less like a template than a centred stack.\n\nThe tilt follows the window's scroll, or the nearest scrolling container, and stays flat for reduced motion.\n\nThe primary button is plain; `shine` makes it a Shine Button, which is decoration: use it in one place on a site at most.",
    props: [
      { name: "title", type: "string", description: "Headline." },
      { name: "description", type: "string", description: "One or two sentences under the headline." },
      { name: "primaryAction", type: "{ label: string; href: string }", description: "The main button." },
      { name: "secondaryAction", type: "{ label: string; href: string } | null", description: "Outline button. null hides it." },
      { name: "windowTitle", type: "string", description: "Text in the window's title bar." },
      { name: "children", type: "ReactNode", description: "What the window shows. Defaults to a sample timeline." },
      { name: "align", type: '"center" | "start"', default: '"center"', description: "Words centred over the window, or along its left edge." },
      { name: "glow", type: "boolean", default: "false", description: "A wash of the primary colour behind the top." },
      { name: "shine", type: "boolean", default: "false", description: "Makes the primary button a Shine Button, with a band of light across it on hover." },
    ],
    tags: ["landing", "saas", "screenshot", "scroll"],
  },
  {
    name: "hero-prompt",
    kind: "block",
    title: "Hero with Prompt",
    description:
      "A hero built around a prompt box: the empty box types example requests, suggestions fill it in with one click, and Enter sends it.",
    category: "hero",
    file: block("hero-prompt"),
    example: example("hero-prompt"),
    uses: ["text-shimmer", "typewriter-text"],
    whenToUse:
      "AI products and anything that starts from a sentence: the first thing a visitor does is type.\n\nPass action to send the text to a page as ?prompt=, or onSubmit to handle it yourself; with neither, it shows a demo status line.\n\nEnter sends, Shift+Enter adds a line, and an input method that is still composing (Chinese, Japanese) never sends early.\n\nalign=\"start\" sets the words along the left edge with the box beside them on wide screens, which reads less like a template than a centred stack.",
    props: [
      { name: "title", type: "string", description: "Headline, ideally a question." },
      { name: "description", type: "string", description: "One or two sentences under it." },
      { name: "examples", type: "string[]", description: "Example prompts typed into the empty box." },
      { name: "suggestions", type: "{ label: string; prompt: string }[]", description: "One-click starting points that fill the box." },
      { name: "action", type: "string", description: "URL the form goes to, with the text as ?prompt=." },
      { name: "onSubmit", type: "(prompt: string) => void", description: "Handle the text yourself instead." },
      { name: "submitLabel", type: "string", default: '"Write the plan"', description: "Accessible name of the send button." },
      { name: "note", type: "string", description: "Small print under the suggestions." },
      { name: "align", type: '"center" | "start"', default: '"center"', description: "Words centred over the box, or along the left edge with the box beside them on wide screens." },
      { name: "glow", type: "boolean", default: "false", description: "A wash of the primary colour behind the top." },
    ],
    tags: ["ai", "prompt", "landing", "input"],
  },
  {
    name: "app-showcase",
    kind: "block",
    title: "App Showcase",
    description:
      "The first screen of a mobile app's site: headline, download buttons for iOS and Android, a store rating, and three phones with app screens drawn in code.",
    category: "hero",
    file: block("app-showcase"),
    example: example("app-showcase"),
    dependencies: ["motion"],
    uses: ["reveal"],
    whenToUse:
      "The top of a landing page for a mobile app, when the next step is installing it. Prefer Hero with Product Showcase for a web or desktop app.\n\nPoint each button at your App Store or Google Play listing. The buttons draw a generic phone icon, not the stores' official badges; use the official badge artwork instead if you need it.\n\nThe phones show sample Kite screens built from plain elements, so they follow your theme; edit them in the source to show your own app.\n\nThe copy and phones rise into place once, and the phones lean toward a mouse; touch and reduced motion get still phones. Below 1024px wide the phones sit under the copy.",
    props: [
      { name: "badge", type: "{ label: string; href?: string } | null", description: "Pill above the title, a link when href is set. null hides it." },
      { name: "title", type: "string", description: "Headline." },
      { name: "description", type: "string", description: "One or two sentences under the headline." },
      {
        name: "stores",
        type: '{ label: string; sublabel?: string; href: string; platform: "ios" | "android" }[]',
        description: "Download buttons. The label is the small first line and the sublabel, usually the store's name, sits below it. Defaults to iOS and Android.",
      },
      { name: "rating", type: "{ value: string; label: string } | null", default: "null", description: "Your store rating out of 5 under the buttons, with stars. Only a real one." },
      { name: "glow", type: "boolean", default: "false", description: "A soft light of the primary colour behind the phones." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["mobile", "app", "download", "phone", "landing", "above-the-fold"],
  },
  {
    name: "hero-statement",
    kind: "block",
    title: "Hero with Statement",
    description:
      "One sentence set very large on the page's grid, arriving word by word in the soft light of a tall window, with a ruled row of facts and one link under it.",
    category: "hero",
    file: block("hero-statement"),
    example: example("hero-statement"),
    uses: ["parallax"],
    whenToUse:
      "The top of a site for a studio, an agency, a freelancer or anyone whose words and pictures should do the selling. For a product that needs a description, two buttons or a screenshot at first sight, use Hero with Grid or Hero with Product Showcase instead.\n\nSay what you do in one sentence under 90 characters. A longer one is set smaller, and over 180 smaller again, so it still fits a screen.\n\nGive two to four facts people look for first, such as where you are, how many you are and when you are free.\n\nThe light is drawn from your background and primary colours, so it follows your theme, and it moves a little behind the page as it scrolls. Reduced motion holds it still, and light={false} takes it away.\n\nThe section is most of a screen tall, with the words at its foot, so a navbar fits above it.",
    props: [
      { name: "statement", type: "string", description: "One sentence, the page's h1. Its words arrive one by one as the page is first drawn, without waiting for JavaScript." },
      { name: "facts", type: "{ label: string; value: string }[]", description: "Two to four short facts in a ruled row, a list on phones. An empty array hides them." },
      { name: "action", type: "{ label: string; href: string } | null", description: "The one link, at the end of the facts. null hides it." },
      { name: "light", type: "boolean", default: "true", description: "The light of a tall window on the wall behind the words." },
      { name: "link", type: "ElementType", default: '"a"', description: "The component the link renders as, such as Link from next/link. Pass it in an app with a router, where the Back button can lose its way after a plain link to a section such as #work." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["studio", "agency", "portfolio", "editorial", "typography", "above-the-fold"],
  },
  {
    name: "customers-sentence",
    kind: "block",
    title: "Customers in a Sentence",
    description:
      "Customers named in one sentence where a logo strip would go, such as \"Launch teams at A, B and C plan their launches in Kite.\"",
    category: "logos",
    file: block("customers-sentence"),
    example: example("customers-sentence"),
    whenToUse:
      "Under the hero, to say who uses the product without a strip of logos, and only with customers who agreed to be named. Prefer Logo Marquee when people would know the customers by their logos.\n\nThree to six names read best, and a name can link to its case study. They are joined as the locale writes a list.\n\nUntil you pass customers it shows placeholders that say so; with no real customers yet, leave it out rather than invent some.",
    props: [
      { name: "before", type: "string", description: "The words before the names." },
      { name: "customers", type: "{ name: string; href?: string }[]", description: "The customers, in the order they are named. href links a name, such as to its case study. Defaults to placeholders." },
      { name: "after", type: "string", description: "The words after the names, with the full stop." },
      { name: "locale", type: "string", default: '"en-US"', description: "The language the names are joined in, with Intl.ListFormat." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["social-proof", "customers", "plain", "typography"],
  },
  {
    name: "logo-marquee",
    kind: "block",
    title: "Logo Marquee",
    description: "A quiet strip of customer logos that loops forever and pauses on hover.",
    category: "logos",
    file: block("logo-marquee"),
    example: example("logo-marquee"),
    uses: ["marquee"],
    whenToUse:
      "Directly under the hero, to show who already uses the product, and only with logos of customers who agreed to be named (monochrome works best). Until you pass logos it shows placeholders that say so; with no real customers yet, leave the strip out rather than invent some. To name customers in words instead, use Customers in a Sentence.",
    props: [
      { name: "title", type: "string", description: "Line above the logos." },
      { name: "logos", type: "{ name: string; glyph: string }[]", description: "Name plus SVG path data in a 24×24 box. Defaults to placeholders." },
    ],
    tags: ["social-proof", "customers"],
  },
  {
    name: "features-list",
    kind: "block",
    title: "Features List",
    description:
      "What a product does in words only: the heading on the left, and the features on the right in ruled pairs of a short title and a sentence.",
    category: "features",
    file: block("features-list"),
    example: example("features-list"),
    whenToUse:
      "Four to eight capabilities that each fit a title and a sentence, when a picture for each would be invented rather than a screenshot of the product. Prefer Features with Tabs when each feature has a real screenshot, and Services List for what a studio offers.\n\nTitle each by what changes for the reader rather than by the feature's name.\n\nNo icons and no cards, so it sits quietly between sections that carry pictures. Phones get one column.",
    props: [
      { name: "title", type: "string", description: "Section heading." },
      { name: "description", type: "string", description: "Line under the heading. Empty hides it." },
      { name: "features", type: "{ title: string; description: string }[]", description: "The features, in reading order. Titles are unique." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["features", "list", "plain", "text"],
  },
  {
    name: "features-bento",
    kind: "block",
    title: "Features Bento",
    description: "A bento grid of four features, each with a small live illustration built from FreeUI components.",
    category: "features",
    file: block("features-bento"),
    example: example("features-bento"),
    dependencies: ["motion"],
    uses: ["marquee", "number-ticker", "spotlight-card", "text-shimmer"],
    whenToUse:
      "Explaining three to five capabilities after the hero. Edit the illustrations to show your product's real objects: tasks, numbers, messages, integrations. When you have no real objects to draw, Features List says the same in words.",
    props: [
      { name: "title", type: "string", description: "Section heading." },
      { name: "description", type: "string", description: "Line under the heading." },
    ],
    tags: ["features", "bento", "grid"],
  },
  {
    name: "features-tabs",
    kind: "block",
    title: "Features with Tabs",
    description: "Features explained one at a time: a row of tabs, and for each a title, a few points and a picture of the feature.",
    category: "features",
    file: block("features-tabs"),
    example: example("features-tabs"),
    uses: ["animated-tabs"],
    whenToUse:
      "When each feature needs a sentence, a few points and a picture, and showing them all at once would be too much. Prefer Features Bento for a quick overview.\n\nThree to five tabs with one-word labels. On a phone three fit in a row. Four fit from about 380px wide and five from about 470px, so on narrower screens the row scrolls sideways and fades at the edge where tabs are hidden.\n\nPass your screenshots as `visual`; the sample pictures are built from plain elements so they theme with your site.",
    props: [
      { name: "title", type: "string", description: "Section heading." },
      { name: "description", type: "string", description: "Line under the heading." },
      {
        name: "features",
        type: "{ value: string; label: string; title: string; description: string; points: string[]; visual?: ReactNode }[]",
        description: "One tab per feature. The first starts active.",
      },
    ],
    tags: ["features", "tabs", "product-tour"],
  },
  {
    name: "scroll-story",
    kind: "block",
    title: "Scroll Story",
    description:
      "The steps of a feature story pass by on one side as the page scrolls, while a pinned picture beside them changes to match the step being read.",
    category: "features",
    file: block("scroll-story"),
    example: example("scroll-story"),
    dependencies: ["motion"],
    whenToUse:
      "Walking people through how a product works, one step at a time, on a landing page with other sections around it. Prefer Features with Tabs when people should pick the feature they care about, and Features Bento for a quick overview.\n\nUse three to five steps, each with a short title and a sentence or two.\n\nPass screenshots, short muted videos or drawn UI as `visual`. The sample pictures are built from plain elements so they theme with your site.\n\nThe pinned stage is half the page wide and 24rem to 34rem tall depending on the screen, so keep pictures under about 20rem tall.\n\nThe stage stays pinned only while the page itself scrolls, so an ancestor with overflow hidden stops it. Use overflow-x clip there instead.\n\nPhones get one column with each picture above its step.",
    props: [
      { name: "title", type: "string", description: "Section heading." },
      { name: "description", type: "string", description: "Line under the heading." },
      {
        name: "steps",
        type: "{ id: string; title: string; description: string; visual: ReactNode }[]",
        description:
          "The story, in order. The step at the middle of the screen is the one being read, and its visual is the one pinned beside the steps. Screen readers get each visual after its step.",
      },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["features", "scroll", "sticky", "product-tour", "storytelling"],
    previewHeight: 800,
  },
  {
    name: "services-list",
    kind: "block",
    title: "Services List",
    description:
      "What a studio does, as ruled rows of very large words that open one at a time to a sentence, what people get, what it costs and a picture, which follows the mouse along a closed row.",
    category: "features",
    file: block("services-list"),
    example: example("services-list"),
    dependencies: ["motion"],
    whenToUse:
      "The services of a studio, an agency or a freelancer: three to six of them, each named in a word or two. For questions and answers, use FAQ with Accordion. For what a product can do, use Features Bento or Features with Tabs.\n\nThe names are the section, so pick the words people would ask for and leave the rest for when a row opens. Use `note` for how long it takes or what it costs, which is what most people open a row to find out.\n\nA row without a picture opens to two columns of words.\n\nThe picture that follows the mouse is decoration. Touch, the keyboard and reduced motion do without it, everyone finds it in the open row, and screen readers skip it.\n\nClosed rows stay in the HTML, so search engines read them.\n\nWhen one row opens as another above it closes, the page keeps the new one on screen.",
    props: [
      { name: "title", type: "string", default: '"What we do"', description: "Section heading, set small above the rows. An empty one is left out, and the rows become h2s." },
      {
        name: "services",
        type: "{ id: string; name: string; description: string; includes: string[]; note?: string; image?: string }[]",
        description:
          "The rows, in order, each with a unique id. description is a sentence, includes a short list of what people get, and note how long it takes or what it costs. image is a photo URL. Until it loads, or if it fails, a tint of your theme colour shows.",
      },
      { name: "defaultOpen", type: "string", description: "Id of the service that starts open. Without it they all start closed." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["services", "studio", "agency", "freelance", "disclosure", "accordion", "editorial"],
  },
  {
    name: "stats-row",
    kind: "block",
    title: "Stats Row",
    description: "Figures set still in a ruled row, each with what it counts and where it comes from.",
    category: "stats",
    file: block("stats-row"),
    example: example("stats-row"),
    whenToUse:
      "Proof in numbers when you have two to four figures you can back up, and would rather they were read than watched: nothing rolls or counts up. Prefer Stats with Ticker when the count itself is the moment.\n\nWrite each value as it should read, such as \"1 in 12\" or \"3 days\", and say in source where it comes from.\n\nThe sample figures are about a made-up product; without real ones, leave the section out.",
    props: [
      { name: "title", type: "string", description: "Section heading. Empty leaves it out with the description." },
      { name: "description", type: "string", description: "Line under the heading." },
      {
        name: "stats",
        type: "{ value: string; label: string; source?: string }[]",
        description: "The figures, as they should read. source says where each comes from. Labels are unique.",
      },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["stats", "numbers", "social-proof", "plain"],
  },
  {
    name: "stats-ticker",
    kind: "block",
    title: "Stats with Ticker",
    description: "Four numbers that roll up like an odometer, one after another, as they scroll into view.",
    category: "stats",
    file: block("stats-ticker"),
    example: example("stats-ticker"),
    uses: ["number-ticker"],
    whenToUse:
      "Proof in numbers between features and testimonials: customers, uptime, time saved. Use real, checkable figures, three or four of them; a caption under each says where it comes from. Percentages use { style: \"percent\" } with values from 0 to 1. For figures that stand still and say where they come from, use Stats Row.",
    props: [
      { name: "title", type: "string", description: "Section heading." },
      { name: "description", type: "string", description: "Line under the heading." },
      {
        name: "stats",
        type: "{ value: number; format?: Intl.NumberFormatOptions; suffix?: string; label: string; caption?: string }[]",
        description: "The numbers, formatted with Intl.NumberFormat.",
      },
      { name: "locales", type: "Intl.LocalesArgument", default: '"en-US"', description: `Locale for number formatting. ${localeNote}` },
    ],
    tags: ["stats", "numbers", "social-proof"],
  },
  {
    name: "testimonial-quote",
    kind: "block",
    title: "Testimonial Quote",
    description: "One quote set large under a ruled line, with the person who said it beneath.",
    category: "testimonials",
    file: block("testimonial-quote"),
    example: example("testimonial-quote"),
    whenToUse:
      "When you have one strong quote from a named person who agreed to be quoted: alone and large, it is read, where a wall of them is skimmed. Without a real quote, leave it out. Prefer Testimonials Wall for six or more short quotes.\n\nKeep it under forty words.\n\nThe sample quote is about a made-up product and shows initials; give a real one the person's photo.",
    props: [
      { name: "quote", type: "string", description: "The quote, without quotation marks." },
      { name: "name", type: "string", description: "Who said it." },
      { name: "role", type: "string", description: "Their role and company." },
      { name: "image", type: "string", description: "Photo URL. Without one, or while it loads, the initials are shown." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["social-proof", "quote", "testimonial", "plain"],
  },
  {
    name: "testimonials-wall",
    kind: "block",
    title: "Testimonials Wall",
    description: "Columns of testimonials drifting at different speeds, pausing on hover so people can read.",
    category: "testimonials",
    file: block("testimonials-wall"),
    example: example("testimonials-wall"),
    uses: ["marquee"],
    whenToUse:
      "When you have six or more short quotes from named people who agreed to be quoted. One strong quote reads better alone, in Testimonial Quote, and none reads better than invented ones. The sample quotes are about a made-up product and show initials; give each real quote the person's photo. Phones get a single column with every quote.",
    props: [
      { name: "title", type: "string", description: "Section heading." },
      { name: "description", type: "string", description: "Line under the heading." },
      {
        name: "testimonials",
        type: "{ quote: string; name: string; role: string; image?: string }[]",
        description: "The quotes. image is a photo URL; without one, the initials are shown.",
      },
    ],
    tags: ["social-proof", "quotes", "marquee"],
  },
  {
    name: "pricing-toggle",
    kind: "block",
    title: "Pricing with Toggle",
    description: "Three pricing tiers with a monthly and yearly switch; prices roll like an odometer when the period changes.",
    category: "pricing",
    file: block("pricing-toggle"),
    example: example("pricing-toggle"),
    dependencies: ["motion"],
    uses: ["number-ticker", "segmented-control", "shine-button"],
    whenToUse:
      "A pricing page or section with up to three plans. Highlight one tier at most. Prices are formatted with Intl.NumberFormat, so pass `currency` for anything other than USD. The highlighted tier's button is plain; `shine` makes it a Shine Button, which is decoration: use it in one place on a site at most.",
    props: [
      { name: "title", type: "string", description: "Section heading." },
      { name: "description", type: "string", description: "Line under the heading." },
      {
        name: "tiers",
        type: "PricingTier[]",
        description: "name, description, price { monthly, yearly }, unit, cta, features, highlighted, badge.",
      },
      { name: "yearlyHint", type: "string", default: '"−20%"', description: "Badge on the yearly option." },
      { name: "currency", type: "string", default: '"USD"', description: "ISO currency code." },
      { name: "shine", type: "boolean", default: "false", description: "Makes the highlighted tier's button a Shine Button, with a band of light across it on hover." },
    ],
    tags: ["pricing", "plans", "toggle"],
  },
  {
    name: "comparison-table",
    kind: "block",
    title: "Comparison Table",
    description:
      "Plans side by side, feature by feature: a table with the plan row pinned while you scroll, and one plan at a time on phones.",
    category: "pricing",
    file: block("comparison-table"),
    example: example("comparison-table"),
    dependencies: ["motion"],
    uses: ["segmented-control"],
    whenToUse:
      "Under Pricing with Toggle, or on a pricing page, when people need every difference between plans before they choose. For two or three headline differences, Pricing with Toggle alone is enough.\n\ntrue shows a check, false a dash, and a string is shown as written, so limits such as \"Up to 5\" fit in the same table.\n\nOn wide screens it is a real table whose plan row stays pinned while you scroll; set stickyTop to the height of a sticky navbar.\n\nOn phones a switch shows one plan at a time.",
    props: [
      { name: "title", type: "string", default: '"Compare plans"', description: "Heading." },
      { name: "description", type: "string", description: "A line under the heading." },
      { name: "plans", type: "{ id; name; price; unit?; cta?; highlighted?; badge? }[]", description: "Columns, in order. The highlighted plan is tinted and chosen first on phones." },
      { name: "sections", type: "{ title; rows: { feature; hint?; values: Record<planId, boolean | string> }[] }[]", description: "Groups of rows. Each row has a value per plan id." },
      { name: "stickyTop", type: "number", default: "0", description: "Pixels between the top of the window and the pinned plan row." },
      { ...classNameProp, description: "Extra classes for the section, merged last so they win." },
    ],
    tags: ["pricing", "plans", "table", "compare"],
  },
  {
    name: "faq-accordion",
    kind: "block",
    title: "FAQ with Accordion",
    description:
      "Frequently asked questions in expanding cards, with the heading and a contact line pinned beside them on wide screens.",
    category: "faq",
    file: block("faq-accordion"),
    example: example("faq-accordion"),
    uses: ["animated-accordion"],
    whenToUse:
      "Near the end of a landing or pricing page, to answer the five to eight questions that stop people from signing up. Keep each answer to two or three sentences and link out for anything longer.",
    props: [
      { name: "title", type: "string", description: "Section heading." },
      { name: "description", type: "string", description: "Line under the heading." },
      { name: "items", type: "{ question: string; answer: string }[]", description: "The questions. The first one starts open." },
      {
        name: "contact",
        type: "{ prompt: string; label: string; href: string } | null",
        description: "A line for questions the list does not answer. null hides it.",
      },
    ],
    tags: ["faq", "questions", "support"],
  },
  {
    name: "waitlist-signup",
    kind: "block",
    title: "Waitlist Sign-up",
    description:
      "A waitlist form: an email field and a button that shows its progress and, when you pass it, a count of people already waiting that ticks up when someone joins.",
    category: "forms",
    file: block("waitlist-signup"),
    example: example("waitlist-signup"),
    uses: ["async-button", "number-ticker"],
    whenToUse:
      "Before launch, in place of pricing, or as the main action of a beta page. Pass onJoin to send the address to your backend or a server action and reject to show an error; the default only pretends, for demos. Validation is the browser's own email check.",
    props: [
      { name: "title", type: "string", description: "Heading." },
      { name: "description", type: "string", description: "Line under the heading." },
      { name: "onJoin", type: "(email: string) => Promise<unknown>", description: "Sends the address. Reject to show the error line." },
      { name: "count", type: "number | null", default: "null", description: "People already waiting, the real number; goes up by one on success. Hidden until you pass it." },
      { name: "countLabel", type: "string", default: '"people are waiting"', description: "Text after the count." },
      { name: "buttonLabel", type: "string", default: '"Join the waitlist"', description: "Button text." },
      { name: "successLabel", type: "string", default: '"You\'re on the list"', description: "Button text after joining." },
      { name: "placeholder", type: "string", default: '"you@company.com"', description: "Email field placeholder." },
      { name: "note", type: "string", description: "Small print under the form." },
    ],
    tags: ["waitlist", "email", "beta", "form"],
  },
  {
    name: "newsletter-signup",
    kind: "block",
    title: "Newsletter Sign-up",
    description:
      "A newsletter section: an email field with the button inside it, small print, recent issues beside it, and a confirmation that replaces the form.",
    category: "forms",
    file: block("newsletter-signup"),
    example: example("newsletter-signup"),
    dependencies: ["motion"],
    uses: ["animated-input", "async-button"],
    whenToUse:
      "Asking for an email address for something that keeps coming: a newsletter, release notes, a blog digest. For a product that is not out yet, Waitlist Sign-up fits better: it counts the people waiting and promises one email. For a whole page of release notes, put this under Changelog Timeline.\n\nRecent issues show what people sign up for; pass null to hide them.\n\nConnect onSubscribe to your mailing list; reject it to show an error in the field.",
    props: [
      { name: "title", type: "string", description: "Heading." },
      { name: "description", type: "string", description: "What subscribers get, in a sentence or two." },
      { name: "label", type: "string", default: '"Email"', description: "The field's label, inside the field until it has focus." },
      { name: "buttonLabel", type: "string", default: '"Subscribe"', description: "The button inside the field." },
      { name: "successTitle", type: "string", default: '"You\'re subscribed"', description: "Shown in place of the form once the address is in." },
      { name: "successDescription", type: "string", description: "A line under the success title, such as when the next issue arrives." },
      { name: "note", type: "string", description: "Small print under the field." },
      { name: "issues", type: "{ title; date; dateTime; href }[] | null", description: "Recent issues beside the form, newest first. null hides them." },
      { name: "onSubscribe", type: "(email: string) => Promise<unknown>", description: "Send the address to your mailing list. Reject to show an error. The default only pretends." },
      { ...classNameProp, description: "Extra classes for the section, merged last so they win." },
    ],
    tags: ["newsletter", "email", "subscribe", "form"],
  },
  {
    name: "contact-form",
    kind: "block",
    title: "Contact Form",
    description:
      "A contact section: ways to reach the team beside a short form whose button shows its progress, and a confirmation in place of the form once the message is sent.",
    category: "forms",
    file: block("contact-form"),
    example: example("contact-form"),
    dependencies: ["motion"],
    uses: ["async-button"],
    whenToUse:
      "A contact or sales page. Pass onSend to deliver the message (an API route, a server action or a form service) and reject to show the error line; the default only pretends, for demos. Labels are always visible, optional fields say so, and validation is the browser's own.",
    props: [
      { name: "title", type: "string", description: "Heading." },
      { name: "description", type: "string", description: "Line under the heading." },
      { name: "onSend", type: "(message: { name; email; company; topic; message }) => Promise<unknown>", description: "Sends the message. Reject to show the error line." },
      { name: "channels", type: "{ label: string; value: string; href?: string }[]", description: "Other ways to reach you, beside the form." },
      { name: "topics", type: "string[]", description: "Options for the topic field." },
      { name: "note", type: "string", description: "Small print next to the button." },
    ],
    tags: ["contact", "form", "sales", "support"],
  },
  {
    name: "sign-in-card",
    kind: "block",
    title: "Sign-in Card",
    description:
      "Passwordless sign-in in one card: an email field, then a one-time code that checks itself, then a confirmation, with other ways in below.",
    category: "auth",
    file: block("sign-in-card"),
    example: example("sign-in-card"),
    dependencies: ["motion"],
    uses: ["animated-input", "async-button", "otp-field"],
    whenToUse:
      "A sign-in or sign-up page for a product that emails a one-time code instead of asking for a password. For a password form, use Animated Input fields in your own form instead.\n\nConnect onSendCode to your auth provider's email step and onVerify to its code check (resolve false when the code is wrong; the field shakes and says so), then redirect in onSignedIn. The defaults only pretend and accept 123456.\n\nA new code can be sent after resendAfter seconds, and Use a different email goes back with the address kept.\n\nproviders adds buttons such as a passkey or single sign-on; null hides them.",
    props: [
      { name: "title", type: "string", default: '"Sign in to Kite"', description: "Heading of the email step." },
      { name: "description", type: "string", description: "Line under the heading." },
      { name: "onSendCode", type: "(email: string) => Promise<unknown>", description: "Email a one-time code. Reject to show an error in the field. The default only pretends." },
      { name: "onVerify", type: "(email: string, code: string) => Promise<boolean | void>", description: "Check the code. Resolve false, or reject, when it does not match. The default accepts 123456." },
      { name: "onSignedIn", type: "(email: string) => void", description: "Called once the code is accepted, for example to redirect." },
      { name: "codeLength", type: "number", default: "6", description: "Digits in the code." },
      { name: "resendAfter", type: "number", default: "30", description: "Seconds before a new code can be sent." },
      { name: "providers", type: "{ label; icon?; href?; onClick? }[] | null", description: "Other ways in, as buttons under the form. null hides them." },
      { name: "footer", type: "ReactNode | null", description: "Small print at the bottom of the email step. null hides it." },
      { ...classNameProp, description: "Extra classes for the section, merged last so they win." },
    ],
    tags: ["sign in", "auth", "otp", "passwordless", "form"],
  },
  {
    name: "chat-thread",
    kind: "block",
    title: "Chat Thread",
    description:
      "The conversation view of an AI chat app: the user's messages as bubbles, the assistant's replies streamed in with copy and regenerate, a Thinking row while a reply is prepared, and a Jump to latest button once the reader scrolls up.",
    category: "ai",
    file: block("chat-thread"),
    example: example("chat-thread"),
    dependencies: ["motion"],
    uses: ["copy-button", "streaming-text", "text-shimmer"],
    whenToUse:
      "The message list of an AI chat, above a prompt composer. For one AI answer without a conversation around it, use Streaming Text on its own.\n\nIt fills the height its parent gives it and scrolls on its own, so put it in a flex column or grid row that has a height.\n\nPass every message, with streaming true on the reply that is still arriving, and thinking while you wait for the first token; end thinking in the same update that adds the reply, so the reply takes the Thinking row's place. Set stopped on a reply that Stop cut short.\n\nWhile the reader is at the end it follows new text; once they scroll up it stays put and Jump to latest takes them back.\n\nReplies render with Streaming Text (paragraphs, lists, bold, inline and fenced code); user messages show as typed.\n\nCopy appears on finished replies, Regenerate and Retry only when you pass their handlers, and renderUnder puts a chart, a table or sources under a reply.\n\nA polite live region says when the assistant is thinking, when a reply finishes and when something fails, and never reads tokens.",
    props: [
      {
        name: "messages",
        type: '{ id: string; role: "user" | "assistant"; content: string; streaming?: boolean; stopped?: boolean; error?: string }[]',
        description:
          "The conversation, oldest first. Keep ids stable: a message renders and animates once per id. Mark a reply that Stop cut short with stopped, so bold or code left open keeps its look.",
      },
      { name: "thinking", type: "boolean", default: "false", description: "The assistant is preparing a reply: a Thinking row follows the last message." },
      { name: "renderUnder", type: "(message: ChatMessage) => ReactNode", description: "What goes under the words of a reply once it has ended, such as a chart. It slides open. Your messages can have fields of their own for it to read." },
      { name: "onRegenerate", type: "(id: string) => void", description: "Adds Regenerate to finished replies, called with the reply's id." },
      { name: "onRetry", type: "(id: string) => void", description: "Adds Retry to messages with an error, called with the message's id." },
      { name: "assistantName", type: "string", default: '"Kite"', description: "Shown next to the assistant's mark and used in announcements." },
      { name: "userName", type: "string", default: '"You"', description: "Names the user's messages for screen readers and gives the avatar its initials." },
      { name: "userImage", type: "string", description: "Photo URL for an avatar beside the user's messages. The initials show while it loads or if it fails; without it there is no avatar." },
      { ...classNameProp, description: "Extra classes for the root, merged last so they win. It is h-full by default." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any native div attribute, on the root." },
    ],
    tags: ["ai", "chat", "conversation", "messages", "streaming", "llm"],
  },
  {
    name: "prompt-composer",
    kind: "block",
    title: "Prompt Composer",
    description:
      "The message box of an AI chat app: a text box that grows with the message, files attached by button, drop or paste and shown as chips, a model picker, and a send button that turns into Stop while the answer streams.",
    category: "ai",
    file: block("prompt-composer"),
    example: example("prompt-composer"),
    dependencies: ["motion"],
    uses: ["model-picker"],
    whenToUse:
      "The input at the bottom of a chat or assistant screen, where people write, attach files and pick a model before they send. For a landing page hero that starts from a sentence, use Hero with Prompt.\n\nEnter sends, Shift+Enter adds a line, and an input method that is still composing (Chinese, Japanese) never sends early.\n\nonSubmit gets { text, files, model } and the box clears at once; reject the promise and the message comes back.\n\nSet status to \"streaming\" while the answer arrives and pass onStop. The send button then becomes Stop, and Escape stops too.\n\nImages show a thumbnail, and accept and maxFiles hold for dropped and pasted files as well as chosen ones. Pasting a screenshot or a copied image attaches it; pasting from Word, Excel or a web page pastes the text, even when the clipboard also holds a picture of it.\n\nOmit models to hide the picker.",
    props: [
      {
        name: "onSubmit",
        type: "(value: { text: string; files: File[]; model: string }) => void | Promise<void>",
        description: "Called on send, with the trimmed text, the attached files and the chosen model id. If the promise rejects, the message comes back.",
      },
      { name: "status", type: '"idle" | "streaming"', default: '"idle"', description: "While streaming, the send button becomes Stop and Escape stops." },
      { name: "onStop", type: "() => void", description: "Called by Stop and by Escape while streaming." },
      {
        name: "models",
        type: "{ id: string; name: string; description?: string; badge?: string }[]",
        description: "Models for the picker in the toolbar, as in Model Picker. Omit to hide the picker.",
      },
      { name: "defaultModel", type: "string", description: "The model chosen until someone picks another. Defaults to the first model." },
      { name: "placeholder", type: "string", default: '"Message Kite"', description: "Hint in the empty box." },
      { name: "maxFiles", type: "number", default: "10", description: "Most files one message can carry. Past it, a short line says so." },
      { name: "accept", type: "string", description: 'File types, as in a file input\'s accept attribute, such as "image/*,.pdf".' },
      classNameProp,
      { name: "...props", type: "ComponentProps<'form'>", description: "Any other form attribute, on the root." },
    ],
    tags: ["ai", "chat", "prompt", "composer", "attachments", "upload"],
  },
  {
    name: "ai-answer",
    kind: "block",
    title: "AI Answer",
    description:
      "An answer in the style of an AI search engine: the question, the sources as cards, the answer streaming in with numbered citations that preview their source, then a copy button and follow-up questions.",
    category: "ai",
    file: block("ai-answer"),
    example: example("ai-answer"),
    dependencies: ["motion"],
    uses: ["animated-tooltip", "copy-button", "streaming-text"],
    whenToUse:
      "An AI answer that cites its sources: a search results page, a help center assistant, a research panel. For the answer text alone, use Streaming Text, and for a draft that people check and edit, Citation Editor.\n\nPass the sources first, then everything received so far as answer, with streaming true until the stream ends.\n\nA marker such as [2] cites the source whose id is \"2\" and renders as a small numbered link: hovering or focusing it shows the source's title, site and snippet, and a click opens it in a new tab. A marker with no matching source stays text.\n\nThe source cards scroll sideways and snap when they do not fit, as on a phone.\n\nCopy and the follow-up chips appear once the answer is complete. Copy puts it on the clipboard as plain text, with markers as [n] and the sources listed under it.\n\nPicking a follow-up calls onFollowUp, and when the chips go away focus moves to the question heading.\n\nA polite live region says when the answer is ready.",
    props: [
      { name: "question", type: "string", description: "The question, shown as the heading." },
      { name: "answer", type: "string", description: "The answer so far, in the light Markdown Streaming Text reads, with markers such as [2] that cite a source by id." },
      {
        name: "sources",
        type: "{ id: string; title: string; url: string; site: string; snippet?: string }[]",
        description: "The pages the answer draws on, as cards in this order. Cards and markers are numbered by position. site gives the letter badge; snippet shows in the citation tooltip.",
      },
      { name: "streaming", type: "boolean", default: "false", description: "More of the answer may still come. Shows a caret and holds back Copy and the follow-ups." },
      { name: "followUps", type: "string[]", description: "Questions to ask next. They appear as chips, one after another, once the answer is complete." },
      { name: "onFollowUp", type: "(question: string) => void", description: "Called with the follow-up someone picked, usually to ask it." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute, on the root." },
    ],
    tags: ["ai", "search", "answer", "citations", "sources", "streaming"],
  },
  {
    name: "agent-steps",
    kind: "block",
    title: "Agent Steps",
    description:
      "The live view of an AI agent working through a task: a progress bar over a timeline of steps, each with a spinner while it runs, a check drawn when it is done and its output behind a disclosure, and Retry on a step that failed.",
    category: "ai",
    file: block("agent-steps"),
    example: example("agent-steps"),
    dependencies: ["motion"],
    uses: ["text-shimmer"],
    whenToUse:
      "Showing what a coding, research or automation agent is doing while it works through a plan. For a plan that people change before it runs, use Plan Editor; for how long each part took, Run Timeline; for the arguments and result of one call, Tool Call. For one action with a pending state, use Async Button; for an answer streaming in, use Streaming Text.\n\nPass every step with a stable id and its status, and a new array each time the agent moves on.\n\nThe running step's title shimmers, the check draws in when a step finishes, and the progress bar grows with the steps done.\n\ndetail and output wait behind a disclosure under the title, output in a monospace block. A failed step shows its detail in the open and, with onRetry, a Retry button, and focus stays on the step when Retry goes away.\n\nScreen readers hear each step that finishes or fails, never the running ones.\n\nWith reduced motion nothing spins or draws, and the running step shows a still ring around a dot.",
    props: [
      {
        name: "steps",
        type: '{ id: string; title: string; status: "pending" | "running" | "done" | "failed"; detail?: string; duration?: string; output?: string }[]',
        description: "Every step, in order. duration is shown as given, such as \"2.4s\". On a failed step, detail says why.",
      },
      { name: "title", type: "string", default: '"Working on it"', description: "Heading at the top, which also names the section and the progress bar." },
      { name: "onRetry", type: "(id: string) => void", description: "Called with the step's id when its Retry button is pressed. Without it, failed steps offer no Retry." },
      { ...classNameProp, description: "Extra classes for the section, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["ai", "agent", "steps", "progress", "timeline", "tasks"],
  },
  {
    name: "voice-mode",
    kind: "block",
    title: "Voice Mode",
    description:
      "The screen of a voice assistant: a large orb that shows it listening, thinking or speaking, live captions of the last few lines, and buttons to mute and to end.",
    category: "ai",
    file: block("voice-mode"),
    example: example("voice-mode"),
    dependencies: ["motion"],
    uses: ["voice-orb"],
    whenToUse:
      "Voice mode in an AI product: a full-screen view, a sheet over a chat, or a call with an agent. For the orb alone, use Voice Orb.\n\nPass state and level from your speech pipeline (level from an AnalyserNode on the microphone or on the reply audio) and lines from its transcripts, updating the newest line's text as words arrive.\n\nThe last three lines show as captions, the newest in full colour and older ones fading back.\n\nScreen readers hear each change of state and each finished reply, not every word; a reply counts as finished once another line follows it or the state leaves speaking.\n\nMute is a toggle button: muted, the orb rests and the status says Muted. Leave muted out and the block keeps track of it.\n\nEnd calls onEnd, where you stop the session and close the view. Set the height with className, such as min-h-dvh for a full screen.\n\nWith reduced motion, captions appear without moving and the orb holds still.",
    props: [
      { name: "state", type: '"idle" | "listening" | "thinking" | "speaking"', default: '"listening"', description: "What the assistant is doing, shown by the orb and the status line. Idle reads Ready." },
      { name: "level", type: "number", description: "Loudness of the voice being heard or spoken, from 0 to 1, passed to the orb. Leave it out and the orb moves gently on its own." },
      {
        name: "lines",
        type: '{ id: string; speaker: "user" | "assistant"; text: string }[]',
        default: "[]",
        description: "What has been said, oldest first. The last three show as captions.",
      },
      { name: "muted", type: "boolean", description: "Controlled: whether the microphone is muted. Leave it out and the block keeps track itself." },
      { name: "onMutedChange", type: "(muted: boolean) => void", description: "Called with the new value when the mute button is pressed." },
      { name: "onEnd", type: "() => void", description: "Called when the End button is pressed." },
      { name: "title", type: "string", default: '"Talk to Kite"', description: "Heading at the top, which also names the section." },
      { ...classNameProp, description: "Extra classes for the section, merged last so they win. Set the height here." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute, such as ref or tabIndex." },
    ],
    tags: ["ai", "voice", "assistant", "captions", "speech"],
  },
{
    name: "plan-editor",
    kind: "block",
    title: "Plan Editor",
    description:
      "The plan an AI agent proposes before it runs, for a person to change: steps to rename in place, remove, reorder and add to, with the risky ones marked, then Run plan or ask for another.",
    category: "agents",
    file: block("plan-editor"),
    example: example("plan-editor"),
    dependencies: ["motion"],
    uses: ["async-button", "reorder-list", "status-badge"],
    whenToUse:
      "The step between asking an agent for something and letting it go: the screen where someone reads the plan, cuts the step they did not want, puts two in the right order and only then presses Run. Reach for it wherever a run costs money, time or sends something, and for an agent that asks before it starts.\n\nOnce it is running, Agent Steps shows the same plan filling in, so hand off to that rather than keeping this one on screen; pass locked while both are up and this one reads as a plain list.\n\nSteps are controlled with steps and onStepsChange, or left to the block with defaultSteps. Every change goes through onStepsChange, including a rename, a removal, a move and an added step, so the app can save a draft plan as it is edited.\n\nEach step has a title, and optionally a detail under it, the tool it will use in monospace and a risk: low reads or can be taken back, medium writes something that can be undone, high sends, pays, deletes or deploys. The badge carries a word and a mark of its own shape, so risk never rests on colour alone; leave risk off a step that needs no flag.\n\nestimate goes beside the step count, such as \"about 4 minutes\".\n\nonRun is handed the plan as it stands and may return a promise: while it is pending the button waits, and if it rejects the button offers to try again and a line says that nothing has run.\n\nonRegenerate adds \"Ask for a new plan\" beside it, for asking the agent to think again. Without either callback the footer is left out, for a plan that is run from somewhere else on the page.\n\nKeyboard: Tab reaches each step's title, Enter or a click renames it in place, Enter saves and Escape puts the old title back; a step added and then left empty removes itself.\n\nAlt with the up or down arrow moves the step with focus. The drag handle works as Reorder List does, with Space to pick a row up, the arrows to move it, Space to drop it and Escape to put it back.\n\nTab also reaches the × that removes a step, and focus lands on the step that takes its place.\n\nA polite live region says what was renamed, moved, added or removed. With reduced motion the rows still lift and move, but instantly.\n\nFor a list whose order means something but that no agent proposed, use Reorder List on its own. For one action waiting on a yes, use Approval Card.",
    usage: `"use client"

import { useState } from "react"

import { PlanEditor, type PlanStep } from "@/components/plan-editor"

export function Plan({ proposed }: { proposed: PlanStep[] }) {
  const [steps, setSteps] = useState(proposed)
  const [running, setRunning] = useState(false)

  return (
    <PlanEditor
      steps={steps}
      onStepsChange={setSteps}
      locked={running}
      onRun={async (plan) => {
        const response = await fetch("/api/runs", { method: "POST", body: JSON.stringify({ plan }) })
        // The button says it did not start and nothing has run.
        if (!response.ok) throw new Error("The run could not be started.")
        setRunning(true)
      }}
    />
  )
}`,
    props: [
      {
        name: "steps",
        type: "PlanStep[]",
        description:
          "The steps, in order. Each is { id, title, detail?, tool?, risk? }, where risk is \"low\", \"medium\" or \"high\". Controlled: pass onStepsChange with it.",
      },
      {
        name: "defaultSteps",
        type: "PlanStep[]",
        default: "[]",
        description: "The steps to begin with when the block keeps them itself, for a plan that is not saved anywhere yet.",
      },
      {
        name: "onStepsChange",
        type: "(steps: PlanStep[]) => void",
        description: "Called with the whole plan after every rename, removal, move and addition.",
      },
      { name: "title", type: "string", default: '"Plan"', description: "Heading over the plan, which also names the section." },
      { name: "estimate", type: "string", description: "How long the run should take, as people read it, such as \"about 4 minutes\". Shown after the step count." },
      {
        name: "locked",
        type: "boolean",
        default: "false",
        description: "The plan is running: no handles, no renaming, no removing and no adding, with a live Running badge in the header.",
      },
      {
        name: "onRun",
        type: "(steps: PlanStep[]) => void | Promise<unknown>",
        description: "Called with the plan as it stands. A promise keeps the button pending; one that rejects brings back Try again and a line saying nothing has run. Without it there is no Run button.",
      },
      {
        name: "onRegenerate",
        type: "() => void | Promise<unknown>",
        description: "Called when someone asks the agent for another plan. Adds the button beside Run, and waits on a promise the same way.",
      },
      { ...classNameProp, description: "Extra classes for the section, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["ai", "agent", "plan", "steps", "reorder", "editor", "approval"],
  },
{
    name: "approval-card",
    kind: "block",
    title: "Approval Card",
    description:
      "One thing an AI agent wants to do and is waiting on a person for: the tool it would run, how risky that is, a preview of what it would send or change, and Approve or Deny with a reason.",
    category: "agents",
    file: block("approval-card"),
    example: example("approval-card"),
    dependencies: ["motion"],
    uses: ["animated-checkbox", "hold-button", "status-badge", "text-diff"],
    whenToUse:
      "One decision, shown where the person already is: beside a run, under a reply, on the page a notification links to, or as the full view of an inbox row. For drafts read one after another use Review Queue, for everything waiting across every agent Agent Inbox, and for the steps of the run itself Agent Steps.\n\nPass what the agent wants to do as title, who is asking as agent and the tool it would run as tool, which is set in monospace because it is the agent's own word for it.\n\nsummary is one line more, details are the facts of the request as label and value (To, Subject, Amount), and reason is why the agent wants it.\n\nrisk says what is at stake: low reads or does what can be undone, medium writes, high sends, pays, deletes or deploys. It shows as a badge with a mark of its own shape, so it never rests on colour, and at high risk Approve becomes a Hold Button that has to be held for a moment; a screen reader or voice control, which cannot hold, presses it twice.\n\npreview takes anything you want read before the decision, such as the draft itself or a receipt, and changes renders a Text Diff of what the request would edit.\n\nallowAlways adds \"Always allow this tool\", and what it says comes back as onApprove({ always }), so the app can stop asking; at high risk it is never offered.\n\nonApprove and onDeny may return a promise. While it runs the buttons are disabled and the one that was pressed shows a spinner; if it rejects, the card comes back with a line saying nothing was sent, and a held Approve starts over.\n\nOnce a decision is saved the card folds to a single line that says what happened, such as \"Approved · always allow this tool\" or \"Denied: hold this until Lena has read it\".\n\nPass status to keep that outside, such as when the server already knows, and onEdit to offer Edit, which hands the request back to your own editor.\n\nexpiresIn counts down in the footer, worked out in an effect so the first render is the same everywhere. Over the last half minute a polite live region says time is running out, once; when it runs out the card says it expired and onExpire is called once.\n\nWith hotkeys, which is on, Enter approves while focus is inside the card, except at high risk and except where a field or a button uses Enter itself, and Escape opens the reason field, which sends with ⌘Enter and closes with Escape, putting focus back on Deny. The reason is optional, so Deny goes through empty.\n\nWith reduced motion the decided line fades in without moving and nothing springs.",
    usage: `"use client"

import { ApprovalCard } from "@/components/approval-card"

export function Approval({ request }: { request: Request }) {
  async function decide(path: string, body: unknown) {
    const response = await fetch(path, { method: "POST", body: JSON.stringify(body) })
    // The card comes back and says nothing was sent.
    if (!response.ok) throw new Error("That could not be saved.")
  }

  return (
    <ApprovalCard
      title={request.title}
      agent={request.agent}
      tool={request.tool}
      risk={request.risk}
      details={request.details}
      allowAlways
      onApprove={({ always }) => decide(\`/api/requests/\${request.id}/approve\`, { always })}
      onDeny={(reason) => decide(\`/api/requests/\${request.id}/deny\`, { reason })}
    />
  )
}`,
    props: [
      { name: "title", type: "string", description: "What the agent wants to do, as people read it: \"Send the launch announcement to 1,240 customers\". Required." },
      {
        name: "onApprove",
        type: "(options: { always: boolean }) => void | Promise<unknown>",
        description: "Called on Approve, with whether \"Always allow this tool\" was ticked. A promise keeps the card busy; one that rejects brings it back with an error line. Required.",
      },
      {
        name: "onDeny",
        type: "(reason: string) => void | Promise<unknown>",
        description: "Called on Deny, with the reason someone typed, which may be empty. A promise behaves as onApprove's. Required.",
      },
      { name: "agent", type: "string", description: "Who is asking, such as \"Kite agent\". Shown under the title." },
      { name: "tool", type: "string", description: "The tool it would run, such as \"email.send\". Shown in monospace, and wraps rather than overflowing." },
      { name: "summary", type: "string", description: "One line more about the request, under the title." },
      {
        name: "risk",
        type: '"low" | "medium" | "high"',
        default: '"low"',
        description: "What is at stake: low reads or does what can be undone, medium writes, high sends, pays, deletes or deploys. It draws the badge, and high risk makes Approve a hold and turns Enter off.",
      },
      {
        name: "details",
        type: "{ label: string; value: string }[]",
        description: "The facts of the request, in order: To, Subject, Amount. Long values wrap, and on a phone each value goes under its label.",
      },
      { name: "reason", type: "string", description: "Why the agent wants to do it, under the details." },
      { name: "preview", type: "ReactNode", description: "What it would send or write, shown as it is: a draft, a table, a receipt." },
      {
        name: "changes",
        type: "{ before: string; after: string }",
        description: "What the request would change, rendered as a Text Diff: what goes is struck through, what comes is underlined.",
      },
      { name: "onEdit", type: "() => void", description: "Adds Edit, for changing the request before it runs. Your app opens its own editor and passes the new request back." },
      { name: "allowAlways", type: "boolean", default: "false", description: "Adds \"Always allow this tool\", whose state goes to onApprove. Never offered at high risk." },
      { name: "expiresIn", type: "number", description: "Seconds until the request expires. The countdown runs while it waits, and starts over if you pass a new number." },
      { name: "onExpire", type: "() => void", description: "Called once, when the countdown runs out. The card then says it expired." },
      {
        name: "status",
        type: '"waiting" | "approved" | "denied" | "expired"',
        description: "Controlled: what has been decided, such as from the server. Left out, the card keeps that itself.",
      },
      { name: "hotkeys", type: "boolean", default: "true", description: "Whether Enter approves and Escape opens the reason field while focus is inside the card." },
      { ...classNameProp, description: "Extra classes for the card, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["ai", "agent", "approval", "confirm", "risk", "permission", "human in the loop"],
  },
{
    name: "agent-inbox",
    kind: "block",
    title: "Agent Inbox",
    description:
      "Everything waiting on a person across every agent: approvals, questions, failures and things to read over, urgent first, each with its quick answer on the row itself.",
    category: "agents",
    file: block("agent-inbox"),
    example: example("agent-inbox"),
    dependencies: ["motion"],
    uses: ["hotkeys", "segmented-control", "status-badge"],
    whenToUse:
      "The one place someone checks when several agents are running and any of them may need a person: a home screen, a sidebar panel, the page a notification links to. For drafts read one after another use Review Queue, for one decision on a page Approval Card, and for the steps of a single run Agent Steps.\n\nPass everything waiting as items, each with a kind, the agent that is waiting and a time written for people such as \"4m ago\"; urgent items go to the top and everything else keeps the order it came in.\n\nEach kind has a mark of its own shape and a word a screen reader hears before the title, so the kind never rests on colour alone.\n\nThe tabs count what is waiting and only list the kinds that are there; the filter returns to All once the last item of its kind is settled.\n\nEach kind carries the action it needs, and only the ones you hand it: an approval gets Approve and Deny, a question an Answer field that sends with ⌘Enter and closes with Escape, a failure Retry and Dismiss, and anything read over Dismiss.\n\nA decision takes effect at once: the row leaves, the next one takes the focus, and the app is told. If what the callback returns rejects, the row comes back and says it was not saved. Take an item out of items once it is settled; until then the block keeps it out of sight, so it can come back if saving fails.\n\nA second press right after the first does not count, so a double click does not settle two.\n\nonOpen makes each title a button for the whole thing, such as an Approval Card on a page of its own.\n\nJ and K move between the rows, Enter opens the one with focus, and A approves it when it is an approval, unless someone is typing; hotkeys turns them off, which someone who dictates needs. Rows are reachable by keyboard without onOpen as well.\n\nA polite live region says what was settled and how much is left.\n\nWith reduced motion rows fade instead of collapsing and the empty state appears without moving.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { AgentInbox, type InboxItem } from "@/components/agent-inbox"

export function Inbox({ waiting }: { waiting: InboxItem[] }) {
  const router = useRouter()

  async function send(path: string, body = {}) {
    const response = await fetch(path, { method: "POST", body: JSON.stringify(body) })
    // The row comes back to the list.
    if (!response.ok) throw new Error("That could not be saved.")
    router.refresh()
  }

  return (
    <AgentInbox
      items={waiting}
      onApprove={(id) => send(\`/api/inbox/\${id}/approve\`)}
      onDeny={(id) => send(\`/api/inbox/\${id}/deny\`)}
      onAnswer={(id, text) => send(\`/api/inbox/\${id}/answer\`, { text })}
      onRetry={(id) => send(\`/api/inbox/\${id}/retry\`)}
      onDismiss={(id) => send(\`/api/inbox/\${id}/dismiss\`)}
      onOpen={(id) => router.push(\`/inbox/\${id}\`)}
    />
  )
}`,
    props: [
      {
        name: "items",
        type: '{ id: string; kind: "approval" | "question" | "failure" | "review"; title: string; agent: string; time: string; urgency?: "low" | "normal" | "high"; summary?: string }[]',
        description:
          'Everything waiting, in the order it came in. High urgency goes first, then normal, then low. time is shown as given, such as "4m ago", and summary is a line or two under the title.',
      },
      { name: "title", type: "string", default: '"Waiting on you"', description: "Heading over the list, which also names the section." },
      {
        name: "onApprove",
        type: "(id: string) => void | Promise<unknown>",
        description: "Called when an approval is approved, with Approve or the A key. A promise that rejects brings the row back. Without it, approvals offer no Approve.",
      },
      {
        name: "onDeny",
        type: "(id: string) => void | Promise<unknown>",
        description: "Called when an approval is denied. A promise that rejects brings the row back. Without it, approvals offer no Deny.",
      },
      {
        name: "onAnswer",
        type: "(id: string, text: string) => void | Promise<unknown>",
        description: "Called with what someone typed in a question's field. A promise that rejects brings the row back. Without it, questions have no field.",
      },
      {
        name: "onRetry",
        type: "(id: string) => void | Promise<unknown>",
        description: "Called when a failure is tried again. A promise that rejects brings the row back.",
      },
      {
        name: "onDismiss",
        type: "(id: string) => void | Promise<unknown>",
        description: "Called when a failure or something read over is dismissed. A promise that rejects brings the row back.",
      },
      {
        name: "onOpen",
        type: "(id: string) => void",
        description: "Called with the id when a row's title is pressed, to open the whole thing. Without it the titles are plain text and the rows themselves take the keyboard.",
      },
      { name: "hotkeys", type: "boolean", default: "true", description: "Whether J, K and A work. Turn them off where single letters belong to something else, or for someone who dictates (WCAG 2.1.4)." },
      { name: "empty", type: "ReactNode", description: "Shown once nothing is waiting, in place of the default line. It takes the focus when the last row is settled." },
      { ...classNameProp, description: "Extra classes for the section, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute, such as ref or aria-describedby." },
    ],
    tags: ["ai", "agent", "inbox", "approvals", "queue", "notifications", "keyboard"],
  },
{
    name: "run-timeline",
    kind: "block",
    title: "Run Timeline",
    description:
      "A waterfall of one agent run: every model call, tool call, sub-agent and wait as a bar on a shared time axis, nested under the span it happened inside, with the detail of whichever row is chosen.",
    category: "agents",
    file: block("run-timeline"),
    example: example("run-timeline"),
    dependencies: ["motion"],
    uses: ["segmented-control", "status-badge"],
    whenToUse:
      "Where the question is where a run's time went: the trace of one run, the page someone opens after it took three minutes, a panel beside a chat while it works. For what the agent is doing rather than when, use Agent Steps, which is the same plan without an axis; for one call in a chat or a log, use Tool Call; for who spawned whom and what each cost, use Agent Tree.\n\nBars are laid out from the times you pass, so it answers what overlapped, what waited on a person and which call was slow.\n\nEach span is { id, label, kind?, start, end?, status, parentId?, detail? }, with start and end in milliseconds from the beginning of the run. A span with a parentId is indented under it, however the array is ordered; the order within a parent is the order you pass.\n\nA span with no end is still going: its bar is open-ended and grows to now, so pass now in milliseconds and tick it while anything runs, with an interval or a frame loop. Leave now out once the run is over.\n\nA span that has not begun shows as a faint tick at its start, and the axis stretches to cover it, so a plan laid out in advance keeps the axis still while it fills in.\n\nThe header counts the time that has passed, how many spans there are and the slowest of them, which is the one to look at first.\n\nStatus draws the bar: done and running take the theme's primary, failed the destructive colour, waiting the theme's --warning if it has one, and each row carries a mark of its own shape before the label, so nothing rests on colour alone.\n\nThe kind filter appears once there is more than one kind, and keeps the rows of that kind at the depth they sit at; the header's totals stay about the whole run.\n\nKeyboard: every row is a button, so Tab reaches it and Enter or Space chooses it.\n\nThe chosen row opens the detail under the chart with the kind, the times, how long it took and its detail text, and onSelect is called with its id for a panel of your own. selected with onSelect controls the choice; defaultSelected picks the row that is open to begin with.\n\nA screen reader hears each row's kind, status, how long it took and when it started.\n\nBars grow in from their start, a little after one another; with reduced motion they are simply there. At phone width the label column narrows, every other time on the axis is dropped and the per-span times move into the detail, so nothing overflows.",
    usage: `"use client"

import { useEffect, useState } from "react"

import { RunTimeline, type RunSpan } from "@/components/run-timeline"

export function Trace({ spans, startedAt }: { spans: RunSpan[]; startedAt: number }) {
  const running = spans.some((span) => span.end === undefined && span.status !== "pending")
  const [now, setNow] = useState<number>()

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setNow(Date.now() - startedAt), 200)
    return () => clearInterval(timer)
  }, [running, startedAt])

  return <RunTimeline spans={spans} now={running ? now : undefined} />
}`,
    props: [
      {
        name: "spans",
        type: '{ id: string; label: string; kind?: "model" | "tool" | "agent" | "wait"; start: number; end?: number; status: "pending" | "running" | "done" | "failed" | "waiting"; parentId?: string; detail?: string }[]',
        description:
          "Every span of the run. start and end are milliseconds from the start of the run; leave end out while the span is still going. parentId indents it under another span. Required.",
      },
      {
        name: "now",
        type: "number",
        description: "Milliseconds since the run began. It ends the open bars and the axis, so tick it while anything runs and leave it out once nothing does.",
      },
      { name: "title", type: "string", default: '"This run"', description: "Heading over the chart, which also names the section." },
      { name: "selected", type: "string | null", description: "The id of the span whose detail shows. Controlled: pass onSelect with it." },
      { name: "defaultSelected", type: "string", description: "The span that is open to begin with, when the block keeps the choice itself. None, if left out." },
      { name: "onSelect", type: "(id: string) => void", description: "Called with the id of the span that was chosen, such as to open it in a panel of your own." },
      { ...classNameProp, description: "Extra classes for the section, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["ai", "agent", "timeline", "waterfall", "trace", "spans", "observability"],
  },
{
    name: "agent-tree",
    kind: "block",
    title: "Agent Tree",
    description:
      "A lead AI agent and the agents it spawned, as a tree: each one's status, task and what it used, with the totals of a branch rolled up while it is closed.",
    category: "agents",
    file: block("agent-tree"),
    example: example("agent-tree"),
    dependencies: ["motion"],
    whenToUse:
      "A run where one agent hands work to others and someone has to see the shape of it: which agent is still going, which failed, which is waiting on a person, and where the tokens and the money went. Reach for it in a trace view, a sidebar beside a run, or the page a cost alert links to. For when things happened and what overlapped, use Run Timeline; for the steps of a single agent, use Agent Steps; for spend against a budget, use Usage Meter.\n\nNodes are { id, name, task?, status, children?, tokens?, cost?, duration? }, nested as deep as the run goes, and nodes takes several leads if there are several.\n\ntokens and cost are what that agent used on its own: while a branch is closed its row shows the total of everything under it, in bolder type, and a screen reader hears that the totals include the agents under it, so closing a branch never hides spend.\n\nThe header counts every agent, all the tokens, all the money and how many are running. cost is a number in whole currency units, formatted with currency and locale.\n\nStatus is pending, running, done, failed or waiting, each with a mark of its own shape and a word a screen reader hears before the name, so it never rests on colour alone; a running agent's mark breathes, and holds still with reduced motion.\n\nA task is cut to one line until its row is chosen or its branch is open, then it reads in full.\n\nA polite live region says which agents finished or failed while the tree was on screen, and nothing about what was already there when it mounted.\n\nIt is a real tree to a screen reader. One row is in the tab order; from there the up and down arrows move through the rows that are open, the right arrow opens a branch and then steps into it, the left arrow closes a branch or goes to its parent, Home and End go to the ends, and Enter or Space chooses a row.\n\nChosen rows report onSelect, with selected and onSelect to control it or defaultSelected to start somewhere. expanded with onExpandedChange controls which branches are open; defaultExpanded sets the ones to start with, and every branch is open if neither is given.\n\nBranches open to their height, and instantly with reduced motion. At phone width the token count gives way and the cost and the time stay.",
    props: [
      {
        name: "nodes",
        type: '{ id: string; name: string; task?: string; status: "pending" | "running" | "done" | "failed" | "waiting"; children?: AgentNode[]; tokens?: number; cost?: number; duration?: string }[]',
        description:
          "The lead agents, each with the ones it spawned under it. tokens and cost are that agent's own; duration is shown as given, such as \"1m 12s\". Required.",
      },
      { name: "title", type: "string", default: '"Agents"', description: "Heading over the tree, which also names the section and the tree itself." },
      { name: "expanded", type: "string[]", description: "The ids of the open branches. Controlled: pass onExpandedChange with it." },
      { name: "defaultExpanded", type: "string[]", description: "The branches to open to begin with. Every branch, if left out." },
      { name: "onExpandedChange", type: "(expanded: string[]) => void", description: "Called with the ids of the open branches after one is opened or closed." },
      { name: "selected", type: "string | null", description: "The id of the chosen agent, whose task reads in full. Controlled: pass onSelect with it." },
      { name: "defaultSelected", type: "string", description: "The agent chosen to begin with, when the block keeps the choice itself." },
      { name: "onSelect", type: "(id: string) => void", description: "Called with the id of the agent that was chosen, such as to open its own trace." },
      { name: "currency", type: "string", default: '"USD"', description: "ISO 4217 code for what the costs are in, such as \"EUR\"." },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description: `Who the money is formatted for. ${localeNote}`,
      },
      { ...classNameProp, description: "Extra classes for the section, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["ai", "agent", "tree", "sub-agents", "hierarchy", "tokens", "cost"],
  },
{
    name: "autonomy-control",
    kind: "block",
    title: "Autonomy Control",
    description:
      "Which tools an AI agent may use on its own: Allow, Ask or Never beside every tool, in groups, with presets that set them all at once and tools that send or delete marked out.",
    category: "agents",
    file: block("autonomy-control"),
    example: example("autonomy-control"),
    dependencies: ["motion"],
    uses: ["segmented-control", "status-badge"],
    whenToUse:
      "The settings page, or the panel, where someone decides how much an agent may do without being asked: per project, per agent, or the first time a tool comes up. For what an agent is doing right now use Agent Steps, for one decision it is waiting on Approval Card, and for everything waiting across agents Agent Inbox.\n\nPass every tool the agent can reach as tools, each with an id, a name people would use, what it does as description, and risk: low reads or does what can be undone, medium writes, high sends, pays, deletes or deploys.\n\ngroup puts tools under a heading, in the order they come in, and tools with no group come first under none. Medium and high risk carry a badge with a mark of its own shape; low risk carries none, because reading is the quiet default.\n\nEach row is three real radios, so the arrow keys move between Allow, Ask and Never as people expect and a screen reader hears the tool's name with each. value is what every tool is set to, by id, and a tool that is not in it asks; pass it with onValueChange, or defaultValue to let the block keep it.\n\nThe heading counts where things stand, such as \"4 allow · 3 ask · 2 never\".\n\nEach group heading has Allow, Ask and Never of its own that set every tool under it in one press, and the preset bar sets the lot: Read-only, Ask to write, Full autonomy, each by risk. The bar shows Custom as soon as the tools no longer match one, and picking Custom changes nothing.\n\nHigh risk is handled apart. Without allowHighRisk, Allow is off for those tools: the radio is disabled, a note under the rows says why, and presets and group setters leave them at Ask, whatever the value says.\n\nWith allowHighRisk, presets and group setters do set them, because that is what the preset says it does, but choosing Allow on the row itself asks once more in the row, under it, with Keep asking and Yes, allow it; focus stays on the radio, and a polite live region says what is waiting to be confirmed. Everything the block changes is said there too, never on mount.\n\nWith reduced motion the confirm opens without sliding and the preset pill moves without springing. At phone width the three choices drop under the tool they belong to and nothing overflows.",
    usage: `"use client"

import { AutonomyControl, type AutonomyValue } from "@/components/autonomy-control"

export function Permissions({ tools, saved }: { tools: AutonomyTool[]; saved: AutonomyValue }) {
  const [value, setValue] = useState(saved)

  return (
    <AutonomyControl
      tools={tools}
      value={value}
      onValueChange={(next) => {
        setValue(next)
        void fetch("/api/agent/tools", { method: "PUT", body: JSON.stringify(next) })
      }}
    />
  )
}`,
    props: [
      {
        name: "tools",
        type: '{ id: string; name: string; description?: string; risk: "low" | "medium" | "high"; group?: string }[]',
        description: "Every tool the agent can reach, in the order they should be read. risk draws the badge and decides whether Allow needs confirming. Required.",
      },
      {
        name: "value",
        type: 'Record<string, "allow" | "ask" | "never">',
        description: "Controlled: what each tool is set to, by id. A tool that is not in it asks. Without allowHighRisk, allow on a high-risk tool is shown and acted on as ask.",
      },
      {
        name: "defaultValue",
        type: 'Record<string, "allow" | "ask" | "never">',
        description: "What each tool starts at when the app does not keep that itself.",
      },
      {
        name: "onValueChange",
        type: '(value: Record<string, "allow" | "ask" | "never">) => void',
        description: "Called with the whole setting after every change, whether it came from a row, a group or a preset.",
      },
      { name: "title", type: "string", default: '"What the agent may do alone"', description: "Heading at the top, which also names the section." },
      {
        name: "presets",
        type: "{ id: string; label: string; levels: Record<\"low\" | \"medium\" | \"high\", \"allow\" | \"ask\" | \"never\"> }[]",
        description: "The preset bar, each setting every tool by how risky it is. Read-only, Ask to write and Full autonomy, exported as autonomyPresets, if left out.",
      },
      {
        name: "allowHighRisk",
        type: "boolean",
        default: "false",
        description: "Lets high-risk tools be set to Allow at all. Without it they stop at Ask, and the row says why.",
      },
      { name: "footer", type: "ReactNode", description: "A note of your own under the rows, such as where these settings apply." },
      { ...classNameProp, description: "Extra classes for the card, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["ai", "agent", "autonomy", "permissions", "tools", "settings", "risk"],
  },
  {
    name: "dashboard-shell",
    kind: "block",
    title: "Dashboard Shell",
    description:
      "The frame of an app's dashboard: a sidebar of grouped links that collapses to icons, a sticky top bar with search, notifications and the account menu, and the page beside them. On phones the sidebar opens as a drawer.",
    category: "dashboard",
    file: block("dashboard-shell"),
    example: example("dashboard-shell"),
    uses: ["animated-tooltip", "command-palette"],
    whenToUse:
      "The frame around every page of a dashboard, an admin panel or another signed-in app. For a marketing site use Floating Navbar, and for documentation Docs Shell.\n\nIn Next.js render it once, in a client component in the app's layout.tsx, with current={usePathname()} and onNavigate={router.push}, so the sidebar and top bar stay put while pages change. Links stay plain anchors, so middle clicks and new tabs still work. current matches an href exactly, so on a nested page pass the href of its section.\n\nGive every nav item a 16px icon. The button at the left of the top bar collapses the sidebar to those icons, with each label in a tooltip, and the choice holds in memory until the page reloads.\n\nBelow lg the sidebar is a drawer opened from the menu button. Focus moves to the current page and stays inside, and Escape, a click outside or a link closes it and returns focus to the button.\n\nIn a right-to-left page the sidebar sits on the right, the drawer slides in from the right, and the bar and its panels mirror.\n\nSearch opens a Command Palette over the nav and search.items, from the button, ⌘K or /. notifications adds a bell, marked with a dot while any are unread, that opens a panel of them.\n\nThe shell is a whole page. The sidebar is as tall as the window and the page scrolls under the sticky top bar, so render it at the root of the layout, not inside a scrolling panel.\n\nThe bar sets scroll-padding-top on html to 5rem, its height plus a gap, so anchor links, Skip to content and keyboard focus land below it.",
    props: [
      {
        name: "brand",
        type: "{ label: string; href: string; logo?: ReactNode }",
        description: "Name and mark at the top of the sidebar, and in the top bar below lg. It links home. Without a logo, the first letter shows on the primary colour.",
      },
      {
        name: "nav",
        type: "{ label?: string; items: { label: string; href: string; icon?: ReactNode; badge?: string }[] }[]",
        description: "Groups of links in the sidebar, the drawer and search. badge is a short count or word after the label. While the sidebar is collapsed, a dot stands in for it.",
      },
      {
        name: "navHeader",
        type: "ReactNode | ((collapsed: boolean) => ReactNode)",
        description: "Between the brand and the links, in the sidebar and the drawer, such as a project to switch. A function is told whether the sidebar is collapsed, which leaves it 36px of width.",
      },
      { name: "current", type: "string", description: "The href of the page shown. The link with exactly this href gets aria-current=\"page\" and the active style." },
      {
        name: "user",
        type: "{ name: string; email?: string; image?: string }",
        description: "At the foot of the sidebar and in the account menu. image is a photo URL. Without one, the initials show.",
      },
      {
        name: "userMenu",
        type: "{ label: string; href?: string; onSelect?: () => void }[]",
        default: "[]",
        description: "Links and actions in the account menu, under the name.",
      },
      {
        name: "search",
        type: "{ label?: string; items?: CommandPaletteItem[] } | null",
        default: "{}",
        description: "The search button and its Command Palette, which lists every nav link, then items. label defaults to \"Search\". null hides both, and the shortcuts.",
      },
      {
        name: "notifications",
        type: "{ id: string; title: string; description?: ReactNode; time?: string; href?: string; unread?: boolean }[]",
        description: "A bell in the top bar, marked with a dot while any are unread, that opens a panel of these, newest first. time is shown as given, such as \"2h ago\". Leave it out to hide the bell.",
      },
      {
        name: "onNotificationsOpenChange",
        type: "(open: boolean) => void",
        description: "Called when the notifications open and when they close, such as to mark them read.",
      },
      { name: "actions", type: "ReactNode", description: "More controls in the top bar, before the bell, such as the main action." },
      {
        name: "onNavigate",
        type: "(href: string) => void",
        description: "Called with the href when a link in the shell or a search result is chosen with a plain click or Enter. Pass router.push to stay on the client. Without it, links load the page.",
      },
      { name: "children", type: "ReactNode", description: "The page, in a main element with padding and a width of at most 80rem." },
      { ...classNameProp, description: "Extra classes for the root, merged last so they win." },
      { name: "...props", type: "ComponentProps<'div'>", description: "Any other div attribute, on the root, such as onClickCapture." },
    ],
    tags: ["dashboard", "app-shell", "sidebar", "layout", "navigation", "admin"],
    previewHeight: 760,
  },
  {
    name: "cash-flow-chart",
    kind: "block",
    title: "Cash Flow",
    description:
      "A dashboard card of income against spending by month, with a 3, 6 or 12 month range and the totals for it: income, spending and the net saved with its share of income, which roll to their new values when the range changes.",
    category: "dashboard",
    file: block("cash-flow-chart"),
    example: example("cash-flow-chart"),
    uses: ["bar-chart", "number-ticker", "segmented-control"],
    whenToUse:
      `The overview page of a personal finance, budgeting or bookkeeping app, wherever people ask whether more came in than went out. For one month's spending split by category, use Spending Breakdown; for the bars alone, Bar Chart.\n\nPass every month you have, oldest first; the range control picks how many of the latest months the card shows, and the totals follow it. Spending counts the same whether you store it as a negative or a positive number.\n\nMonths and money are formatted with Intl in UTC with locale and currency, never the browser's defaults, so every prop can come from a server page.\n\nThe card fills its column, so place it straight into a grid; in a row taller than its content, such as beside Spending Breakdown, the bars grow to fill the card.\n\n${positiveNote}\n\nChanging the range is announced with the new totals, and the bars are a keyboard stop of their own with a table for screen readers.`,
    props: [
      {
        name: "months",
        type: "{ month: string; income: number; spending: number; partial?: boolean }[]",
        description:
          'Months, oldest first. month is "2026-06". spending may be negative or positive. Mark the month still under way partial: its bars are hatched, it counts in the totals, and the chart name and the announcement add "December so far".',
      },
      { name: "title", type: "string", default: '"Cash flow"', description: "Heading of the card, which also names it for screen readers." },
      { name: "description", type: "ReactNode", description: "A line under the heading, such as which accounts are counted." },
      { name: "actions", type: "ReactNode", description: "Controls at the end of the header, after the range control, such as a View all link." },
      {
        name: "ranges",
        type: "(3 | 6 | 12)[]",
        default: "[3, 6, 12]",
        description: "The choices in the range control, in months. With one choice or none, the control is hidden.",
      },
      {
        name: "defaultRange",
        type: "3 | 6 | 12",
        default: "6",
        description: "The range shown first. When ranges leaves it out, the longest range is shown.",
      },
      {
        name: "labels",
        type: "{ income?: string; spending?: string; net?: string; share?: string; over?: string; partial?: string }",
        description:
          'Other names for the figures, such as "Came in" for the income. share follows how much of the income was saved, "23% of income", over how much more was spent, "12% more than income", and partial a month still under way, "so far". Any left out keep theirs.',
      },
      { name: "currency", type: "string", default: '"USD"', description: "Currency of every amount." },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description:
          `Locale of the numbers and month names. ${localeNote} ${dateNote}`,
      },
      { ...classNameProp, description: "Extra classes for the card, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["dashboard", "finance", "cash flow", "income", "spending", "chart"],
  },
  {
    name: "spending-breakdown",
    kind: "block",
    title: "Spending Breakdown",
    description:
      "A dashboard card of one period's spending by category: a donut beside a list ranked largest first with each amount, share and change against the period before, where a row and its slice highlight each other.",
    category: "dashboard",
    file: block("spending-breakdown"),
    example: example("spending-breakdown"),
    uses: ["donut-chart"],
    whenToUse:
      "The overview or budgets page of a personal finance app, to show where a month's money went and what changed since the month before. For income against spending over months use Cash Flow, and for a split without changes, such as a portfolio by asset class, Donut Chart alone.\n\nPass each category's amount and, for the change, previous; the card ranks them itself. What was spent is a positive amount.\n\nAn amount of zero or less was not spent, so it has no slice and adds nothing to the total, and one below zero is listed last as a refund, in --positive if your theme defines it.\n\nA rise shows ▲ in the destructive colour and a fall ▼ in a quiet one, because less spending is the good direction, and the arrow carries the direction so it never rests on colour alone.\n\nWith more than about eight categories, pass top, and the smallest share one row.\n\nHovering, focusing or tapping a row highlights its slice and shows it in the donut's hole, and hovering or tapping a slice highlights its row.\n\nThe list is one tab stop with the arrow keys, Home and End between rows, and each row reads its amount, share and change, with the change's direction in words.\n\nGive a category href, such as the way to its transactions, and its row is a link with a tab stop of its own. Inside an app's shell, pass onNavigate={router.push} from a client component, so a plain click or Enter on a row moves on the client and the shell keeps its state. Every other prop can come from a server page.",
    props: [
      {
        name: "categories",
        type: "{ id: string; label: string; amount: number; previous?: number; href?: string }[]",
        description: "The categories, in any order; the list ranks them, largest first. amount is what was spent, and below zero it is a refund. previous is the amount in the period before, for the change. href makes the row a link.",
      },
      { name: "top", type: "number", description: "How many of the largest have a row and a slice of their own. The rest share one, after them. Without it, every category has its own." },
      { name: "rest", type: "{ label?: string; href?: string }", description: 'What the rest are called together, "Other" unless you say, and where their row leads.' },
      {
        name: "heads",
        type: "{ label: string; amount: string; share: string; change: string }",
        description: 'What to write over the figures in the list, such as { label: "Category", amount: "Spent", share: "Share", change: "Since October" }. Without it, nothing is.',
      },
      { name: "period", type: "string", description: 'The period shown, such as "November", beside the heading and in the chart\'s name.' },
      { name: "title", type: "string", default: '"Spending by category"', description: "Heading of the card, which also names it for screen readers." },
      { name: "description", type: "ReactNode", description: "A line under the heading, such as which accounts are counted." },
      { name: "actions", type: "ReactNode", description: "Controls at the end of the header, after the period, such as a View all link." },
      { name: "currency", type: "string", default: '"USD"', description: "Currency of every amount." },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description:
          `Locale of the amounts and shares. ${localeNote}`,
      },
      {
        name: "onNavigate",
        type: "(href: string) => void",
        description: "Called with a row's href on a plain click or Enter, instead of loading the page. Pass router.push to stay on the client. Clicks with a modifier key and middle clicks keep the browser's way.",
      },
      { ...classNameProp, description: "Extra classes for the card, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["dashboard", "finance", "spending", "categories", "budget", "chart"],
  },
  {
    name: "stat-cards",
    kind: "block",
    title: "Stat Cards",
    description:
      "A row of KPI cards for the top of a dashboard, each with a label, its value, its change against the last period as a badge with an arrow and a sign, and a sparkline of its trend.",
    category: "dashboard",
    file: block("stat-cards"),
    example: example("stat-cards"),
    uses: ["number-ticker", "sparkline"],
    whenToUse:
      `The headline figures at the top of a dashboard's overview: balances, revenue, active users, spend. Four cards suit most pages. For a figure people need to read over time use Area Chart, and for proof numbers on a marketing page use Stats with Ticker.\n\nThe grid follows its own width, not the window's: one column, two from 32rem and four from 56rem, so it fits beside a sidebar as well as across a page.\n\nPass change as a fraction against the previous period with changeLabel naming it, such as "vs last month", and set goodWhen to "down" for figures where less is better, such as spending or churn. The badge and the sparkline then take the good or the bad colour together, and an arrow and a sign carry the direction for anyone who cannot tell the colours apart. ${positiveNote}\n\nValues show as they are from the first paint, so a dashboard never flashes $0, and roll when they change, each on its own line so nothing around them moves. Whole amounts of currency drop the cents.\n\nScreen readers hear each label, value and change in words, and the direction of the sparkline.\n\nIt uses no hooks, so it renders in React Server Components.`,
    props: [
      {
        name: "stats",
        type: '{ id: string; label: string; value: number; format?: "currency" | "number" | "percent"; change?: number; changeLabel?: string; trend?: number[]; goodWhen?: "up" | "down" }[]',
        description:
          "The cards, in order. format defaults to currency. change is a fraction, 0.024 for 2.4%; one that rounds to zero shows as flat. trend is the recent values, oldest first. goodWhen defaults to \"up\".",
      },
      { name: "currency", type: "string", default: '"USD"', description: "Currency of values formatted as currency." },
      { name: "locale", type: "string", default: '"en-US"', description: `Locale of every number. ${localeNote}` },
      { ...classNameProp, description: "Extra classes for the section, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute, such as aria-label to name the row." },
    ],
    tags: ["dashboard", "kpi", "stats", "metrics", "finance", "sparkline"],
  },
  {
    name: "watchlist",
    kind: "block",
    title: "Watchlist",
    description:
      "A card of symbols to keep an eye on, each row with its name, a sparkline of recent prices, the last price and the change on the day, sorted by symbol, price or change from a small control.",
    category: "dashboard",
    file: block("watchlist"),
    example: example("watchlist"),
    dependencies: ["motion"],
    uses: ["number-ticker", "segmented-control", "sparkline"],
    whenToUse:
      `Stocks, funds or coins someone follows, beside a portfolio or on an investing dashboard. For positions with shares, value and weight, use Holdings, and for one symbol over time use Area Chart.\n\nPass each symbol's last price, its change on the day as a fraction and its recent closes, oldest first.\n\nThe badge takes the colour of the day's change, so each row reads up or down at a glance, and an arrow and a sign carry it without colour. The sparkline is of many days, so it takes no side. ${positiveNote}\n\nThe control sorts by symbol from A to Z, by price from highest, or by change from the biggest gain; rows slide to their new places, and screen readers hear the new order.\n\nGive a row href to make it a link to the symbol's page; rows without one are plain. In an app, pass onNavigate={router.push} from a client component, so a plain click or Enter on a row moves on the client and a Dashboard Shell around the card keeps its state; modifier and middle clicks still open the link the browser's way.\n\nPrices are Number Tickers, so new prices roll their digits, and a list sorted by price or change moves its rows. The columns have fixed widths, so prices and badges line up and nothing shifts while digits roll; on narrow cards the name is cut short with an ellipsis.\n\nA price below the currency's smallest unit keeps four significant digits, so $0.0042 never reads $0.00.\n\nactions sits at the end of the header, after the sort control, for a link to the full list.`,
    props: [
      {
        name: "items",
        type: "{ symbol: string; name: string; price: number; change: number; history: number[]; href?: string }[]",
        description:
          "The symbols, each with a unique symbol. change is the change on the day as a fraction, -0.0086 for -0.86%. history is recent prices, oldest first.",
      },
      { name: "title", type: "string", default: '"Watchlist"', description: "Heading of the card, which also names the section." },
      { name: "description", type: "ReactNode", description: "Line under the heading, such as what the prices and lines cover." },
      { name: "actions", type: "ReactNode", description: "Controls at the end of the header, such as a link to the full list." },
      { name: "defaultSort", type: '"symbol" | "price" | "change"', default: '"symbol"', description: "The order shown first." },
      {
        name: "onNavigate",
        type: "(href: string) => void",
        description: "Called with a row's href on a plain click or Enter, instead of loading the page. Pass router.push to stay on the client. Clicks with a modifier key and middle clicks keep the browser's way.",
      },
      { name: "currency", type: "string", default: '"USD"', description: "Currency of the prices." },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description: `Locale of every number. ${localeNote}`,
      },
      { ...classNameProp, description: "Extra classes for the card, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["dashboard", "watchlist", "stocks", "investing", "finance", "sparkline"],
  },
  {
    name: "transactions-table",
    kind: "block",
    title: "Transactions Table",
    description:
      "Every transaction in one place: search, filters for category, account, money in or out and status, and a date range above a sortable, paginated table, with a receipt for each row and a CSV export of what matches.",
    category: "dashboard",
    file: block("transactions-table"),
    example: example("transactions-table"),
    uses: ["data-table", "number-ticker", "segmented-control"],
    whenToUse:
      `The transactions page of a personal finance, banking or expense app, where people find a payment, see what they spent on something and export it. For a short list of recent transactions on an overview page, use Data Table on its own.\n\nPass the transactions as plain data with ISO dates and signed amounts, negative for money out. Mark a move between someone's own accounts, such as into savings or to pay off a card, with transfer: the table lists it and leaves it out of the money in and out. ${positiveNote}\n\nA date may carry a time; one without an offset is read as UTC, and each transaction's day in UTC is what the table shows, marks up, filters and sorts by, so the server and every browser agree. A date that is not ISO, or names no real day such as February 30, shows a dash, goes last when sorted by date and only appears under All time.\n\nThe block filters, sorts and pages them in the browser, so for tens of thousands of rows filter on the server and pass what comes back.\n\nSearch matches the description, merchant, category, account and note, ignoring case and accents, and amounts as people write them, such as 12.50, $12.50 or 1,250.\n\nThe range counts back from today, which defaults to the newest transaction's date so the page prerenders without a clock; pass today to pin it. The category and account choices come from the data.\n\nWhere the block is narrower than 36rem, the four filters fold behind a Filters button, the date and category move under each description and Pending under its amount, so the table fits a 360px screen.\n\nThe count of matches and the money in and out update as the filters change, and screen readers hear the count. Clear filters moves focus to that count, so a phone's keyboard stays closed.\n\nTo keep the filters in the address, so that a reload keeps them and other pages can link to part of the list, pass filters and onFiltersChange. The list follows each key at once, and onFiltersChange waits for a pause, because Safari stops a page that changes its address too often.\n\nA new filter returns to the first page and keeps the sort. A header sorts one way, then the other, and a third press returns to newest first.\n\nEnter on a row's description, or a click on the row, opens its receipt in a native modal dialog with every field and the note. Escape, the close button or a click outside closes it, and focus returns to the row. It returns there too when a dialog that onEdit opened closes or, if the row is gone by then, to the one in its place.\n\nExport CSV downloads the matching rows in the table's order, with ISO dates and amounts as plain numbers; text a spreadsheet would run as a formula starts with an apostrophe.`,
    props: [
      {
        name: "transactions",
        type: '{ id; date; description; merchant?; category; account; amount; status: "posted" | "pending"; note?; transfer?: boolean }[]',
        description: "Every transaction, in any order. date is an ISO date such as 2026-11-03, or a date and time, read as UTC without an offset. amount is in major units and negative for money out, and account is the name people know it by. merchant's initials mark the row. transfer says the money moved between the person's own accounts.",
      },
      { name: "title", type: "string", default: '"Transactions"', description: "Heading above the toolbar, and the table's name for screen readers." },
      { name: "description", type: "ReactNode", description: "Line under the heading." },
      { name: "today", type: "string", description: "ISO date the ranges count back from: the last 30 or 90 days, or since January 1. Defaults to the newest transaction's date, never the clock." },
      { name: "pageSize", type: "number", default: "10", description: "Rows per page." },
      {
        name: "filters",
        type: '{ query?: string; range?: "30d" | "90d" | "year" | "all"; category?: string; account?: string; direction?: "in" | "out"; status?: "posted" | "pending" }',
        description:
          "What narrows the list, for an app that keeps it, such as in the address. What is left out narrows nothing, and neither does a range, direction or status that is none of these. Without this prop the table keeps its own. The type is exported as TransactionFilters.",
      },
      {
        name: "onFiltersChange",
        type: "(filters: TransactionFilters) => void",
        description: "Called 300 ms after the last key or choice, with every filter that narrows the list.",
      },
      {
        name: "mark",
        type: "(transaction: Transaction) => ReactNode",
        description: "Draws what stands before each row, and larger on its receipt, such as the category's icon in a circle of 2rem. Defaults to the initials. Screen readers skip it, so put nothing in it to press.",
      },
      {
        name: "totals",
        type: "(transactions: Transaction[]) => { in: number; out: number }",
        description: "Adds up the money in and out that the table shows for the transactions it lists, when your app counts it another way, such as a refund as that much less spent. By default every amount above zero is in and every one below is out, transfers aside.",
      },
      {
        name: "onEdit",
        type: "(transaction: Transaction) => void",
        description: "Adds an Edit button to a transaction's receipt. It closes the receipt and calls this with the transaction.",
      },
      { name: "currency", type: "string", default: '"USD"', description: "ISO currency code for every amount." },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description: `Locale for numbers, dates and sorting. Dates are shown in UTC. ${localeNote} ${dateNote}`,
      },
      { ...classNameProp, description: "Extra classes for the section, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute, on the root." },
    ],
    tags: ["transactions", "table", "filters", "search", "csv", "finance", "banking", "dashboard"],
    previewHeight: 900,
  },
  {
    name: "accounts-overview",
    kind: "block",
    title: "Accounts Overview",
    description:
      "A dashboard card of every account grouped as cash, credit and investments, each group with its total and the net worth at the top, with how much of a credit limit is used and payment cards drawn in code.",
    category: "dashboard",
    file: block("accounts-overview"),
    example: example("accounts-overview"),
    uses: ["number-ticker"],
    whenToUse:
      `The accounts page of a personal finance or banking app, or a column of its overview: what each account holds and what it all adds up to. For headline figures alone use Stat Cards, and for an account's history use Area Chart.\n\nChecking and savings count as cash, credit as money owed and brokerage as investments; credit balances count against the net worth whichever sign you store them with.\n\nGive a credit account limit and it shows a bar of how much is used, with the percentage and what is still available; past the limit the overage turns destructive beyond a notch and says so in words.\n\nchange is a fraction against the previous period, shown as a badge with an arrow and a sign; owing more on credit reads as bad news. ${positiveNote} Say what the changes compare with in description.\n\ncards are drawn from theme tokens with a chip, the last four digits, the holder and the expiry, and no card network marks: debit in the foreground colour, credit in the primary colour, and a frozen card in grey with a Frozen tag. Screen readers hear each card as one sentence.\n\nFigures are Number Tickers that show their values from the first paint and roll when they change.\n\nFrom 48rem of its own width the cards sit in a column beside the accounts, and below that under them.\n\nThe block uses no hook but useId, so it renders in Server Components.`,
    props: [
      {
        name: "accounts",
        type: '{ id: string; name: string; kind: "checking" | "savings" | "credit" | "brokerage"; balance: number; last4?: string; limit?: number; change?: number }[]',
        description:
          "The accounts, in order within their groups. For credit, balance is what is owed and either sign works. limit draws the credit used as a bar. change is a fraction, 0.033 for 3.3%.",
      },
      {
        name: "cards",
        type: '{ id: string; name: string; last4: string; holder: string; expires: string; kind: "debit" | "credit"; accountId?: string; frozen?: boolean }[]',
        default: "[]",
        description: 'Payment cards to draw. expires is printed as given, such as "08/29". accountId names the linked account under the card. frozen greys the card out and tags it Frozen.',
      },
      { name: "title", type: "string", default: '"Accounts"', description: "Heading of the card, which also names the section." },
      { name: "description", type: "ReactNode", description: "Line under the heading, such as what the changes compare with." },
      { name: "actions", type: "ReactNode", description: "Controls at the top right, such as a link to add an account." },
      { name: "currency", type: "string", default: '"USD"', description: "Currency of every amount." },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description:
          `Locale of every number and date. ${localeNote} ${dateNote}`,
      },
      { ...classNameProp, description: "Extra classes for the card, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["dashboard", "finance", "accounts", "banking", "credit card", "net worth"],
  },
  {
    name: "budget-progress",
    kind: "block",
    title: "Budget Progress",
    description:
      "A dashboard card of a period's budgets: the total spent against the total budget at the top, then each category with a bar, what it spent of its limit, and what is left or how far it went over.",
    category: "dashboard",
    file: block("budget-progress"),
    example: example("budget-progress"),
    uses: ["number-ticker"],
    whenToUse:
      "The budgets page of a personal finance app, or a column of its overview: how each category stands against its limit this month. For where the money went, without limits, use Spending Breakdown.\n\nPass each category's limit and what it has spent, in the order to show them; spending counts the same as a negative or a positive number.\n\nUnder the limit a row says what is left. Over it, the row says how far over in words, with a warning icon and the destructive colour, and its bar keeps the budget in the primary colour up to a notch at the limit with the overage beyond it, so how far over shows at a glance. The summary names every category over budget.\n\nEach bar is a meter for screen readers, named by its category, with the amounts as its value text.\n\nThe total spent and what is left are Number Tickers that show their values from the first paint and roll when they change, and bars ease to new values, or move at once with reduced motion.\n\nFrom 42rem of its own width the categories sit in two columns.\n\nThe block uses no hook but useId, so it renders in Server Components.",
    props: [
      {
        name: "budgets",
        type: "{ category: string; limit: number; spent: number }[]",
        description: "The categories, in the order to show them, each with a unique category. spent may be negative or positive.",
      },
      { name: "period", type: "string", description: 'The period, such as "November", beside the heading and in the name of the total\'s meter.' },
      { name: "title", type: "string", default: '"Budgets"', description: "Heading of the card, which also names the section." },
      { name: "description", type: "ReactNode", description: "Line under the heading, such as which accounts are counted." },
      { name: "actions", type: "ReactNode", description: "Controls at the end of the header, after the period, such as a View all link." },
      { name: "currency", type: "string", default: '"USD"', description: "Currency of every amount." },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description:
          `Locale of every number. ${localeNote}`,
      },
      { ...classNameProp, description: "Extra classes for the card, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["dashboard", "finance", "budget", "spending", "progress", "meter"],
  },
  {
    name: "upcoming-bills",
    kind: "block",
    title: "Upcoming Bills",
    description:
      "A dashboard card of bills in due-date order, each with a date tile, its amount and how it stands counted from today, such as due in 3 days, 2 days overdue or paid, under the total due in the next 30 days.",
    category: "dashboard",
    file: block("upcoming-bills"),
    example: example("upcoming-bills"),
    uses: ["number-ticker"],
    whenToUse:
      "The overview or bills page of a personal finance app: what has to be paid soon, and what slipped.\n\nPass due dates as ISO strings and today as the date the page is about, such as the date of the data. The wording counts whole days from it in UTC, so the server and every browser agree, and nothing reads the clock. Without today it counts from the first of the month of the earliest unpaid bill.\n\nThe card sorts the bills by due date. Each reads Due today, Due tomorrow, Due in 3 days, 3 days overdue or Paid; overdue bills warn in words, with an icon and the destructive colour, and scheduled ones carry a Scheduled tag.\n\nThe total at the top counts every unpaid bill due within 30 days, overdue ones included, and names how much of it is overdue.\n\nGive a bill href and its row is a link whose name reads the bill, how it stands, its due date and its amount; rows without one are plain. Inside an app's shell, pass onNavigate={router.push} from a client component, so a plain click or Enter on a row moves on the client and the shell keeps its state; modifier and middle clicks still open the link the browser's way.\n\ndescription sits under the heading, and actions after the as-of date, for a link to every bill.\n\nAmounts count the same as negative or positive numbers.\n\nThe block uses no hook but useId, so without onNavigate it renders in Server Components.",
    props: [
      {
        name: "bills",
        type: '{ id: string; name: string; amount: number; due: string; status?: "paid" | "scheduled"; href?: string }[]',
        description: 'The bills, in any order; the card sorts them by due date. due is an ISO date, "2026-12-11". amount may be negative or positive.',
      },
      {
        name: "today",
        type: "string",
        description: "The ISO date the wording counts from. Defaults to the first of the month of the earliest unpaid bill, never the clock.",
      },
      { name: "title", type: "string", default: '"Upcoming bills"', description: "Heading of the card, which also names the section." },
      { name: "description", type: "ReactNode", description: "Line under the heading, such as which accounts pay the bills." },
      { name: "actions", type: "ReactNode", description: "Controls at the end of the header, such as a link to every bill." },
      { name: "scheduledLabel", type: "string", default: '"Scheduled"', description: 'What marks a bill that a payment is set up for, such as "Pays itself".' },
      { name: "cents", type: "boolean", default: "false", description: 'Writes the cents when no amount has any: "$950.00" rather than "$950".' },
      {
        name: "onNavigate",
        type: "(href: string) => void",
        description: "Called with a row's href on a plain click or Enter, instead of loading the page. Pass router.push from a client component to stay on the client. Clicks with a modifier key and middle clicks keep the browser's way.",
      },
      { name: "currency", type: "string", default: '"USD"', description: "Currency of every amount." },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description: `Locale of every number and date. ${localeNote} ${dateNote}`,
      },
      { ...classNameProp, description: "Extra classes for the card, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["dashboard", "finance", "bills", "payments", "due dates", "reminders"],
  },
  {
    name: "portfolio-performance",
    kind: "block",
    title: "Portfolio Performance",
    description:
      "A dashboard card of a portfolio's value: the value now, its change over 1W, 1M, 3M, 1Y or all of its history, a line of the value over that range, and the split by asset class as a donut.",
    category: "dashboard",
    file: block("portfolio-performance"),
    example: example("portfolio-performance"),
    uses: ["area-chart", "donut-chart", "number-ticker", "segmented-control"],
    whenToUse:
      `The investments or overview page of a personal finance or brokerage app, where people ask what their portfolio is worth and how it has moved. For the positions behind the value use Holdings, and for the line alone, Area Chart.\n\nPass the value by day, oldest first, and what each asset class is worth now. A date may carry a time; one without an offset is read as UTC, as a date alone is, so the server and every browser read the same day, and a date that is not ISO is left out.\n\nRanges count back from the latest reading, never the clock, and the change compares it with the last reading on or before the range's start. A range longer than the history shows all of it and says since when.\n\nThe line fits the data instead of starting at zero, so a week's small moves stay visible. It takes the destructive colour when the range lost money, and lineColor, or the theme's first chart colour, otherwise.\n\nThe change always carries a sign and an arrow, and gains keep the text colour, which stays readable on dark cards. ${positiveNote}\n\ndescription sits under the heading, and actions after the range control.\n\nValues and dates are formatted with Intl in UTC with locale and currency, never the browser's defaults, so every prop can come from a server page.\n\nA new range is announced with the change and the value. The line is a keyboard stop with the arrow keys between days, and the allocation's legend is another.`,
    props: [
      {
        name: "history",
        type: "{ date: string; value: number }[]",
        description: "The value by day, oldest first, with ISO dates such as 2026-12-09, or dates and times, read as UTC without an offset. The latest reading is the value shown.",
      },
      {
        name: "allocation",
        type: "{ id: string; label: string; value: number }[]",
        description: "What each asset class is worth now, in the currency, drawn clockwise in this order. The donut's hole shows their total. An empty list leaves the donut out.",
      },
      {
        name: "ranges",
        type: '("1W" | "1M" | "3M" | "1Y" | "ALL")[]',
        default: '["1W", "1M", "3M", "1Y", "ALL"]',
        description: "The choices in the range control. With one choice or none, the control is hidden.",
      },
      {
        name: "defaultRange",
        type: '"1W" | "1M" | "3M" | "1Y" | "ALL"',
        default: '"1Y"',
        description: "The range shown first. When ranges leaves it out, the longest range is shown.",
      },
      { name: "title", type: "string", default: '"Portfolio"', description: "Heading of the card, which also names it for screen readers." },
      { name: "description", type: "ReactNode", description: "Line under the heading, such as which accounts the value covers." },
      { name: "actions", type: "ReactNode", description: "Controls at the end of the header, such as a link to the accounts." },
      {
        name: "lineColor",
        type: "string",
        description: "Any CSS colour for the line while the range has not lost money. Defaults to the theme's --chart-1. A loss is drawn in --destructive.",
      },
      { name: "currency", type: "string", default: '"USD"', description: "Currency of every amount." },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description: `Locale of the numbers and dates. ${localeNote} ${dateNote}`,
      },
      { ...classNameProp, description: "Extra classes for the card, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["dashboard", "finance", "investing", "portfolio", "allocation", "chart"],
  },
  {
    name: "holdings-table",
    kind: "block",
    title: "Holdings",
    description:
      "A dashboard card of a portfolio's positions: the market value, today's change and the total gain above a sortable table of each holding's shares, price, day change, value, gain against cost and weight.",
    category: "dashboard",
    file: block("holdings-table"),
    example: example("holdings-table"),
    uses: ["data-table", "number-ticker", "sparkline"],
    whenToUse:
      `The investments page of a brokerage or personal finance app, under the portfolio's value, to show what is in it. For the value over time and the split by asset class use Portfolio Performance, and for symbols someone follows without owning them, Watchlist.\n\nPass each position's shares, latest price and today's change as a fraction, and its cost for the gain. A value is shares times price, rounded to the currency's smallest unit, so the market value is the sum of the rows as they read, and a weight is a value's share of it, drawn as a thin bar. A price below that unit keeps four significant digits, so $0.0042 never reads $0.00.\n\nToday adds up each holding's change in value. A dayChange of -1 means the price fell to nothing, which leaves no price before today to count from, so that holding adds nothing to Today.\n\nThe table starts sorted by value, high to low, and every column but the sparkline sorts from its header. Every holding sits on one page unless pageSize asks for pages. A holding without a cost reads Unknown and goes last when sorting by gain, in either direction.\n\nA gain or a loss always carries a sign and an arrow. Losses take the destructive colour mixed toward the text colour and gains keep the text colour, so both stay readable on dark cards. ${positiveNote}\n\nOn phones the table scrolls sideways inside the card with the holding column pinned, and the sparkline column hides below md.\n\nNumbers are formatted with Intl with locale and currency, so every prop can come from a server page.`,
    props: [
      {
        name: "holdings",
        type: "{ symbol: string; name: string; shares: number; price: number; dayChange: number; cost?: number; history?: number[] }[]",
        description: "Positions in any order, one per symbol. dayChange is today's change in the price as a fraction: 0.0124 is up 1.24%. cost is the total paid, for the gain. history is recent prices, oldest first, for a sparkline.",
      },
      { name: "title", type: "string", default: '"Holdings"', description: "Heading of the card, which also names the table for screen readers." },
      { name: "description", type: "ReactNode", description: "A line under the heading, such as which account it is." },
      { name: "actions", type: "ReactNode", description: "Controls at the end of the header, such as a link to trade." },
      { name: "pageSize", type: "number", default: "Infinity", description: "Rows per page. When every holding fits on one page, there is no pager." },
      { name: "currency", type: "string", default: '"USD"', description: "Currency of every amount." },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description: `Locale of the numbers and the sort order of names. ${localeNote}`,
      },
      { ...classNameProp, description: "Extra classes for the card, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["dashboard", "finance", "investing", "holdings", "positions", "table"],
  },
  {
    name: "event-calendar",
    kind: "block",
    title: "Event Calendar",
    description:
      "A calendar of what is planned, by month and by week, where events are dragged to another day or time, by mouse, by finger or by keyboard.",
    category: "workflow",
    file: block("event-calendar"),
    example: example("event-calendar"),
    dependencies: ["motion"],
    uses: ["animated-popover", "segmented-control"],
    whenToUse:
      "What a team has planned, where dragging is how it plans: a content calendar, a launch, bookings, shifts. To pick a date in a form use shadcn/ui's Calendar, which only does that; this one is called event-calendar, so installing it does not overwrite theirs. For the programme of a conference, which visitors read and nobody moves, use Event Schedule.\n\nThe month has a line for each event, as many as fit, and then a button such as 2 more that opens the whole day. The week has them by the hour, as tall as they last and side by side where they overlap.\n\nPass onEventMove and events can be moved: with a mouse by dragging, with a finger by holding for a moment and then dragging, so that the page still scrolls, and from the keyboard with Space.\n\nIn the month an event goes to another day and keeps its time. In the week it goes to a quarter of an hour. Held with the mouse over the button to another month or week, it goes there.\n\nThe calendar shows it in its new place at once, so your app only has to save it and pass the new start in events. Return a promise and the event shows that it is being saved; if the promise rejects, the event goes back and the calendar says so.\n\nAn event with fixed stays where it is. Some people cannot drag, so let what onEventClick opens change the time as well.\n\nTimes are shown and moved in timeZone, whatever the browser's, so a move to another day keeps the time on the clock there, also when clocks change in between.\n\nNothing reads the clock while rendering, so defaultDate says where to begin, and today, left out, is read once the page has loaded.\n\nFrom the keyboard, Tab reaches the grid once, the arrow keys move between days, Home and End go to the ends of the week, and Page Up and Page Down to another month or week. Enter on a day goes to its events, and up and down move between them.\n\nOn an event, Enter opens it and Space picks it up: the arrow keys then move it by a day or a week, or in the week by a day or a quarter of an hour, Enter or Space drops it, and Escape puts it back. Each step is read out.\n\nIt goes by its own width. Under 42rem, as on a phone, the month shows a mark for each event over a list of the chosen day's, and the week shows one day at a time, under a strip of the seven. It is about 42rem tall, and any other height you give it with className, it fills.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { EventCalendar, type CalendarEvent } from "@/components/event-calendar"

export function Plan({ posts, today }: { posts: CalendarEvent[]; today: string }) {
  const router = useRouter()
  return (
    <EventCalendar
      events={posts}
      defaultDate={today}
      timeZone="America/New_York"
      onEventClick={(id) => router.push(\`/posts/\${id}\`)}
      onEventMove={async (id, start) => {
        const body = JSON.stringify({ start })
        const response = await fetch(\`/api/posts/\${id}\`, { method: "PATCH", body })
        // The event goes back to where it was.
        if (!response.ok) throw new Error("The post could not be moved.")
        router.refresh()
      }}
    />
  )
}`,
    props: [
      {
        name: "events",
        type: "{ id: string; title: string; start: string; duration?: number; label?: string; color?: string; fixed?: boolean }[]",
        description:
          'What is planned, in any order. start is an instant, ISO 8601 with Z or an offset: "2026-12-14T09:30:00Z". duration is in minutes, 60 by default. label is a word about it, such as where it is published. color is any CSS colour for its mark, the theme\'s primary by default. fixed keeps it where it is. An event belongs to the day it starts on.',
      },
      {
        name: "defaultDate",
        type: "string",
        description: 'A day in the month or week to begin with, "2026-12-09". Required, as there is no clock while rendering.',
      },
      {
        name: "date",
        type: "string",
        description: "Controlled: the chosen day. The month or week that has it shows.",
      },
      { name: "onDateChange", type: "(date: string) => void", description: "Called with the day that is chosen, also by going to another month or week." },
      { name: "view", type: '"month" | "week"', description: "Controlled: which of them shows." },
      { name: "defaultView", type: '"month" | "week"', default: '"month"', description: "Which of them shows at first." },
      { name: "onViewChange", type: '(view: "month" | "week") => void', description: "Called when the other one is chosen." },
      {
        name: "today",
        type: "string",
        description: "The day marked as today. Left out, it is read from the clock once the page has loaded.",
      },
      {
        name: "timeZone",
        type: "string",
        default: '"UTC"',
        description: 'The time zone events are shown and moved in, such as "America/New_York", whatever the browser\'s.',
      },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description: `Locale of every date and time. Its own few words, such as Today and 2 more, are in the file, to change. ${localeNote} Days are Gregorian in all of them.`,
      },
      { name: "weekStartsOn", type: "0 | 1", default: "0", description: "0 for Sunday, 1 for Monday." },
      {
        name: "onEventMove",
        type: "(id: string, start: string) => void | Promise<unknown>",
        description:
          'Lets events be moved. Called with the new start as an instant, "2026-12-15T09:30:00Z". While a promise is pending the event shows it, and if it rejects the event goes back.',
      },
      { name: "onEventClick", type: "(id: string) => void", description: "Called when an event is pressed, or Enter is." },
      {
        name: "onAdd",
        type: "(date: string, time?: string) => void",
        description: 'Adds a way to add something on a day. A press on an hour of the week also says the time, "09:30", on the clock of timeZone.',
      },
      { ...classNameProp, description: "Extra classes for the card, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["calendar", "events", "schedule", "planning", "drag and drop", "month", "week"],
  },
  {
    name: "review-queue",
    kind: "block",
    title: "Review Queue",
    description:
      "What waits for approval, one thing after another: a list beside the draft that is open in it, with the sources of each sentence and what has changed, to approve or to send back with a reason.",
    category: "workflow",
    file: block("review-queue"),
    example: example("review-queue"),
    dependencies: ["motion"],
    uses: ["animated-popover", "citation-editor", "hotkeys", "segmented-control", "split-view", "status-badge", "text-diff"],
    whenToUse:
      "The page where people say yes or no to what an AI or a colleague wrote before it goes out: posts, answers to customers, product texts. For one draft on a page of its own use Citation Editor, and for a list of things to approve without reading them, a Data Table with rows to check.\n\nThe draft is Citation Editor, so every sentence shows what it rests on. One that has an issue keeps the draft from being approved until it is settled, and Approve says so. Pass a draft's text as it was when it was last sent back as before, and it gets a second view that is Text Diff.\n\nA decision takes effect at once: the draft leaves the list, the next one opens, and the app is told. If what onApprove or onReturn returns rejects, the draft comes back and says that it was not saved.\n\nTake a draft out of items once it has been decided; until then the queue keeps it out of sight.\n\nA second press right after the first does not count, so a double click does not approve two.\n\nJ and K move between the drafts, A approves and R sends back, unless someone is typing. hotkeys turns them off.\n\nOn a phone the list and the draft take turns, as Split View does.",
    usage: `"use client"

import { useRouter } from "next/navigation"

import { ReviewQueue, type ReviewItem } from "@/components/review-queue"

export function Approvals({ drafts }: { drafts: ReviewItem[] }) {
  const router = useRouter()

  async function send(path: string, body = {}) {
    const response = await fetch(path, { method: "POST", body: JSON.stringify(body) })
    // The draft comes back to the list.
    if (!response.ok) throw new Error("That could not be saved.")
    router.refresh()
  }

  return (
    <ReviewQueue
      items={drafts}
      onApprove={(id) => send(\`/api/drafts/\${id}/approve\`)}
      onReturn={(id, reason) => send(\`/api/drafts/\${id}/return\`, { reason })}
    />
  )
}`,
    props: [
      {
        name: "items",
        type: "ReviewItem[]",
        description:
          "What is waiting, first things first. Each has an id, a title and its sentences and sources as Citation Editor takes them. channel, author ({ name, image? }) and time are shown with it, and before is its text when it was last sent back.",
      },
      {
        name: "onApprove",
        type: "(id: string) => void | Promise<unknown>",
        description: "Called when a draft is approved. A promise that rejects brings it back. Required.",
      },
      {
        name: "onReturn",
        type: "(id: string, reason: string) => void | Promise<unknown>",
        description: "Called when a draft is sent back, with the reason someone typed. A promise that rejects brings it back. Required.",
      },
      {
        name: "onSentencesChange",
        type: "(id: string, sentences: CitedSentence[]) => void",
        description: "Lets drafts be edited in place. Called with all the sentences of a draft after each change.",
      },
      { name: "title", type: "string", default: '"Waiting for approval"', description: "Heading over the list." },
      { name: "defaultCurrent", type: "string", description: "The id of the draft to begin with, such as from the address. The first, if left out." },
      { name: "onCurrentChange", type: "(id: string) => void", description: "Called with the id of the draft that is opened, such as to keep it in the address." },
      { name: "hotkeys", type: "boolean", default: "true", description: "Whether J, K, A and R work." },
      { name: "empty", type: "ReactNode", description: "Shown once nothing is waiting." },
      { ...classNameProp, description: "Extra classes for the card, such as its height, merged last so they win." },
      { name: "...props", type: "ComponentProps<'section'>", description: "Any other section attribute." },
    ],
    tags: ["review", "approval", "moderation", "inbox", "workflow", "ai", "drafts"],
  },
  {
    name: "changelog-timeline",
    kind: "block",
    title: "Changelog Timeline",
    description:
      "A changelog: releases on a timeline, newest first, each with its date, version, tags, a summary and the list of changes.",
    category: "content",
    file: block("changelog-timeline"),
    example: example("changelog-timeline"),
    whenToUse:
      "A changelog or release notes page, or the last few releases on a landing page to show the product moves. Tag each release as New, Improved or Fixed, keep summaries to two sentences, and put the full list in changes. Dates are plain strings with a machine-readable dateTime, so the page prerenders without a clock.",
    props: [
      { name: "title", type: "string", description: "Heading." },
      { name: "description", type: "string", description: "Line under the heading." },
      {
        name: "entries",
        type: '{ version; date; dateTime; title; summary; tags?: ("new" | "improved" | "fixed")[]; changes?: string[]; href? }[]',
        description: "Releases, newest first. The first one gets the live dot.",
      },
      { name: "subscribe", type: "{ label: string; href: string } | null", description: "A way to follow along. null hides it." },
      { name: "older", type: "{ label: string; href: string } | null", description: "Link under the last entry. null hides it." },
    ],
    tags: ["changelog", "releases", "timeline"],
  },
  {
    name: "blog-cards",
    kind: "block",
    title: "Blog Cards",
    description:
      "The latest posts as cards: a cover, the category, the date and reading time, the title, a short excerpt and the author.",
    category: "content",
    file: block("blog-cards"),
    example: example("blog-cards"),
    whenToUse:
      "A blog index, or the three latest posts on a landing page. Pass cover images when you have them; without one, a cover is drawn from your theme colour so the grid never looks broken. Whole cards are links, so keep titles short and specific.",
    props: [
      { name: "title", type: "string", description: "Heading." },
      { name: "description", type: "string", description: "Line under the heading." },
      {
        name: "posts",
        type: "{ title; excerpt; category; date; dateTime; readingTime; author; authorImage?; href; cover? }[]",
        description: "The posts. Three fill a row on wide screens. authorImage is a photo URL; without one, the initials are shown.",
      },
      { name: "all", type: "{ label: string; href: string } | null", description: "Link to every post. null hides it." },
    ],
    tags: ["blog", "articles", "cards"],
  },
  {
    name: "article",
    kind: "block",
    title: "Article",
    description:
      "One blog post: a header with the author, date and reading time, a wide cover, the body set for reading, an author card at the end, and a table of contents that marks the section being read.",
    category: "content",
    file: block("article"),
    example: example("article"),
    dependencies: ["motion"],
    uses: ["copy-button"],
    whenToUse:
      "The page for a single blog post, the counterpart of Blog Cards. For documentation with a sidebar, use Docs Shell.\n\nPass the body as children, in plain HTML or MDX. Headings, paragraphs, lists, quotes, code and figures get reading styles without a typography plugin, and a class on any element overrides them.\n\nAfter the page loads, the table of contents is built from the h2 and h3 elements, and a heading without an id gets one from its text. From lg up it sticks beside the body; on smaller screens it folds into a disclosure above it.\n\nChoosing an entry scrolls to the heading, instantly with reduced motion, and moves focus there. Headings land 1rem below the top of the window. A sticky header should set scroll-padding-top on html to its height so they land below it. Floating Navbar does this for you.\n\nThe cover loads first, as it is likely the largest image on the page. Its alt text is read out, so describe the picture.\n\nCopy link copies the page address without the section anchor.",
    props: [
      { name: "category", type: "string", description: "Short label above the title." },
      { name: "title", type: "string", description: "The post's title, the page's h1." },
      { name: "excerpt", type: "string", description: "A sentence or two under the title." },
      {
        name: "author",
        type: "{ name: string; role?: string; image?: string }",
        description: "Shown under the title and in the card at the end. image is a photo URL; without one, the initials are shown.",
      },
      { name: "date", type: "string", description: "As people read it, e.g. \"Dec 1, 2026\"." },
      { name: "dateTime", type: "string", description: "Machine-readable, e.g. \"2026-12-01\", for the time element." },
      { name: "readingTime", type: "string", description: "e.g. \"6 min read\"." },
      {
        name: "cover",
        type: "{ src: string; alt: string } | null",
        description: "A wide image under the header, preloaded with high priority. alt is read out, so describe the picture. While the photo loads, or if it fails, a cover drawn from your theme colour shows. null hides it.",
      },
      { name: "backHref", type: "string", default: "\"#\"", description: "Where the Back to blog links at the top and in the author card lead." },
      { name: "children", type: "ReactNode", description: "The body. Plain HTML gets reading styles, and a class on any element overrides them." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'article'>", description: "Any native article attribute, on the root." },
    ],
    tags: ["blog", "article", "post", "table-of-contents", "typography", "reading"],
    previewHeight: 800,
  },
  {
    name: "case-study",
    kind: "block",
    title: "Case Study",
    description:
      "One project's page: the client and a large title, a row of facts, a cover from edge to edge, then text, pictures, results that count up and a quote in the order you give them, and the next project.",
    category: "content",
    file: block("case-study"),
    example: example("case-study"),
    uses: ["number-ticker", "page-transition"],
    whenToUse:
      "The page for one project of a studio, an agency or a freelancer, the counterpart of Work Grid. For a blog post, with an author and a table of contents, use Article.\n\nIt is set on two margins: headings, numbers and names on the left for people who skim, text and quotes on the right for people who read, and pictures across both.\n\nTell it in order: what the problem was, what you did, and a number that moved. Keep the title under about 50 characters, so that part of the cover is on screen when the page opens.\n\nTo have the cover grow out of its picture in Work Grid, set morph, pass the project's id and link={Link} from next/link, and wrap both pages in Page Transition. The next project's picture grows the same way. The link back tells the router that it leads back, so slide and wipe play the other way.",
    props: [
      { name: "id", type: "string", description: "The project's id, the same as in Work Grid, which morph pairs the pictures by. It is also the article's id." },
      { name: "client", type: "string", description: "Who it was for, the first line of the h1, in a quieter colour. An empty one is left out." },
      { name: "title", type: "string", description: "What it was, in one line, the rest of the h1." },
      { name: "facts", type: "{ label: string; value: string; href?: string }[]", description: "Up to four short facts in a ruled row, a list on phones: the year, what you did, the team. href makes the value a link. An empty array hides them." },
      { name: "cover", type: "{ src: string; alt: string; position?: string } | null", description: "The large picture under the header, preloaded with high priority. alt is read out, so describe the picture. position is the part to keep when the photo is cropped, such as top. Until a photo loads, or if it fails, a picture drawn from your theme colour shows. null hides the cover." },
      {
        name: "sections",
        type: '({ type: "text"; title?; paragraphs: ReactNode[] } | { type: "pictures"; pictures: { src; alt; caption? }[] } | { type: "results"; title?; results: { value: number; label; format?: Intl.NumberFormatOptions; suffix? }[] } | { type: "quote"; quote; name; role?; image? })[]',
        description:
          "The story, in order. Text without a title is set larger, as an introduction. One picture takes the full width and two make a pair. Results are two to four large numbers, which count up once as they scroll into view. Keep them short, such as 1.2M with { notation: \"compact\" }. A quote can have the speaker's photo, over their initials.",
      },
      { name: "next", type: "{ id?: string; client: string; title: string; href: string; image?: string; position?: string; label?: string } | null", description: "The project to read next, a link from edge to edge at the end. A project from Work Grid fits. label takes the place of the words Next project. null hides it." },
      { name: "back", type: "{ label: string; href: string; transitionTypes?: string[] } | null", description: "The link back to all the work, at the top. With the project's anchor in Work Grid, such as /#work-tidewater, the cover shrinks back into its place. With next/link, transitionTypes of [\"nav-back\"] has a page that slides or wipes come from the other side. null hides it." },
      { name: "morph", type: "boolean", default: "false", description: "Pairs the cover and the next project's picture with the pictures of the same id on other pages, so that one grows into the other. Needs id and link, and Page Transition on every page." },
      { name: "link", type: "ElementType", default: '"a"', description: "The component the links render as, such as Link from next/link. A Server Component can pass it too. It gets href, className and children." },
      { name: "locale", type: "string", default: '"en-US"', description: `Locale of the results. ${localeNote}` },
      classNameProp,
      { name: "...props", type: "ComponentProps<'article'>", description: "Any native article attribute, on the root." },
    ],
    tags: ["work", "project", "portfolio", "studio", "agency", "results", "editorial"],
    previewHeight: 800,
  },
  {
    name: "docs-shell",
    kind: "block",
    title: "Docs Shell",
    description:
      "A documentation layout: a sticky header with search, a sidebar of sections, the page in the middle, an \"On this page\" list that marks the section in view, and links to the previous and next pages.",
    category: "content",
    file: block("docs-shell"),
    example: example("docs-shell"),
    dependencies: ["motion"],
    whenToUse:
      "The frame for documentation pages such as guides, API references and a help center. For a single article or a marketing page, use Floating Navbar instead.\n\nThe docs-site template uses it with a Command Palette in `search`.\n\nIn Next.js the shell belongs in a layout, not in each page. Render it once in a client component in app/docs/layout.tsx with current={usePathname()}, so the header and sidebar stay put while pages change.\n\nOn each new page the table of contents rebuilds from the h2 and h3 elements that have ids, and the mobile menu closes.\n\nWrite pages as plain HTML or MDX. Headings, lists, links, code, tables and quotes get docs styles without a typography plugin, and a class on any element overrides them.\n\nThe sticky header sets scroll-padding-top on html to 5rem, its height plus a gap, so anchor links, Skip to content and keyboard focus land below it. Html scroll padding does not reach a scrolling container, so inside one, as in the demo, give that container scroll-pt-20, or headings land under the header.",
    props: [
      { name: "brand", type: "{ label: string; href: string }", description: "Name next to the mark in the header and the menu. It links home." },
      {
        name: "nav",
        type: "{ title: string; links: { label: string; href: string }[] }[]",
        description: "Sections of links in the sidebar, and in the menu on small screens. Defaults to a Kite docs tree.",
      },
      { name: "current", type: "string", description: "The href of this page. That link gets aria-current=\"page\" and the active style." },
      { name: "search", type: "ReactNode", description: "A search control in the header, such as a button that opens a command palette." },
      { name: "links", type: "{ label: string; href: string }[]", description: "Links on the right of the header. On small screens they move into the menu." },
      {
        name: "toc",
        type: '"auto" | { id: string; label: string; level: 2 | 3 }[] | null',
        default: '"auto"',
        description: "The \"On this page\" list, shown from xl up. \"auto\" lists the h2 and h3 elements with ids in the content and rebuilds when they change. An array sets the entries. null hides the list.",
      },
      { name: "prev", type: "{ label: string; href: string } | null", description: "Card for the previous page, after the content. null hides it." },
      { name: "next", type: "{ label: string; href: string } | null", description: "Card for the next page, after the content. null hides it." },
      { name: "children", type: "ReactNode", description: "The page. Plain HTML gets docs styles, and a class on any element overrides them." },
      { ...classNameProp, description: "Extra classes for the root, merged last so they win." },
    ],
    tags: ["docs", "documentation", "layout", "sidebar", "table-of-contents"],
  },
  {
    name: "team-grid",
    kind: "block",
    title: "Team Grid",
    description: "The people behind the product: a portrait or initials, a name, a role and a line each, ending with a tile for open roles.",
    category: "team",
    file: block("team-grid"),
    example: example("team-grid"),
    whenToUse:
      "An about or careers page, with the real team. Pass image for their own portraits; without one, each person gets their initials on a tint of your theme colour, as the sample team does. A line about what each person does beats a list of past employers. Hide the hiring tile with hiring={null} when there are no open roles.",
    props: [
      { name: "title", type: "string", description: "Heading." },
      { name: "description", type: "string", description: "Line under the heading." },
      { name: "members", type: "{ name; role; bio?; location?; image?; href? }[]", description: "The people, in the order you want them." },
      {
        name: "hiring",
        type: "{ title; description; label; href } | null",
        description: "A last tile for open roles. null hides it.",
      },
    ],
    tags: ["team", "about", "careers"],
  },
  {
    name: "event-schedule",
    kind: "block",
    title: "Event Schedule",
    description:
      "The agenda of a conference or launch event: a tab for each day, a filter by track, and expandable sessions in time order with their room, track and speakers.",
    category: "events",
    file: block("event-schedule"),
    example: example("event-schedule"),
    dependencies: ["motion"],
    uses: ["animated-tabs"],
    whenToUse:
      "The schedule section of a conference, meetup or launch event, with talks in one or more parallel tracks. For a grid of speakers with bios, use Team Grid.\n\nPass each day with its sessions in time order. Write times as 09:30 or 9:30 AM so that each time element gets a datetime.\n\nTracks come from the sessions, and each track gets its own tint of your theme colour. The filter offers All plus every track on the chosen day, and is hidden on a day with fewer than two tracks. Sessions without a track, such as the keynote and the breaks, are for everyone and stay in every track view.\n\nA chosen track stays chosen when people switch days, and a day without that track shows in full.\n\nRows grow in and shrink away as the filter changes, or swap at once with reduced motion.\n\nA polite status reads how many sessions are shown, and breaks do not count.\n\nA session with a description or speaker roles opens in place to show them.\n\nEvery day stays in the HTML, so search engines see the whole schedule.",
    props: [
      { name: "title", type: "string", default: '"Schedule"', description: "Section heading." },
      { name: "description", type: "string", description: "Line under the heading, a good place for the venue and the time zone." },
      {
        name: "days",
        type: '{ id; label; date; dateTime; sessions: { id; time; endTime?; title; description?; track?; room?; speakers?: { name; role?; image? }[]; kind?: "talk" | "workshop" | "break" | "keynote" }[] }[]',
        description:
          "One tab per day, the first open. label is the short name on the tab, date the date as people read it and dateTime the date as 2027-05-13. Sessions show in the order given, and their ids must be unique within the day.",
      },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["events", "schedule", "agenda", "conference", "tabs", "filter"],
  },
  {
    name: "bento-gallery",
    kind: "block",
    title: "Bento Gallery",
    description:
      "A bento grid of covers in tiles of different sizes, where each tile grows into a lightbox with its title, description and a counter.",
    category: "gallery",
    file: block("bento-gallery"),
    example: example("bento-gallery"),
    dependencies: ["motion"],
    whenToUse:
      "Portfolios, case studies, product screenshots and event photos, where people want a closer look at each picture. Use Blog Cards for articles people read, and Features Bento to explain what a product does.\n\nThe lightbox keeps each tile's shape, so give every cover the span that suits it. Plain and large tiles are 4:3, wide tiles a banner about 11:4 and tall tiles about 2:3.\n\nArrow keys, the buttons and a sideways swipe move between items, and the ends wrap.",
    props: [
      { name: "title", type: "string", description: "Heading." },
      { name: "description", type: "string", description: "Line under the heading." },
      {
        name: "items",
        type: '{ id; title; description?; media: ReactNode; span?: "wide" | "tall" | "large" }[]',
        description:
          "The tiles, in order. media fills its tile, so pass an <img> with object-cover, a Next.js Image with fill, or any element. span makes a tile two columns wide, two rows tall, or both. Wide screens have four columns, tablets two and phones one.",
      },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["gallery", "portfolio", "lightbox", "bento", "images"],
  },
  {
    name: "work-grid",
    kind: "block",
    title: "Work Grid",
    description:
      "A studio's projects as large pictures in an offset grid: the first across the full width, then pairs that swap sides, each with the client's name set large on a rule.",
    category: "gallery",
    file: block("work-grid"),
    example: example("work-grid"),
    uses: ["page-transition"],
    whenToUse:
      "The work of a studio, an agency or a freelancer, on a home page or a page of its own, where each project has a page to go to, such as Case Study. For pictures that open in place, use Bento Gallery. For articles, use Blog Cards.\n\nGive it two to eight projects, the best first. The first takes the full width, and the rest hang in pairs, a landscape beside a portrait of the same height, swapping sides from one pair to the next. When the last project has no partner, the link to all the work takes that place.\n\nPhotos are cropped to those shapes around their middle, or around the position you give.\n\nTo have a picture grow into the cover of its case study, set morph, pass link={Link} from next/link and wrap both pages in Page Transition. Point the link back at the project's anchor, such as /#work-tidewater, and people land on the picture they left.",
    props: [
      { name: "title", type: "string", description: "Section heading. An empty one is left out with the description, and the clients' names become h2s." },
      { name: "description", type: "string", description: "Line beside the heading, or under it on small screens." },
      {
        name: "projects",
        type: "{ id: string; client: string; title: string; meta?: string; image?: string; position?: string; href: string }[]",
        description:
          "The projects, in order. title is one line that says what it was, and meta the discipline, the year or both. image is a photo URL, and position the part of it to keep when it is cropped, such as top. Until it loads, or if it fails, a picture drawn from your theme colour shows. id is unique on the page, and #work-<id> links to the project.",
      },
      { name: "action", type: "{ label: string; href: string } | null", description: "A link to all the work, after the last project. null hides it." },
      { name: "morph", type: "boolean", default: "false", description: "Pairs each picture with the cover of the Case Study of the same id, so that one grows into the other. Needs link, and Page Transition on both pages." },
      { name: "link", type: "ElementType", default: '"a"', description: "The component the links render as, such as Link from next/link. A Server Component can pass it too. It gets href, className and children." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["work", "projects", "portfolio", "studio", "agency", "case studies", "editorial"],
    previewHeight: 800,
  },
  {
    name: "cta-plain",
    kind: "block",
    title: "Plain Call to Action",
    description:
      "A closing call to action with nothing behind it: a ruled line, the heading and a sentence on the left, and the buttons on the right.",
    category: "cta",
    file: block("cta-plain"),
    example: example("cta-plain"),
    whenToUse:
      "The last section before the footer, repeating the page's main action in one sentence. Prefer Call to Action with Aurora only when the ending is the site's one decoration.\n\nIt draws nothing behind itself, so it fits any page, including one whose decoration is elsewhere.\n\nOne action leads, with a quieter link beside it. When two are ways to the same thing and neither should lead, such as the two app stores, pass them as actions instead.\n\nWorks in Server Components.",
    props: [
      { name: "title", type: "string", description: "Heading." },
      { name: "description", type: "string", description: "Supporting line. Empty hides it." },
      { name: "primaryAction", type: "{ label: string; href: string }", description: "The main button." },
      { name: "secondaryAction", type: "{ label: string; href: string } | null", description: "Text link. null hides it." },
      {
        name: "actions",
        type: "{ label: string; href: string; hint?: string; icon?: ReactNode }[]",
        description:
          "Buttons of the same size and weight, in place of primaryAction and secondaryAction. hint is a small line above the label, such as \"Download for iOS\" over \"App Store\".",
      },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["cta", "conversion", "plain", "app store"],
  },
  {
    name: "cta-aurora",
    kind: "block",
    title: "Call to Action with Aurora",
    description: "A closing call to action on soft drifting light, or on a plain panel, with a primary button that leans toward the cursor.",
    category: "cta",
    file: block("cta-aurora"),
    example: example("cta-aurora"),
    dependencies: ["motion"],
    uses: ["aurora-background", "magnetic", "shine-button"],
    whenToUse:
      "The last section before the footer, repeating the page's main action in one sentence. The aurora is a decorative background, and a site has one at most: for an ending with nothing behind it, use Plain Call to Action, or pass aurora={false} for a plain panel.\n\nOne action should lead, with a quieter link beside it. When two are ways to the same thing and neither should lead, such as the two app stores, pass them as actions instead.\n\nThe buttons are plain and lean toward the cursor; `shine` makes them Shine Buttons, which are decoration: use them in one place on a site at most.",
    props: [
      { name: "title", type: "string", description: "Heading." },
      { name: "description", type: "string", description: "Supporting line." },
      { name: "primaryAction", type: "{ label: string; href: string }", description: "The main button." },
      { name: "secondaryAction", type: "{ label: string; href: string } | null", description: "Text link. null hides it." },
      {
        name: "actions",
        type: "{ label: string; href: string; hint?: string; icon?: ReactNode }[]",
        description:
          "Buttons of the same size and weight, in place of primaryAction and secondaryAction. hint is a small line above the label, such as \"Download for iOS\" over \"App Store\".",
      },
      { name: "aurora", type: "boolean", default: "true", description: "The drifting light behind it. false leaves a plain panel." },
      { name: "shine", type: "boolean", default: "false", description: "Makes the buttons Shine Buttons, with a band of light across them on hover." },
    ],
    tags: ["cta", "conversion", "app store"],
  },
  {
    name: "footer-columns",
    kind: "block",
    title: "Footer with Columns",
    description: "A footer with a brand column, three link columns and a legal line.",
    category: "footer",
    file: block("footer-columns"),
    example: example("footer-columns"),
    whenToUse: "The bottom of any marketing site. Keep columns to four or fewer, with short link labels.",
    props: [
      { name: "brand", type: "string", description: "Product name next to the mark." },
      { name: "tagline", type: "string", description: "One line under the brand." },
      { name: "columns", type: "{ title: string; links: { label: string; href: string }[] }[]", description: "Link columns." },
      {
        name: "legal",
        type: "string",
        description:
          "Copyright line. Write the year in yourself if you want one: computing it with new Date() during render breaks prerendering in Next.js apps that use Cache Components.",
      },
    ],
    tags: ["footer", "navigation"],
  },
  {
    name: "not-found-scramble",
    kind: "block",
    title: "Not Found with Scramble",
    description:
      "A not-found page: the status code shuffles through digits before it settles, with a short explanation, a way home and a few likely destinations.",
    category: "errors",
    file: block("not-found-scramble"),
    example: example("not-found-scramble"),
    uses: ["scramble-text", "shine-button"],
    whenToUse:
      "Your app's not-found page, e.g. app/not-found.tsx in Next.js. Link to the three or four places people most often look for. Pass code=\"500\" and a different title for a server error page. The primary button is plain; `shine` makes it a Shine Button, which is decoration: use it in one place on a site at most.",
    props: [
      { name: "code", type: "string", default: '"404"', description: "The status code shown large." },
      { name: "title", type: "string", description: "What happened, in plain words." },
      { name: "description", type: "string", description: "What to do next." },
      { name: "primaryAction", type: "{ label: string; href: string }", description: "The main button, usually home." },
      { name: "secondaryAction", type: "{ label: string; href: string } | null", description: "Outline button. null hides it." },
      { name: "links", type: "{ label: string; href: string }[]", description: "Likely destinations. Empty hides the list." },
      { name: "shine", type: "boolean", default: "false", description: "Makes the primary button a Shine Button, with a band of light across it on hover." },
    ],
    tags: ["404", "not-found", "error"],
  },

  // ─── Blocks with photos ───────────────────────────────────────────────────
  {
    name: "hero-photo",
    kind: "block",
    title: "Hero with Photo",
    description:
      "A photo from edge to edge with the words on it: a line about the place, the title, a sentence and one or two actions, darkened behind the words so they stay readable. Or the words on the page, with the photo whole below them.",
    category: "hero",
    file: block("hero-photo"),
    example: example("hero-photo"),
    uses: ["photo"],
    whenToUse:
      "The top of a site that sells with a picture: a stay, a restaurant, a place, a brand made outdoors. With no good photo, use Hero with Statement: a stock photo of a laptop is worse than none. For software, show the product with Hero with Product Showcase instead.\n\nUse a photo with a calm third where the words go, such as sky, water or a wall, and give it a night version for dark mode and a tall crop for phones.\n\nThe darkening sits behind the words and leaves the rest of the photo alone. The section is most of a screen tall with the words at its foot, so a navbar fits above it.\n\nWhen the photo is busy, or too good to cover, set words to above: the words go on the page and the photo in a frame under them.\n\nIts sample photos are from the FreeUI photo sets, free under CC0: keep them or use your own, but copy them into your project rather than loading them from freeui.dev.",
    props: [
      { name: "photo", type: "{ src: string; night?: string; portrait?: string; alt?: string; position?: string }", description: "The photo behind everything, with its night version, phone crop and the point to keep in frame." },
      { name: "words", type: "\"over\" | \"above\"", default: "\"over\"", description: "On the photo, or above it on the page, with the photo in a frame below." },
      { name: "eyebrow", type: "string", description: "A short line above the title, such as the place and the country. Empty hides it." },
      { name: "title", type: "string", description: "The page's h1." },
      { name: "description", type: "string", description: "A sentence under the title. Empty hides it." },
      { name: "primaryAction", type: "{ label: string; href: string } | null", description: "The main button. null hides it." },
      { name: "secondaryAction", type: "{ label: string; href: string } | null", description: "An outlined button beside it. null hides it." },
      { name: "align", type: "\"start\" | \"center\"", default: "\"start\"", description: "Where the words sit: the lower left, or the middle." },
      { name: "caption", type: "string", description: "A small line in the corner about the photo, from tablets up. Empty hides it." },
      { name: "link", type: "ElementType", default: "\"a\"", description: "The component the links render as, such as Link from next/link." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["hero", "photo", "full-bleed", "hospitality", "travel", "above-the-fold"],
  },
  {
    name: "hero-editorial",
    kind: "block",
    title: "Hero with Editorial Photo",
    description:
      "A magazine's opening page: a large title across the top, a framed photo with a caption, and beside it a sentence, a few facts and one link.",
    category: "hero",
    file: block("hero-editorial"),
    example: example("hero-editorial"),
    uses: ["photo"],
    whenToUse:
      "The top of a site where a photo and some facts sell it together: a development of homes, a studio, an exhibition, a shop with one product. It draws nothing behind itself, so it is the plain choice beside Hero with Photo, which puts the words on the photo.\n\nThe title spans the page, so keep it to one line or two.\n\nFacts are what people look for first, such as the price, the size and when.\n\nThe photo has a caption, as in print, and sits on either side.\n\nIts sample photos are from the FreeUI photo sets, free under CC0: keep them or use your own, but copy them into your project rather than loading them from freeui.dev.",
    props: [
      { name: "eyebrow", type: "string", description: "A short line above the title. Empty hides it." },
      { name: "title", type: "string", description: "The page's h1." },
      { name: "photo", type: "{ src: string; night?: string; portrait?: string; alt?: string; position?: string }", description: "The photo in the frame." },
      { name: "caption", type: "string", description: "A line under the photo saying what it shows. Empty hides it." },
      { name: "description", type: "string", description: "A sentence beside the photo." },
      { name: "facts", type: "{ label: string; value: string }[]", description: "Two to four facts in a ruled list. An empty array hides them." },
      { name: "action", type: "{ label: string; href: string } | null", description: "The one link, under the facts. null hides it." },
      { name: "photoSide", type: "\"start\" | \"end\"", default: "\"start\"", description: "Which side the photo sits on, from wide screens up." },
      { name: "link", type: "ElementType", default: "\"a\"", description: "The component the links render as, such as Link from next/link." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["hero", "photo", "editorial", "real estate", "plain", "above-the-fold"],
  },
  {
    name: "process-tiles",
    kind: "block",
    title: "Process Tiles",
    description:
      "How something is made or done, as three tiles side by side, each naming the step, with a few points about it over a photo.",
    category: "features",
    file: block("process-tiles"),
    example: example("process-tiles"),
    uses: ["photo"],
    whenToUse:
      "A section on how something is made, tested or delivered, where a photo of each step says more than an icon would: a workshop, a kitchen, a build. For steps that are about software, use Agent Steps; for features with no photos, use Features List.\n\nThree steps read best. Give each a word or two and up to four short points, or one sentence.\n\nThe tiles take your theme's muted colour, so they follow light and dark. On phones they stack.\n\nIts sample photos are from the FreeUI photo sets, free under CC0: keep them or use your own, but copy them into your project rather than loading them from freeui.dev.",
    props: [
      { name: "title", type: "string", description: "Heading. Empty hides it." },
      { name: "description", type: "string", description: "A sentence under it. Empty hides it." },
      { name: "tiles", type: "{ title: string; points?: string[]; text?: string; photo: { src: string; night?: string; portrait?: string; alt?: string; position?: string } }[]", description: "The steps, in order. Each tile shows its title, its points or its sentence, and its photo." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["process", "how it works", "photo", "steps", "craft"],
  },
  {
    name: "image-split",
    kind: "block",
    title: "Image Split",
    description:
      "Photos and words side by side, a row at a time with the photo changing sides, or as columns next to each other.",
    category: "features",
    file: block("image-split"),
    example: example("image-split"),
    uses: ["photo"],
    whenToUse:
      "The parts of a place, a product or a way of working that a picture explains best: the kitchen and the bread, the rooms and the garden, the cloth and the workshop. For a list of features with no photos, use Features List; to show a set of things to choose from, such as rooms, use Photo Cards.\n\nTwo to four rows read best, each with a title and a few sentences, and a link where there is more to read. Two or three short ones read well as columns: set layout to columns.\n\nOn phones the photo goes above its words.\n\nIts sample photos are from the FreeUI photo sets, free under CC0: keep them or use your own, but copy them into your project rather than loading them from freeui.dev.",
    props: [
      { name: "title", type: "string", default: "\"\"", description: "A heading over all the rows. Empty leaves it out." },
      { name: "rows", type: "{ eyebrow?: string; title: string; text: string; photo: { src: string; night?: string; portrait?: string; alt?: string; position?: string }; action?: { label: string; href: string } }[]", description: "The rows, in order." },
      { name: "layout", type: "\"rows\" | \"columns\"", default: "\"rows\"", description: "The rows one under another with the photo on alternate sides, or as columns next to each other, each photo above its words." },
      { name: "firstPhoto", type: "\"start\" | \"end\"", default: "\"start\"", description: "With rows, which side the first photo sits on. The rows after it alternate." },
      { name: "link", type: "ElementType", default: "\"a\"", description: "The component the links render as, such as Link from next/link." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["features", "photo", "story", "about", "alternating"],
  },
  {
    name: "photo-cards",
    kind: "block",
    title: "Photo Cards",
    description:
      "Photo cards in a grid, each with a title, a line of facts and a price, for rooms, homes, dishes or products.",
    category: "gallery",
    file: block("photo-cards"),
    example: example("photo-cards"),
    uses: ["photo"],
    whenToUse:
      "A set of things to choose between, each best shown by a photo: the rooms of a stay, the homes of a development, the products of a small shop. For projects or case studies, use Work Grid; to open photos larger, use Bento Gallery.\n\nTwo to six cards read best. The whole card is one link.\n\nThe meta line holds the facts people compare, such as the size and who it sleeps, and the price is written as people say it. A badge is for something true and short, such as Two left.\n\nIts sample photos are from the FreeUI photo sets, free under CC0: keep them or use your own, but copy them into your project rather than loading them from freeui.dev.",
    props: [
      { name: "title", type: "string", description: "Heading. Empty hides it." },
      { name: "description", type: "string", description: "A sentence under it. Empty hides it." },
      { name: "cards", type: "{ title: string; meta?: string; price?: string; badge?: string; photo: { src: string; night?: string; portrait?: string; alt?: string; position?: string }; href?: string }[]", description: "The cards, in order." },
      { name: "action", type: "{ label: string; href: string } | null", description: "A link beside the heading to all of them. null hides it." },
      { name: "link", type: "ElementType", default: "\"a\"", description: "The component the links render as, such as Link from next/link." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["cards", "photo", "rooms", "products", "listings", "hospitality"],
  },
  {
    name: "menu-list",
    kind: "block",
    title: "Menu List",
    description:
      "A restaurant's menu: sections of dishes with what is in them, prices and marks such as V or GF, a note at the foot, and a photo that stays beside it.",
    category: "visits",
    file: block("menu-list"),
    example: example("menu-list"),
    uses: ["photo"],
    whenToUse:
      "The menu of a restaurant, a café or a bar, as text people can read and search rather than a PDF. For prices of plans, use Pricing with Toggle.\n\nSections are courses or times of day, with a note for how a section is served. Prices are written as on the printed menu; marks are short and explained in the note. If the menu changes daily, say so in the description.\n\nThe photo stays in view beside the menu on wide screens and is left out on phones; pass photo={null} for none.",
    props: [
      { name: "title", type: "string", description: "Heading. Empty hides it." },
      { name: "description", type: "string", description: "A sentence under it, such as how often it changes. Empty hides it." },
      { name: "sections", type: "{ title: string; note?: string; items: { name: string; description?: string; price?: string; marks?: string[] }[] }[]", description: "The courses, in order." },
      { name: "note", type: "string", description: "A line under the menu, such as what the marks mean. Empty hides it." },
      { name: "photo", type: "{ src: string; night?: string; portrait?: string; alt?: string; position?: string } | null", description: "A photo beside the menu on wide screens. null leaves it out." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["menu", "restaurant", "cafe", "food", "prices"],
  },
  {
    name: "visit-details",
    kind: "block",
    title: "Visit Details",
    description:
      "Where a place is and when it is open: the address with a link to a map, the hours by day, how to get in touch and the main action, beside a photo.",
    category: "visits",
    file: block("visit-details"),
    example: example("visit-details"),
    uses: ["photo"],
    whenToUse:
      "The section people look for before they come: a restaurant, a shop, a stay, a gallery, a viewing. For a form people fill in, use Contact Form.\n\nHours are a row per run of days, written as people say them, with closures in the note under them.\n\nContact lines become links when you give them an href, such as tel: or mailto:.\n\nPass photo={null} to leave the photo out.",
    props: [
      { name: "title", type: "string", description: "Heading. Empty hides it." },
      { name: "address", type: "string[]", description: "The address, a line each." },
      { name: "directions", type: "{ label: string; href: string } | null", description: "A link to the address on a map. null hides it." },
      { name: "hours", type: "{ days: string; time: string }[]", description: "When it is open. An empty array hides the hours." },
      { name: "hoursNote", type: "string", description: "A line under the hours. Empty hides it." },
      { name: "contact", type: "{ label: string; value: string; href?: string }[]", description: "How to get in touch." },
      { name: "action", type: "{ label: string; href: string } | null", description: "The main action, such as booking. null hides it." },
      { name: "photo", type: "{ src: string; night?: string; portrait?: string; alt?: string; position?: string } | null", description: "A photo of the place. null leaves it out." },
      { name: "link", type: "ElementType", default: "\"a\"", description: "The component the links render as, such as Link from next/link." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["contact", "hours", "address", "location", "restaurant", "shop"],
  },
  {
    name: "photo-band",
    kind: "block",
    title: "Photo Band",
    description:
      "A wide photo on its own between two sections, edge to edge or inside the column, with a short caption, drifting a little slower than the page.",
    category: "gallery",
    file: block("photo-band"),
    example: example("photo-band"),
    uses: ["photo", "parallax"],
    whenToUse:
      "A pause between two sections of a page that sells with pictures: a landscape, a texture, the place itself. One or two on a page are enough.\n\nUse a quiet, wide photo with nothing to read in it. On phones the band is 4:3 rather than 21:9, so give the photo room at the sides.\n\nThe photo drifts a little slower than the page as it scrolls; reduced motion and parallax={false} hold it still.\n\nIts sample photos are from the FreeUI photo sets, free under CC0: keep them or use your own, but copy them into your project rather than loading them from freeui.dev.",
    props: [
      { name: "photo", type: "{ src: string; night?: string; portrait?: string; alt?: string; position?: string }", description: "A wide, quiet photo." },
      { name: "caption", type: "string", description: "A short line on the photo. Empty hides it." },
      { name: "width", type: "\"full\" | \"contained\"", default: "\"full\"", description: "Edge to edge, or inside the page's column with rounded corners." },
      { name: "parallax", type: "boolean", default: "true", description: "The photo drifts a little slower than the page as it scrolls." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["photo", "divider", "parallax", "full-bleed"],
  },
  {
    name: "cta-photo",
    kind: "block",
    title: "Call to Action with Photo",
    description:
      "A closing call to action on a photo: the heading, a sentence and the buttons on a wide photo, darkened behind the words.",
    category: "cta",
    file: block("cta-photo"),
    example: example("cta-photo"),
    uses: ["photo"],
    whenToUse:
      "The last section before the footer on a site that sells with pictures, such as booking a table or a stay. For a page whose ending should draw nothing, use Plain Call to Action.\n\nUse a calm photo with room on the left, ideally a different one from the hero, with a night version for dark mode.\n\nIts sample photos are from the FreeUI photo sets, free under CC0: keep them or use your own, but copy them into your project rather than loading them from freeui.dev.",
    props: [
      { name: "photo", type: "{ src: string; night?: string; portrait?: string; alt?: string; position?: string }", description: "The photo behind the words." },
      { name: "title", type: "string", description: "Heading." },
      { name: "description", type: "string", description: "A sentence under it. Empty hides it." },
      { name: "primaryAction", type: "{ label: string; href: string }", description: "The main button." },
      { name: "secondaryAction", type: "{ label: string; href: string } | null", description: "An outlined button beside it. null hides it." },
      { name: "link", type: "ElementType", default: "\"a\"", description: "The component the links render as, such as Link from next/link." },
      classNameProp,
      { name: "...props", type: "ComponentProps<'section'>", description: "Any native section attribute." },
    ],
    tags: ["cta", "photo", "booking", "hospitality"],
  },
  // ─── Templates ────────────────────────────────────────────────────────────
  {
    name: "saas-landing",
    kind: "template",
    title: "SaaS Landing Page",
    description:
      "A complete landing page for a software product, from the floating navbar to the footer, plus a matching not-found page.",
    category: "landing",
    file: templatePage("saas-landing", "page"),
    pages: [
      { path: templatePage("saas-landing", "page"), target: "app/page.tsx" },
      { path: templatePage("saas-landing", "not-found"), target: "app/not-found.tsx" },
    ],
    example: example("saas-landing"),
    uses: [
      "navbar-floating",
      "hero-showcase",
      "features-list",
      "pricing-toggle",
      "faq-accordion",
      "cta-plain",
      "footer-columns",
      "not-found-scramble",
    ],
    whenToUse:
      "Starting a product site from nothing in a Next.js App Router project.\n\nOne command writes app/page.tsx and app/not-found.tsx (the CLI asks before replacing your page) and installs every block into components/.\n\nThe hero sets its words along the left edge over a window for your product: put a real screenshot in it, then replace Kite's copy section by section.\n\nThe navigation already links to #features, #pricing and #faq.\n\nThere are no customers, figures or quotes until you have real ones; then Customers in a Sentence goes under the hero and Testimonial Quote after the features.",
    tags: ["landing", "saas", "template", "nextjs"],
  },
  {
    name: "ai-product",
    kind: "template",
    title: "AI Product Page",
    description:
      "A landing page for an AI product built around a prompt box beside its headline: features one tab at a time, pricing, questions and a matching not-found page.",
    category: "landing",
    file: templatePage("ai-product", "page"),
    pages: [
      { path: templatePage("ai-product", "page"), target: "app/page.tsx" },
      { path: templatePage("ai-product", "not-found"), target: "app/not-found.tsx" },
    ],
    example: example("ai-product"),
    uses: [
      "navbar-floating",
      "hero-prompt",
      "features-tabs",
      "pricing-toggle",
      "faq-accordion",
      "cta-plain",
      "footer-columns",
      "not-found-scramble",
    ],
    whenToUse:
      "Starting the site for an AI product or feature, where trying it is the pitch. For a product that is not AI-first, SaaS Landing Page leads with a product picture instead.\n\nOne command writes app/page.tsx and app/not-found.tsx and installs every block.\n\nThe hero is a prompt box that types example requests and answers on its own until you give Hero Prompt an action URL (the request arrives as ?prompt=) or an onSubmit handler from a client component.\n\nThere are no customers, figures or quotes until you have real ones. The FAQ starts with what people ask about AI first, such as training on their data and changes made without approval; keep the questions and write your own answers.",
    tags: ["landing", "ai", "template", "nextjs", "prompt"],
  },
  {
    name: "event",
    kind: "template",
    title: "Event",
    description:
      "The site of a conference or launch event: its name set as large as a poster with when and where under it, the speakers, a schedule by day and track, tickets side by side, questions and a matching not-found page.",
    category: "landing",
    file: templatePage("event", "page"),
    pages: [
      { path: templatePage("event", "page"), target: "app/page.tsx" },
      { path: templatePage("event", "not-found"), target: "app/not-found.tsx" },
    ],
    example: example("event"),
    uses: [
      "navbar-floating",
      "hero-statement",
      "team-grid",
      "event-schedule",
      "comparison-table",
      "faq-accordion",
      "cta-plain",
      "footer-columns",
    ],
    whenToUse:
      "The site for a conference, a summit or a launch event with talks over one or more days. For a single talk or a webinar, a hero and Waitlist Sign-up are enough.\n\nOne command writes app/page.tsx and app/not-found.tsx and installs eight blocks.\n\nThe programme lives in DAYS at the top of the page. The speaker grid and the session and track numbers under the event's name are read from it, so a change to the schedule shows up everywhere.\n\nTickets compare what each one includes, with one ticket at a time on phones; point each cta at your checkout.\n\nThe navigation links to #speakers, #schedule, #tickets and #faq.",
    tags: ["event", "conference", "summit", "schedule", "tickets", "template", "nextjs"],
  },
  {
    name: "mobile-app",
    kind: "template",
    title: "Mobile App",
    description:
      "The site of a mobile app: phones and store buttons up top, five features beside a pinned picture, setup in three tabs with a phone screen each, reviews, questions and a matching not-found page.",
    category: "landing",
    file: templatePage("mobile-app", "page"),
    pages: [
      { path: templatePage("mobile-app", "page"), target: "app/page.tsx" },
      { path: templatePage("mobile-app", "not-found"), target: "app/not-found.tsx" },
    ],
    example: example("mobile-app"),
    uses: [
      "navbar-floating",
      "app-showcase",
      "scroll-story",
      "features-tabs",
      "testimonials-wall",
      "faq-accordion",
      "cta-aurora",
      "footer-columns",
      "not-found-scramble",
    ],
    whenToUse:
      "The site for an iPhone and Android app, where the next step is installing it. For a web or desktop product, start from SaaS Landing Page.\n\nOne command writes app/page.tsx and app/not-found.tsx and installs nine blocks.\n\nPut your App Store and Google Play links in APP_STORE and GOOGLE_PLAY at the top of the page; the hero's store buttons and the download section at the end both use them. The download section is Call to Action with Aurora, so iOS gets the main button and Android the link beside it; swap them if most of your people use Android.\n\nThe phones and the pictures for each feature and setup step are drawn from plain elements, so they follow your theme; replace them with screenshots of your own app.\n\nThe features are a Scroll Story, so any number of them fits a phone screen; their picture stays pinned while the page scrolls, which stops under a layout with overflow hidden, so use overflow-x clip there instead.\n\nSetup uses Features with Tabs, whose tab row fits three short labels on a phone.\n\nThe navigation links to #features, #how, #reviews and #faq, and Get the app goes to #download.",
    tags: ["landing", "mobile", "app", "ios", "android", "template", "nextjs"],
  },
  {
    name: "portfolio",
    kind: "template",
    title: "Portfolio",
    description:
      "One person's portfolio on a single page: what you do in one sentence set large, the work as large pictures, how you work, writing and a contact form.",
    category: "landing",
    file: templatePage("portfolio", "page"),
    pages: [
      { path: templatePage("portfolio", "page"), target: "app/page.tsx" },
      { path: templatePage("portfolio", "not-found"), target: "app/not-found.tsx" },
    ],
    example: example("portfolio"),
    uses: [
      "navbar-plain",
      "hero-statement",
      "work-grid",
      "features-list",
      "blog-cards",
      "contact-form",
      "footer-columns",
    ],
    whenToUse:
      "A designer's or developer's own site, whose job is to show the work and start a conversation. For a product rather than a person, start from SaaS Landing Page; for a studio with a page for each project, from Studio.\n\nOne command writes app/page.tsx and app/not-found.tsx and installs seven blocks.\n\nPut your projects in PROJECTS at the top of the page, the best first, with a photo of the work and an href to where its story is told. Then say how you work, list what you have written and connect Contact Form's onSend to your inbox.\n\nIt has no logos, figures or quotes: the work is the proof.",
    tags: ["portfolio", "personal", "designer", "editorial", "template", "nextjs"],
  },
  {
    name: "restaurant",
    kind: "template",
    title: "Restaurant",
    description:
      "The site of a restaurant: the room in a photo from edge to edge, the kitchen and the bread, the menu as text, the harbour, how to find it and when it is open, and private dining.",
    category: "places",
    file: templatePage("restaurant", "page"),
    pages: [{ path: templatePage("restaurant", "page"), target: "app/page.tsx" }],
    example: example("restaurant"),
    uses: ["navbar-plain", "hero-photo", "image-split", "menu-list", "photo-band", "visit-details", "cta-photo", "footer-columns"],
    whenToUse:
      "The one-page site of a restaurant, a café or a bar. For a site that sells software, use SaaS Landing Page.\n\nOne command writes app/page.tsx and installs eight blocks.\n\nThe navbar's links scroll to the menu, the kitchen and how to find you, and booking goes to the address and hours, so connect it to your booking service when you have one.\n\nPut the menu in as text, which people can read on a phone and search engines can index.\n\nThe photos are from the FreeUI photo sets, free under CC0: keep the ones that fit, copied into public/images/scenes, and replace the rest with your own.",
    tags: ["restaurant", "cafe", "bar", "menu", "hospitality", "photo", "template", "nextjs"],
  },
  {
    name: "stay",
    kind: "template",
    title: "Stay",
    description:
      "The site of a small hotel, cabins or a guest house: the place at first sight, the rooms with their prices, mornings and the lake, a pause on the forest, answers before you come, and booking.",
    category: "places",
    file: templatePage("stay", "page"),
    pages: [{ path: templatePage("stay", "page"), target: "app/page.tsx" }],
    example: example("stay"),
    uses: ["navbar-plain", "hero-photo", "photo-cards", "image-split", "photo-band", "faq-accordion", "cta-photo", "footer-columns"],
    whenToUse:
      "The one-page site of a small stay: cabins, a guest house, a small hotel or a holiday let. For a restaurant, use Restaurant.\n\nOne command writes app/page.tsx and installs eight blocks.\n\nEach room is a card with what people compare, such as who it sleeps and the size, and the price as you would say it.\n\nAnswer the questions guests write in with before they book, such as getting there, pets and cancelling.\n\nThe booking buttons are links, so point them at your booking service.\n\nThe photos are from the FreeUI photo sets, free under CC0: keep the ones that fit, copied into public/images/scenes, and replace the rest with your own.",
    tags: ["hotel", "cabins", "guest house", "holiday let", "hospitality", "photo", "template", "nextjs"],
  },
  {
    name: "homes",
    kind: "template",
    title: "Homes for Sale",
    description:
      "The site of a small development of homes: an editorial opening with the facts, the houses still for sale, how they are built, the garden, viewings and buyers' questions.",
    category: "places",
    file: templatePage("homes", "page"),
    pages: [{ path: templatePage("homes", "page"), target: "app/page.tsx" }],
    example: example("homes"),
    uses: ["navbar-plain", "hero-editorial", "photo-cards", "process-tiles", "photo-band", "image-split", "visit-details", "faq-accordion", "footer-columns"],
    whenToUse:
      "The site of a few homes for sale or to let: a small development, a conversion, a single house. For a stay people book by the night, use Stay.\n\nOne command writes app/page.tsx and installs nine blocks.\n\nEach house is a card with its bedrooms, size and price, and a badge for whether it is for sale.\n\nShow how they are built with photos of the materials, and give viewing times and a number to call. Say what the pictures show in the footer, as the template does.\n\nThe photos are from the FreeUI photo sets, free under CC0: keep the ones that fit, copied into public/images/scenes, and replace the rest with your own.",
    tags: ["real estate", "homes", "property", "development", "architecture", "photo", "template", "nextjs"],
  },
  {
    name: "outdoor-shop",
    kind: "template",
    title: "Outdoor Brand",
    description:
      "The site of a small maker of outdoor gear: the hills at first sight, the range with prices, how it is made, where it is tested, repairs for life, and a walk a month by email.",
    category: "places",
    file: templatePage("outdoor-shop", "page"),
    pages: [{ path: templatePage("outdoor-shop", "page"), target: "app/page.tsx" }],
    example: example("outdoor-shop"),
    uses: ["navbar-plain", "hero-photo", "photo-cards", "process-tiles", "photo-band", "image-split", "cta-plain", "footer-columns"],
    whenToUse:
      "The home page of a small brand that makes things to use outdoors, or any maker whose products are best shown where they are used. For a software product, use SaaS Landing Page.\n\nOne command writes app/page.tsx and installs eight blocks.\n\nThe range is a card per product with its price, linking to your shop; the cart and checkout stay with your shop's own platform.\n\nTell how it is made in three steps with photos, and what happens when it breaks.\n\nThe photos are from the FreeUI photo sets, free under CC0: keep the ones that fit, copied into public/images/scenes, and replace the rest with your own.",
    tags: ["shop", "brand", "outdoor", "products", "maker", "photo", "template", "nextjs"],
  },
  {
    name: "studio",
    kind: "template",
    title: "Studio",
    description:
      "The site of a design studio or an agency: one sentence set very large, the work as large pictures that grow into case studies, what you do, how a project goes week by week and who does it.",
    category: "landing",
    file: templatePage("studio", "page"),
    pages: [
      { path: templatePage("studio", "page"), target: "app/page.tsx" },
      { path: templatePage("studio", "tidewater"), target: "app/work/tidewater/page.tsx" },
      { path: templatePage("studio", "lumio"), target: "app/work/lumio/page.tsx" },
      { path: templatePage("studio", "northpeak"), target: "app/work/northpeak/page.tsx" },
      { path: "registry/freeui/templates/studio/projects.ts", target: "app/work/projects.ts" },
      { path: templatePage("studio", "frame"), target: "app/frame.tsx" },
      { path: templatePage("studio", "not-found"), target: "app/not-found.tsx" },
    ],
    example: example("studio"),
    uses: ["hero-statement", "work-grid", "services-list", "case-study", "page-transition"],
    whenToUse:
      "The site of a studio, an agency or a freelancer whose work should do the talking. For one person's site on a single page, use Portfolio.\n\nOne command writes the home page, three case studies under app/work and app/not-found.tsx, and installs four blocks and Page Transition.\n\nThe projects are one list, in app/work/projects.ts: the grid on the home page, each case study's cover and the project after it all read from there. To add one, add it to the list and copy the folder of another.\n\nThe name, the links and the footer are in app/frame.tsx, so your layout stays as it is. Contact is an email address, with no form to connect.",
    tags: ["studio", "agency", "freelance", "portfolio", "case study", "editorial", "template", "nextjs"],
  },
  {
    name: "changelog-page",
    kind: "template",
    title: "Changelog Page",
    description:
      "A changelog page for a product site: every release on a timeline, newest first, with release notes by email at the end.",
    category: "docs",
    file: templatePage("changelog-page", "page"),
    pages: [{ path: templatePage("changelog-page", "page"), target: "app/changelog/page.tsx" }],
    example: example("changelog-page"),
    uses: ["navbar-floating", "changelog-timeline", "newsletter-signup", "footer-columns"],
    whenToUse:
      "Adding a changelog to a product site. For a short list of releases inside another page, use Changelog Timeline alone.\n\nOne command writes app/changelog/page.tsx, so the home page stays as it is, and installs four blocks.\n\nReplace the releases with yours, newest first, written for customers. The timeline's subscribe link scrolls to the sign-up at the end; connect Newsletter Sign-up's onSubscribe to your mailing list.\n\nIf your layout already has a header and footer, delete Floating Navbar and Footer with Columns from the page.",
    tags: ["changelog", "releases", "template", "nextjs"],
  },
  {
    name: "blog",
    kind: "template",
    title: "Blog",
    description:
      "A blog for a product site: an index with every post as a card, and a post page with a table of contents, a reading progress bar, more posts and a newsletter sign-up.",
    category: "docs",
    file: templatePage("blog", "page"),
    pages: [
      { path: templatePage("blog", "page"), target: "app/blog/page.tsx" },
      { path: templatePage("blog", "how-we-launch-kite"), target: "app/blog/how-we-launch-kite/page.tsx" },
    ],
    example: example("blog"),
    uses: ["navbar-floating", "blog-cards", "article", "scroll-progress", "newsletter-signup", "footer-columns"],
    whenToUse:
      "Adding a blog to a product site. For the latest posts on a landing page, use Blog Cards alone.\n\nOne command writes app/blog/page.tsx, the index, and app/blog/how-we-launch-kite/page.tsx, one post, so the home page stays as it is, and installs five blocks and Scroll Progress. The post page shows Article's sample post.\n\nFor each new post, copy its folder, name it after the post, pass Article the title, author, date and cover, and write the body as children in plain HTML or MDX; the table of contents builds itself from the h2 and h3 headings. Then add the post's card to POSTS in the index, newest first. Cards for posts without a page lead back to the index.\n\nIf your layout already has a header and footer, delete Floating Navbar and Footer with Columns from both pages.\n\nConnect Newsletter Sign-up's onSubscribe to your mailing list.",
    tags: ["blog", "posts", "articles", "template", "nextjs"],
  },
  {
    name: "docs-site",
    kind: "template",
    title: "Docs Site",
    description:
      "API documentation for a product: four pages in a Docs Shell with a sidebar, search, an on-this-page list that follows the reader, and previous and next links.",
    category: "docs",
    file: templatePage("docs-site", "layout"),
    pages: [
      { path: templatePage("docs-site", "layout"), target: "app/docs/layout.tsx" },
      { path: templatePage("docs-site", "page"), target: "app/docs/page.tsx" },
      { path: templatePage("docs-site", "quickstart"), target: "app/docs/quickstart/page.tsx" },
      { path: templatePage("docs-site", "authentication"), target: "app/docs/authentication/page.tsx" },
      { path: templatePage("docs-site", "webhooks"), target: "app/docs/webhooks/page.tsx" },
    ],
    example: example("docs-site"),
    uses: ["docs-shell", "command-palette"],
    whenToUse:
      "Documentation for an API, an SDK or a product, inside an existing Next.js App Router site.\n\nOne command writes app/docs/layout.tsx and four pages under /docs, so the home page stays as it is, and installs Docs Shell and Command Palette.\n\nPages are plain JSX: write h2 and h3 headings with ids and the shell lists them and marks the one being read. To add a page, add its file and a link in NAV in the layout; previous, next and search follow.\n\nLinks inside the docs move through the Next.js router, so the shell stays in place between pages.",
    tags: ["docs", "documentation", "api", "template", "nextjs"],
  },
  {
    name: "ai-chat",
    kind: "template",
    title: "AI Chat App",
    description:
      "The screen of an AI chat app: past chats in a sidebar, answers that think and then stream in with Stop and Regenerate, a composer with a model picker, and the sidebar as a sheet on phones.",
    category: "apps",
    file: templatePage("ai-chat", "page"),
    pages: [{ path: templatePage("ai-chat", "page"), target: "app/chat/page.tsx" }],
    example: example("ai-chat"),
    uses: ["chat-thread", "prompt-composer", "model-picker"],
    whenToUse:
      "An AI assistant inside a Next.js App Router app. For the message list alone, use Chat Thread; for the input alone, Prompt Composer.\n\nOne command writes app/chat/page.tsx, so the home page stays as it is, and installs Chat Thread, Prompt Composer and Model Picker.\n\nIt answers at once with canned replies about launches. To use your model, replace answer() in the page with a call that yields each chunk of text as it arrives and passes the AbortSignal on to fetch.\n\nStop and opening another chat abort the call and keep what arrived as a stopped reply, which keeps the look it had while streaming. Regenerate aborts the call and asks again.\n\nChats live in the page's state; load and save them from your own store.\n\nThe page fills the viewport, so give its route a layout without a site header and footer.",
    tags: ["ai", "chat", "assistant", "llm", "template", "nextjs"],
  },
  {
    name: "agent-console",
    kind: "template",
    title: "Agent Console",
    description:
      "The screen where people run an AI agent: every run in a sidebar, the open one with its plan, steps, tool calls and timeline, and beside it what needs approval, what it has spent and what is in its context.",
    category: "apps",
    file: templatePage("agent-console", "page"),
    pages: [
      { path: templatePage("agent-console", "page"), target: "app/agent/page.tsx" },
      { path: "registry/freeui/templates/agent-console/data.ts", target: "app/agent/data.ts" },
    ],
    example: example("agent-console"),
    uses: ["agent-steps", "approval-card", "chat-thread", "context-meter", "plan-editor", "prompt-composer", "run-timeline", "segmented-control", "status-badge", "tool-call", "usage-meter"],
    whenToUse:
      "An app where an agent does work in several steps and people watch, steer and approve it. For an assistant that only talks, use AI Chat App.\n\nOne command writes app/agent/page.tsx and app/agent/data.ts, so the home page stays as it is, and installs the blocks they use.\n\nA new task starts from an empty page, waits while the agent plans, and then shows the plan to edit; nothing runs until someone presses Run plan.\n\nA running task can be paused and stopped, and shows as steps, as tool calls or on a timeline. A high-risk step holds the run until it is approved or denied, and a failed step offers Retry.\n\nThe agent is scripted in data.ts and moved on by a timer in the page. To use yours, replace the two effects marked in the page with its events, planFor with its plan, and save with a call that stores the decision; hold the step on your server too, since a page alone cannot stop it.\n\nThe page fills the viewport, so give its route a layout without a site header and footer. On a phone the runs open as a sheet, and the run and its details take turns.\n\nTo add the rest of the set, put Autonomy Control on a settings page, Agent Inbox where approvals from many runs meet, and Agent Tree on runs that start agents of their own.",
    tags: ["ai", "agent", "console", "dashboard", "approval", "runs", "template", "nextjs"],
  },
]

export function getEntry(name: string) {
  return registry.find((entry) => entry.name === name)
}

export function getEntries(kind: ItemKind) {
  return registry.filter((entry) => entry.kind === kind)
}

/** The entries of a kind from A to Z, for lists a reader scans for a name. */
export function getEntriesByTitle(kind: ItemKind) {
  return getEntries(kind).toSorted((a, b) => a.title.localeCompare(b.title, "en"))
}
