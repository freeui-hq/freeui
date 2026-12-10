"use client"

import * as React from "react"

/**
 * Which of a page's sections you are at: the last to start in the top of the window, or the last of
 * all at the end of the page. One that has been chosen stays it until you move on, since there may
 * not be enough page after it for it to come up that far.
 */
export function useSection(ids: string[]) {
  const [passed, setPassed] = React.useState(ids[0])
  const [chosen, setChosen] = React.useState<string | null>(null)

  React.useEffect(() => {
    function look() {
      const { scrollTop, clientHeight, scrollHeight } = document.documentElement
      const isAtEnd = scrollTop > 0 && scrollTop + clientHeight > scrollHeight - 2
      const top = (id: string) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity
      setPassed((isAtEnd ? ids.at(-1) : ids.findLast((id) => top(id) < clientHeight * 0.4)) ?? ids[0])
    }
    const moveOn = () => setChosen(null)
    const moves = ["wheel", "touchmove", "keydown"]

    look()
    window.addEventListener("scroll", look, { passive: true })
    for (const move of moves) window.addEventListener(move, moveOn, { passive: true })
    return () => {
      window.removeEventListener("scroll", look)
      for (const move of moves) window.removeEventListener(move, moveOn)
    }
  }, [ids])

  return { current: chosen ?? passed, choose: setChosen }
}
