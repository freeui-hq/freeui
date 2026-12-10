"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export type PageTransitionPreset = "rise" | "fade" | "slide" | "scale" | "wipe"

export interface PageTransitionProps extends React.ComponentProps<"div"> {
  /** How this page arrives, whichever page it follows. */
  preset?: PageTransitionPreset
}

export interface SharedElementProps extends React.ComponentProps<"div"> {
  /** Pairs this box with the one of the same name on the next page. On each page, use a name once. */
  name: string
}

const EASE = "cubic-bezier(0.22,1,0.36,1)"
// The page waits for the old screen to start clearing, and is at rest 420 ms after it started.
const ARRIVE = { delay: 60, duration: 360, easing: EASE, fill: "backwards" } as const
const GROW = 420

// React changes pages inside a view transition, where the browser draws pictures of named elements
// over the page. An element takes no clicks while its picture is up, so the new page gets no name:
// it arrives as itself, live from its first frame. Only the old screen is a picture. It lies on top,
// header and all, and leaves, so whatever both pages share looks still. React hides that picture
// when only part of the document changes; the mark on <html> shows it while a page arrives.
//
// A growing box is a picture too, above all of that. data-fui-still keeps a sticky header above it:
// named on the old page only, the header leaves its own picture on top and stays live underneath.
//
// In a frame, such as a preview, Chromium 159 takes the tab down when pages change while a CSS
// transition is under way, as one is on a link that has just been pressed. So none runs meanwhile.
const css = `
::view-transition{pointer-events:none}
[data-fui-page]::view-transition-group(root){opacity:1!important}
[data-fui-page]::view-transition-new(root){animation:none}
[data-fui-page]::view-transition-old(root){z-index:1;animation:fui-page-fade .18s linear both}
[data-fui-page^=wipe]::view-transition-old(root){mask:linear-gradient(90deg,transparent,black 20vw 120vw,transparent) -20vw/140vw no-repeat;animation:fui-page-wipe-left .42s ${EASE} both}
[data-fui-page=wipe-right]::view-transition-old(root){animation-name:fui-page-wipe-right}
[data-slot=page-transition]{transform-origin:50% 40vh}
::view-transition-group(.fui-shared){animation-duration:${GROW}ms;animation-timing-function:${EASE}}
::view-transition-old(.fui-shared),::view-transition-new(.fui-shared){height:100%;object-fit:cover}
[data-fui-still]{view-transition-name:fui-still}
[data-fui-page] [data-fui-still]{view-transition-name:none}
::view-transition-group(fui-still){z-index:1}
::view-transition-old(fui-still):only-child{animation:none}
@keyframes fui-page-fade{to{opacity:0}}
@keyframes fui-page-wipe-left{to{mask-position:-140vw}}
@keyframes fui-page-wipe-right{to{mask-position:100vw}}
@media (prefers-reduced-motion:reduce){[style*=fui-shared]{view-transition-name:none!important}}
[data-fui-framed]:active-view-transition *,[data-fui-framed]:active-view-transition ::before,[data-fui-framed]:active-view-transition ::after{transition:none!important}
`

const styles = (
  <style href="fui-page-transition" precedence="default">
    {css}
  </style>
)

type ViewTransitionProps = {
  children?: React.ReactNode
  name?: string
  default?: string
  share?: string
}

// React has ViewTransition since 19.3. It is read off the namespace because importing it by name
// breaks the build with an older React, which shows the same pages without the motion.
const { ViewTransition = ({ children }: ViewTransitionProps) => children } = React as {
  ViewTransition?: (props: ViewTransitionProps) => React.ReactNode
}

/** Whether a view transition is running, and of this type if one is given. */
function inTransition(type?: string) {
  try {
    return document.documentElement.matches(
      type ? `:active-view-transition-type(${type})` : ":active-view-transition"
    )
  } catch {
    return false // A browser too old to know the selector.
  }
}

/** Moves the page in. `side` is 1 when it comes from the right, -1 from the left. */
function move(page: HTMLElement, preset: PageTransitionPreset, side: number) {
  if (preset === "scale") return [page.animate({ scale: [0.97, 1] }, ARRIVE)]
  // The page's children move and the page cuts them off at its edge, so no scrollbar comes and goes.
  const [from, clip] =
    preset === "rise" ? ["0 24px", "overflowY"] : [`${side * 48}px 0`, "overflowX"]
  return [
    page.animate({ [clip]: ["clip", "clip"] }, ARRIVE),
    ...Array.from(page.children, (child) =>
      child.animate({ translate: [from, "0 0"] }, { ...ARRIVE, composite: "add" })
    ),
  ]
}

/** Plays the page's way in, and returns a function that calls it off. */
function arrive(page: HTMLElement, preset: PageTransitionPreset, side: number) {
  if (preset === "fade" || preset === "wipe") return () => {}
  // Not quite 0: Chromium draws nothing inside an element it knows to be invisible, and a box that
  // grows into this page is drawn from inside it.
  const fade = page.animate({ opacity: [0.01, 1] }, ARRIVE)
  const animations = [fade]
  // The page stays in its place until the router has scrolled it and the browser has seen where a
  // box that grows will land, which is before the second frame. Nobody sees it yet.
  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => {
      for (const animation of move(page, preset, side)) {
        animation.currentTime = fade.currentTime ?? 0
        animations.push(animation)
      }
    })
  })
  return () => {
    cancelAnimationFrame(frame)
    animations.forEach((animation) => animation.cancel())
  }
}

/**
 * Animates the change from one page to the next. In a Next.js app, wrap what each page.tsx returns.
 * It has no effect in a layout, which stays mounted from page to page. A link that leads back says
 * so with a transition type: `<Link href="/" transitionTypes={["nav-back"]}>`.
 */
export function PageTransition({
  preset = "rise",
  className,
  children,
  ref,
  ...props
}: PageTransitionProps) {
  const box = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => box.current!, [])

  React.useEffect(() => {
    if (window.self !== window.top) document.documentElement.dataset.fuiFramed = ""
  }, [])

  React.useLayoutEffect(() => {
    const page = box.current
    // Layout effects run inside the view transition that brings the page in. There is none on the
    // first load, or where the browser or React cannot run one.
    if (!page || !inTransition()) return
    // Nor is there one on the browser's Back and Forward, but the last link's may still be running.
    if (window.event?.type === "popstate") return

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const rtl = getComputedStyle(page).direction === "rtl"
    const side = inTransition("nav-back") === rtl ? 1 : -1
    const callOff = reduce ? undefined : arrive(page, preset, side)

    const { dataset } = document.documentElement
    dataset.fuiPage = preset !== "wipe" || reduce ? "fade" : side > 0 ? "wipe-left" : "wipe-right"
    const unmark = () => delete dataset.fuiPage
    const timer = window.setTimeout(unmark, 600)
    return () => {
      window.clearTimeout(timer)
      unmark()
      callOff?.()
    }
  }, [preset])

  return (
    <>
      {/* An empty one is enough to have React change pages in a view transition. Around the page, it
          would also hold the page back until its pictures had loaded, for up to 1.3 seconds. */}
      <ViewTransition default="none" />
      <div ref={box} data-slot="page-transition" className={cn(className)} {...props}>
        {children}
        {styles}
      </div>
    </>
  )
}

/** A box that is on two pages, such as a cover. Going from one to the other, it moves and grows into place. */
export function SharedElement({ name, className, children, ref, ...props }: SharedElementProps) {
  const box = React.useRef<HTMLDivElement>(null)
  // Any text can be a name, and one that CSS can write in any case: "2026 review" is fui-box-2026_20_review.
  const ident = `fui-box-${name.replace(/[^a-z0-9-]/giu, (char) => `_${char.codePointAt(0)!.toString(16)}_`)}`
  React.useImperativeHandle(ref, () => box.current!, [])

  React.useLayoutEffect(() => {
    if (!box.current || !inTransition()) return
    // On the way both pages' pictures are cropped to one shape, corners included, so round it.
    const { borderRadius } = getComputedStyle(box.current)
    document.documentElement.animate(
      { borderRadius: [borderRadius, borderRadius], overflow: ["clip", "clip"] },
      { duration: GROW, pseudoElement: `::view-transition-group(${ident})` }
    )
  }, [ident])

  return (
    <ViewTransition name={ident} default="none" share="fui-shared">
      <div ref={box} data-slot="shared-element" className={cn(className)} {...props}>
        {children}
        {styles}
      </div>
    </ViewTransition>
  )
}
