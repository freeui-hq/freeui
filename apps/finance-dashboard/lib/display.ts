"use client"

import { useSyncExternalStore } from "react"

import { PRIVATE, THEME } from "@/lib/display-script"

/*
 * How the app looks on this screen: light or dark, and whether amounts are hidden. Both live in
 * this browser alone and are set on <html>, so the stylesheet can read them.
 */

export type Theme = "light" | "dark" | "system"

const listeners = new Set<() => void>()

/** Storage can be turned off, and then the choice lasts until the page reloads. */
const memory: Record<string, string | null> = {}
function read(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return memory[key] ?? null
  }
}
function write(key: string, value: string | null) {
  memory[key] = value
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {}
  applyDisplay()
  for (const listener of listeners) listener()
}

const isDark = (theme: string | null) =>
  theme === "dark" || (theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)

/** Sets on the page what was chosen, as the script in the head did when it opened. */
export function applyDisplay() {
  const root = document.documentElement
  const dark = isDark(read(THEME))
  root.classList.toggle("dark", dark)
  root.style.colorScheme = dark ? "dark" : "light"
  if (read(PRIVATE)) root.dataset.private = ""
  else delete root.dataset.private
}

function subscribe(listener: () => void) {
  const changed = () => {
    applyDisplay()
    listener()
  }
  const system = matchMedia("(prefers-color-scheme: dark)")
  listeners.add(listener)
  system.addEventListener("change", changed)
  // Another tab chose.
  window.addEventListener("storage", changed)
  return () => {
    listeners.delete(listener)
    system.removeEventListener("change", changed)
    window.removeEventListener("storage", changed)
  }
}

/** What the visitor chose. The server does not know, so it says "system". */
export const useTheme = () =>
  useSyncExternalStore<Theme>(subscribe, () => (read(THEME) as Theme | null) ?? "system", () => "system")

/** Whether the page is dark now, whichever way that was decided. */
export const useDark = () => useSyncExternalStore(subscribe, () => isDark(read(THEME)), () => false)

export const usePrivate = () => useSyncExternalStore(subscribe, () => read(PRIVATE) !== null, () => false)

export const setTheme = (theme: Theme) => write(THEME, theme === "system" ? null : theme)
export const toggleTheme = () => setTheme(isDark(read(THEME)) ? "light" : "dark")
export const togglePrivate = () => write(PRIVATE, read(PRIVATE) ? null : "1")
