/** What can be pressed in a list. */
const THINGS = ":is(li, tbody tr) :is(a[href], button:enabled)"
/** What has the focus instead of the page for a while, and then gives it back. */
const OVER = 'dialog[open], [role="dialog"], [role="alertdialog"], [role="menu"], [data-slot="toast-stack"]:focus-within'

/** Next.js keeps the pages someone has left, out of sight. */
const visible = (all: NodeListOf<HTMLElement>) => [...all].filter((each) => each.getClientRects().length > 0)

/**
 * Keeps the keyboard's place on a page. What someone pays, deletes or undoes often goes, and the
 * focus with it. It then goes to the next thing in the list, or to what the list is called.
 */
export function keepFocus(page: HTMLElement) {
  let last: HTMLElement | null = null
  let list: Element | null = null
  let section: Element | null = null
  let isShown = false
  // A range stays where something was when that goes.
  const place = document.createRange()

  function note({ target }: FocusEvent) {
    if (!(target instanceof HTMLElement) || target.closest(OVER)) return
    last = target
    list = target.closest("ul, ol, tbody")
    section = target.closest("section")
    isShown = target.matches(":focus-visible")
    place.selectNode(target)
  }

  function restore() {
    if (!last || last.isConnected || document.querySelector(OVER)) return
    last = null
    // Something else has taken it already.
    if (document.activeElement !== document.body) return
    const next = thingIn(list) ?? thingIn(list && section) ?? heading()
    // Only the keyboard has to see where it is.
    next?.focus({ preventScroll: !isShown })
  }

  /** The next thing to press in a list or, after the last, the one before. */
  function thingIn(part: Element | null) {
    if (!part?.isConnected) return undefined
    const things = visible(part.querySelectorAll(THINGS))
    return things.find((thing) => place.comparePoint(thing, 0) > 0) ?? things.at(-1)
  }

  function heading() {
    const title = section?.isConnected ? section.querySelector<HTMLElement>("h2, h3") : null
    const found = title ?? visible(page.querySelectorAll("h1"))[0]
    if (found) found.tabIndex = -1
    return found
  }

  const observer = new MutationObserver(restore)
  observer.observe(document.body, { childList: true, subtree: true })
  page.addEventListener("focusin", note)
  return () => {
    observer.disconnect()
    page.removeEventListener("focusin", note)
  }
}
