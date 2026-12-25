"use client"

import * as React from "react"
import Link from "next/link"
import { Aperture, Blocks, LayoutTemplate, Palette, Shapes, Waves } from "lucide-react"

import { cn } from "@/lib/utils"
import { photoPath } from "@/registry/photos"
import { ApprovalCard } from "@/registry/freeui/blocks/approval-card"
import MixSliderDemo from "@/registry/freeui/examples/mix-slider-demo"
import OdometerDemo from "@/registry/freeui/examples/odometer-demo"
import OtpFieldDemo from "@/registry/freeui/examples/otp-field-demo"
import SwipeStackDemo from "@/registry/freeui/examples/swipe-stack-demo"
import TiltCardDemo from "@/registry/freeui/examples/tilt-card-demo"
import VoiceOrbDemo from "@/registry/freeui/examples/voice-orb-demo"
import { BellIcon } from "@/registry/freeui/icons/bell-icon"
import { CameraIcon } from "@/registry/freeui/icons/camera-icon"
import { CloudRainIcon } from "@/registry/freeui/icons/cloud-rain-icon"
import { CoffeeIcon } from "@/registry/freeui/icons/coffee-icon"
import { FlameIcon } from "@/registry/freeui/icons/flame-icon"
import { GiftIcon } from "@/registry/freeui/icons/gift-icon"
import { HeartIcon } from "@/registry/freeui/icons/heart-icon"
import { MegaphoneIcon } from "@/registry/freeui/icons/megaphone-icon"
import { RocketIcon } from "@/registry/freeui/icons/rocket-icon"
import { SendIcon } from "@/registry/freeui/icons/send-icon"
import { SettingsIcon } from "@/registry/freeui/icons/settings-icon"
import { TrashIcon } from "@/registry/freeui/icons/trash-icon"
import type { AnimatedIconProps } from "@/registry/freeui/ui/animated-icon"
import { Dock, DockItem } from "@/registry/freeui/ui/dock"
import { FilterGrid } from "@/registry/freeui/ui/filter-grid"
import { HoldButton } from "@/registry/freeui/ui/hold-button"
import { PeelSticker } from "@/registry/freeui/ui/peel-sticker"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"
import { SunSlider } from "@/registry/freeui/ui/sun-slider"
import { TagPile } from "@/registry/freeui/ui/tag-pile"

type Gesture = "drag" | "press" | "hover"

type Piece = {
  /** The page it links to. */
  href: string
  title: string
  /** What to do with it, in a few words. */
  hint: string
  gesture: Gesture
  /** Takes two cells, side by side or one over the other, where there is more than one column. */
  size?: "wide" | "tall"
  /** Left out on a phone, where the wall would be too long and nothing hovers. */
  roomy?: boolean
  /** Fills the tile to its edges. */
  bleed?: boolean
  content: React.ReactNode
}

const save = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

const ICONS = [
  RocketIcon, BellIcon, HeartIcon, FlameIcon,
  CoffeeIcon, CameraIcon, SendIcon, GiftIcon,
  CloudRainIcon, MegaphoneIcon, SettingsIcon, TrashIcon,
]

const PLACES = [
  { label: "Components", href: "/components", Icon: Shapes },
  { label: "Motion", href: "/motion", Icon: Waves },
  { label: "Blocks", href: "/blocks", Icon: Blocks },
  { label: "Templates", href: "/templates", Icon: LayoutTemplate },
  { label: "Themes", href: "/themes", Icon: Palette },
  { label: "Scenes", href: "/scenes", Icon: Aperture },
]

const photo = "size-full object-cover"

const TAGS = [
  "Inputs", "Forms", "Loaders", "Buttons", "Text effects", "Backgrounds", "Charts", "Cards", "Icons", "Agents", "Page blocks", "Templates",
  "Themes", "Photos",
].map((name, i) => ({
  id: name,
  content: name,
  className: [
    "bg-primary text-primary-foreground border-transparent",
    "bg-card text-card-foreground",
    "bg-foreground text-background border-transparent",
    "bg-muted text-foreground border-transparent",
  ][(i * 3 + (i >> 2)) % 4],
}))

const PIECES: Piece[] = [
  {
    href: "/components/sun-slider",
    title: "Sun Slider",
    hint: "Drag the sun until it is night",
    gesture: "drag",
    size: "wide",
    bleed: true,
    content: (
      <SunSlider
        aria-label="Time of day at the resort"
        horizon={46}
        className="size-full min-h-72 rounded-none"
        // eslint-disable-next-line @next/next/no-img-element
        day={<img src={photoPath("tropical-resort", "pool")} alt="A pool by the sea, by day and by night." className={photo} />}
        // eslint-disable-next-line @next/next/no-img-element
        night={<img src={photoPath("tropical-resort", "pool", true)} alt="" className={photo} />}
      />
    ),
  },
  { href: "/motion/swipe-stack", title: "Swipe Stack", hint: "Throw a card left or right", gesture: "drag", content: <SwipeStackDemo /> },
  { href: "/components/voice-orb", title: "Voice Orb", hint: "Switch what it is doing", gesture: "press", size: "tall", content: <VoiceOrbDemo /> },
  { href: "/motion/peel-sticker", title: "Peel Sticker", hint: "Pull the bottom right corner", gesture: "drag", content: <PriceSticker /> },
  {
    href: "/icons",
    title: "Animated icons",
    hint: "Point at one, or tap it",
    gesture: "hover",
    content: (
      <div className="grid grid-cols-4 gap-1">
        {ICONS.map((Icon, index) => (
          <IconCell key={index} Icon={Icon} />
        ))}
      </div>
    ),
  },
  { href: "/components/otp-field", title: "OTP Field", roomy: true, hint: "Type 123456", gesture: "press", content: <OtpFieldDemo /> },
  { href: "/motion/odometer", title: "Odometer", roomy: true, hint: "Add a few", gesture: "press", content: <OdometerDemo /> },
  {
    href: "/blocks/approval-card",
    title: "Approval Card",
    hint: "Hold to let the agent send",
    gesture: "press",
    size: "tall",
    content: (
      <ApprovalCard
        title="Send the launch email to 1,240 customers"
        agent="Kite agent"
        tool="email.send"
        summary="One email, to everyone who asked to hear about the launch."
        risk="high"
        details={[
          { label: "To", value: "1,240 customers" },
          { label: "Subject", value: "Plan your next launch on one timeline" },
        ]}
        reason="The timeline is signed off and Thursday is the date in the brief."
        onApprove={() => save(800)}
        onDeny={() => save(500)}
      />
    ),
  },
  { href: "/motion/tag-pile", title: "Tag Pile", roomy: true, hint: "Pick one up and throw it", gesture: "drag", size: "wide", bleed: true, content: <Pile /> },
  { href: "/components/mix-slider", title: "Mix Slider", roomy: true, hint: "Drag the edges between parts", gesture: "drag", size: "tall", content: <MixSliderDemo /> },
  { href: "/components/tilt-card", title: "Tilt Card", roomy: true, hint: "Move across it", gesture: "hover", content: <TiltCardDemo /> },
  {
    href: "/components/hold-button",
    title: "Hold to Confirm Button",
    roomy: true,
    hint: "Let go early to cancel",
    gesture: "press",
    content: (
      <HoldButton confirmedLabel="Published" duration={900}>
        Hold to publish
      </HoldButton>
    ),
  },
  {
    href: "/components/dock",
    title: "Dock",
    roomy: true,
    hint: "It also works as a menu",
    gesture: "hover",
    content: (
      <Dock>
        {PLACES.map(({ label, href, Icon }) => (
          <DockItem key={label} label={label} href={href}>
            <Icon strokeWidth={1.75} />
          </DockItem>
        ))}
      </Dock>
    ),
  },
]

const again =
  "inline-flex h-9 items-center rounded-full border bg-background px-4 text-sm font-medium transition-[opacity,background-color] outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-0 pointer-coarse:h-11"

/** A typical UI-kit price, and the real one under it. */
function PriceSticker() {
  const [peeled, setPeeled] = React.useState(false)

  return (
    <>
      <PeelSticker
        peeled={peeled}
        onPeeledChange={setPeeled}
        peelLabel="Peel off the old price"
        className="h-40 w-64"
        sticker={
          <div className="flex size-full flex-col justify-between bg-primary p-5 text-primary-foreground">
            <span className="text-sm font-medium">Pro plan</span>
            <span>
              <span className="block text-5xl font-semibold tracking-tight">$49</span>
              <span className="mt-1 block text-sm">per seat, per month</span>
            </span>
          </div>
        }
      >
        <div className="flex size-full flex-col justify-between rounded-[inherit] border bg-card p-5 text-card-foreground">
          <span className="text-sm font-medium text-muted-foreground">The real price</span>
          <span>
            <span className="block text-5xl font-semibold tracking-tight">$0</span>
            <span className="mt-1 block text-sm text-muted-foreground">No account, MIT license</span>
          </span>
        </div>
      </PeelSticker>
      <button type="button" disabled={!peeled} onClick={() => setPeeled(false)} className={cn(again, "absolute top-4 right-4 pointer-coarse:top-2.5 pointer-coarse:right-2.5")}>
        Stick it back
      </button>
    </>
  )
}

function Pile() {
  const [round, setRound] = React.useState(0)

  return (
    <>
      <TagPile key={round} aria-label="What is in the library" items={TAGS} className="h-full p-5 pt-16" />
      <button type="button" onClick={() => setRound(round + 1)} className={cn(again, "absolute top-4 right-4 motion-reduce:hidden")}>
        Drop them again
      </button>
    </>
  )
}

/** The icons play for a mouse by themselves. A finger has no hover, so here a tap plays them too. */
function IconCell({ Icon }: { Icon: React.ComponentType<AnimatedIconProps> }) {
  const [tapped, setTapped] = React.useState(false)

  React.useEffect(() => {
    if (!tapped) return
    const timer = window.setTimeout(() => setTapped(false), 900)
    return () => window.clearTimeout(timer)
  }, [tapped])

  return (
    <span
      data-icon-trigger
      onPointerUp={(event) => {
        if (event.pointerType === "touch") setTapped(true)
      }}
      className="grid size-16 place-items-center rounded-xl transition-colors hover:bg-muted"
    >
      <Icon size={28} animate={tapped || undefined} />
    </span>
  )
}

const FILTERS = [
  { value: "all", label: "All" },
  { value: "drag", label: "Drag" },
  { value: "press", label: "Press" },
  { value: "hover", label: "Hover" },
]

/** The library as things to play with: every tile is the piece itself, not a picture of it. */
export function Wall() {
  const [filter, setFilter] = React.useState("all")
  const pieces = PIECES.filter((piece) => filter === "all" || piece.gesture === filter)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h2 className="text-lg font-semibold tracking-tight">
          Play with it. <span className="text-muted-foreground">Every tile is the real component.</span>
        </h2>
        <SegmentedControl aria-label="Show pieces you" size="sm" value={filter} onValueChange={setFilter} options={FILTERS} className="max-sm:hidden" />
      </div>
      <FilterGrid
        items={pieces}
        getKey={(piece) => piece.href}
        className="grid-flow-row-dense grid-cols-1 gap-4 sm:auto-rows-[21rem] sm:grid-cols-2 xl:grid-cols-3"
        itemClassName="max-sm:has-data-roomy:hidden has-data-[size=wide]:sm:col-span-2 has-data-[size=tall]:sm:row-span-2"
      >
        {(piece) => <WallTile piece={piece} />}
      </FilterGrid>
    </div>
  )
}

function WallTile({ piece }: { piece: Piece }) {
  return (
    <div
      data-size={piece.size}
      data-roomy={piece.roomy ? "" : undefined}
      className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border bg-background"
    >
      <div className={cn("relative isolate flex min-h-72 flex-1 items-center justify-center bg-muted/40 sm:min-h-0", !piece.bleed && "p-5")}>
        {piece.content}
      </div>
      <div className="flex items-baseline justify-between gap-3 border-t bg-background px-4 py-3 text-sm">
        <Link
          href={piece.href}
          className="rounded-sm font-medium whitespace-nowrap underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {piece.title}
        </Link>
        <span className="truncate text-muted-foreground">{piece.hint}</span>
      </div>
    </div>
  )
}
