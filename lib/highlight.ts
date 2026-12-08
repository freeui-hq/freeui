import { createHighlighter, type Highlighter } from "shiki"

let highlighter: Promise<Highlighter> | undefined

const THEMES = { light: "github-light-default", dark: "github-dark-default" } as const

/** Highlight code once on the server; both themes are embedded and CSS picks one. */
export async function highlight(code: string, lang: "tsx" | "bash" | "json" | "css" | "md" = "tsx") {
  highlighter ??= createHighlighter({
    themes: Object.values(THEMES),
    langs: ["tsx", "bash", "json", "css", "md"],
  })
  return (await highlighter).codeToHtml(code, { lang, themes: THEMES, defaultColor: false })
}
