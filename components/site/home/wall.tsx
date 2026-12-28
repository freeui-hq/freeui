"use client"

import * as React from "react"
import Link from "next/link"

import { cn } from "@/lib/utils"
import { photoPath } from "@/registry/photos"
import { ApprovalCard } from "@/registry/freeui/blocks/approval-card"
import AnimatedCheckboxDemo from "@/registry/freeui/examples/animated-checkbox-demo"
import BarChartDemo from "@/registry/freeui/examples/bar-chart-demo"
import MixSliderDemo from "@/registry/freeui/examples/mix-slider-demo"
import OtpFieldDemo from "@/registry/freeui/examples/otp-field-demo"
import PeelStickerDemo from "@/registry/freeui/examples/peel-sticker-demo"
import SwipeStackDemo from "@/registry/freeui/examples/swipe-stack-demo"
import WalletStackDemo from "@/registry/freeui/examples/wallet-stack-demo"
import WheelPickerDemo from "@/registry/freeui/examples/wheel-picker-demo"
import { BellIcon } from "@/registry/freeui/icons/bell-icon"
import { CameraIcon } from "@/registry/freeui/icons/camera-icon"
import { CoffeeIcon } from "@/registry/freeui/icons/coffee-icon"
import { GiftIcon } from "@/registry/freeui/icons/gift-icon"
import { HeartIcon } from "@/registry/freeui/icons/heart-icon"
import { RocketIcon } from "@/registry/freeui/icons/rocket-icon"
import { SendIcon } from "@/registry/freeui/icons/send-icon"
import { SettingsIcon } from "@/registry/freeui/icons/settings-icon"
import type { AnimatedIconProps } from "@/registry/freeui/ui/animated-icon"
import { HoldButton } from "@/registry/freeui/ui/hold-button"
import { SunSlider } from "@/registry/freeui/ui/sun-slider"
import { UsageMeter } from "@/registry/freeui/ui/usage-meter"

const save = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

const photo = "size-full object-cover"

const ICONS = [RocketIcon, BellIcon, HeartIcon, CoffeeIcon, CameraIcon, SendIcon, GiftIcon, SettingsIcon]

const SPEND = [
  { label: "Kite Flash", cost: 4.2, tokens: 323_000 },
  { label: "Kite Pro", cost: 6.1, tokens: 96_000 },
  { label: "Kite Vision", cost: 3.2, tokens: 24_000 },
]

/** One piece at work. Its name shows when it is pointed at or focused, so the wall stays all interface. */
function Tile({
  href,
  title,
  bare,
  roomy,
  className,
  children,
}: {
  href: string
  title: string
  /** The piece draws its own card. */
  bare?: boolean
  /** Left out on a phone, where the wall would be too long. */
  roomy?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      data-wall-tile
      className={cn(
        "group/tile relative isolate flex min-w-0 items-center justify-center overflow-hidden rounded-2xl *:max-w-none shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30",
        bare ? "items-stretch *:w-full" : "border bg-card p-6",
        roomy && "max-sm:hidden",
        className
      )}
    >
      {children}
      <Link
        href={href}
        className="absolute bottom-3 left-3 z-10 w-auto! rounded-full bg-foreground px-3 py-1.5 text-xs font-medium text-background opacity-0 transition-opacity outline-none group-hover/tile:opacity-100 focus-visible:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:hidden"
      >
        {title}
      </Link>
    </div>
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
      className="grid size-14 place-items-center rounded-xl transition-colors hover:bg-muted"
    >
      <Icon size={24} animate={tapped || undefined} />
    </span>
  )
}

/** The last piece in a column takes up the slack, so the columns end on one line. */
const column = "flex min-w-0 flex-col gap-3 *:last:grow"

/** The library as one busy screen: every piece is the real one, at the size it is used. */
export function Wall() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div className={cn(column, "sm:col-span-2")}>
        <Tile href="/components/sun-slider" title="Sun Slider" bare className="aspect-4/3 sm:aspect-2/1">
          <SunSlider
            aria-label="Time of day at the resort"
            horizon={46}
            className="size-full rounded-none"
            // eslint-disable-next-line @next/next/no-img-element
            day={<img src={photoPath("tropical-resort", "pool")} alt="A pool by the sea, by day and by night." className={photo} />}
            // eslint-disable-next-line @next/next/no-img-element
            night={<img src={photoPath("tropical-resort", "pool", true)} alt="" className={photo} />}
          />
        </Tile>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className={column}>
            <Tile href="/blocks/approval-card" title="Approval Card" bare>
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
                onApprove={() => save(800)}
                onDeny={() => save(500)}
              />
            </Tile>
            <Tile href="/components/otp-field" title="OTP Field" roomy className="px-3 py-8">
              <OtpFieldDemo />
            </Tile>
            <Tile href="/icons" title="Animated icons" roomy>
              <div className="grid grid-cols-4 gap-1">
                {ICONS.map((Icon, index) => (
                  <IconCell key={index} Icon={Icon} />
                ))}
              </div>
            </Tile>
          </div>
          <div className={column}>
            <Tile href="/components/wallet-stack" title="Wallet Stack">
              <WalletStackDemo />
            </Tile>
            <Tile href="/components/animated-checkbox" title="Animated Checkbox" bare roomy>
              <AnimatedCheckboxDemo />
            </Tile>
            <Tile href="/components/hold-button" title="Hold to Confirm Button" roomy>
              <HoldButton confirmedLabel="Published" duration={900}>
                Hold to publish
              </HoldButton>
            </Tile>
          </div>
        </div>
      </div>
      <div className={column}>
        <Tile href="/components/bar-chart" title="Bar Chart" bare>
          <BarChartDemo />
        </Tile>
        <Tile href="/motion/peel-sticker" title="Peel Sticker" className="pt-12 pb-8">
          <PeelStickerDemo />
        </Tile>
        <Tile href="/components/wheel-picker" title="Wheel Picker" roomy>
          <WheelPickerDemo />
        </Tile>
      </div>
      <div className={cn(column, "max-sm:hidden")}>
        <Tile href="/motion/swipe-stack" title="Swipe Stack">
          <SwipeStackDemo />
        </Tile>
        <Tile href="/components/usage-meter" title="Usage Meter" bare>
          <UsageMeter cost={13.5} budget={40} tokens={443_000} title="Agent spend" period="March" breakdown={SPEND} history={[21.4, 26.8, 24.1, 31.2, 29.6, 36.5]} />
        </Tile>
        <Tile href="/components/mix-slider" title="Mix Slider" bare>
          <MixSliderDemo />
        </Tile>
      </div>
    </div>
  )
}
