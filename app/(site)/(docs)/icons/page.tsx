import type { Metadata } from "next"

import { CodeBlock } from "@/components/site/code-block"
import { IconBrowser } from "@/components/site/icon-browser"
import { icons } from "@/registry/icons"

export const metadata: Metadata = {
  title: "Icons",
  description:
    "Animated icons for React: Lucide's shapes, each with its own motion on hover or focus. Install one at a time with the shadcn CLI. Free.",
}

const USAGE = `import { BellIcon } from "@/components/ui/bell-icon"

// Plays when the button is hovered or focused.
<button className="inline-flex items-center gap-2">
  <BellIcon size={18} />
  Notifications
</button>

// Plays while a condition holds, whatever is around it.
<BellIcon animate={hasNew} trigger="none" />`

const props = [
  ["size", "number | string", "24", "Width and height."],
  ["strokeWidth", "number", "2", "Stroke width in the 24-unit grid."],
  [
    "trigger",
    '"hover" | "loop" | "none"',
    '"hover"',
    "hover plays it when the link, button, tab or menu item around it is hovered or keyboard-focused, or the icon itself when nothing is around it. loop plays it over and over. none leaves it to animate.",
  ],
  ["animate", "boolean", "", "Plays the motion while true, whatever the trigger."],
  [
    "aria-label",
    "string",
    "",
    "Give one when the icon is the only label; otherwise it is hidden from screen readers.",
  ],
]

const link =
  "rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

export default function IconsPage() {
  return (
    <div className="flex flex-col gap-14">
      <header className="flex max-w-2xl flex-col gap-3">
        <h1 className="font-display text-4xl font-medium tracking-[-0.035em] sm:text-5xl">Icons</h1>
        <p className="text-muted-foreground text-lg">
          {icons.length} icons that move when you point at them: the shapes are{" "}
          <a href="https://lucide.dev" className={link}>
            Lucide&rsquo;s
          </a>
          , the icons shadcn/ui uses, so they sit next to the ones you have. Each installs on its
          own and keeps still with reduced motion.
        </p>
      </header>

      <IconBrowser icons={icons} />

      <section aria-labelledby="use" className="flex max-w-3xl flex-col gap-4">
        <h2 id="use" className="font-display scroll-mt-24 text-2xl font-medium tracking-tight">
          Use them
        </h2>
        <p className="text-muted-foreground">
          Put an icon inside a link or a button and it plays when that is hovered or focused, so the
          whole control answers, not only the icon. Colour comes from the text around it. Every icon
          installs Animated Icon, the shell they share, with it.
        </p>
        <CodeBlock code={USAGE} />
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-muted-foreground border-b">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">
                  Prop
                </th>
                <th scope="col" className="px-4 py-2 font-medium">
                  Type
                </th>
                <th scope="col" className="px-4 py-2 font-medium">
                  Default
                </th>
                <th scope="col" className="px-4 py-2 font-medium">
                  What it does
                </th>
              </tr>
            </thead>
            <tbody>
              {props.map(([name, type, fallback, description]) => (
                <tr key={name} className="border-b align-top last:border-b-0">
                  <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">{name}</td>
                  <td className="px-4 py-2 font-mono text-xs">{type}</td>
                  <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">{fallback}</td>
                  <td className="text-muted-foreground px-4 py-2">{description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-muted-foreground text-sm">
          The shapes come from Lucide under the ISC License, and a few that Lucide took from Feather
          also under the MIT License. Each file carries its notice.
        </p>
      </section>
    </div>
  )
}
