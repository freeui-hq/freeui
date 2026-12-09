import * as React from "react"

import { cn } from "@/lib/utils"

export type VoiceOrbState = "idle" | "listening" | "thinking" | "speaking"

export interface VoiceOrbProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What the assistant is doing. A new state blends in over about 0.7 s. */
  state: VoiceOrbState
  /** Loudness of the voice being heard or spoken, 0 to 1. Without it the orb moves gently on its own. */
  level?: number
  /** Diameter of the orb in px. The glow and rings reach past it. */
  size?: number
  /** What screen readers hear. Defaults to a sentence for the state, such as "Assistant is listening". */
  label?: string
}

const LABELS: Record<VoiceOrbState, string> = {
  idle: "Assistant is idle",
  listening: "Assistant is listening",
  thinking: "Assistant is thinking",
  speaking: "Assistant is speaking",
}

// Shipped with the component; React 19 hoists this <style> into <head> once.
// Each state is a weight from 0 to 1, and every layer mixes the four weights, so a new state blends
// in as the weights transition. @property registers the weights, the level and the breathing so they
// can transition and animate. The thin lines mix --primary with --foreground in sRGB rather than
// using a lighter tint: Chromium can paint a translucent line outside sRGB in the wrong hue.
const css = `
@property --fui-orb-idle{syntax:"<number>";inherits:true;initial-value:0}
@property --fui-orb-listening{syntax:"<number>";inherits:true;initial-value:0}
@property --fui-orb-thinking{syntax:"<number>";inherits:true;initial-value:0}
@property --fui-orb-speaking{syntax:"<number>";inherits:true;initial-value:0}
@property --fui-orb-live{syntax:"<number>";inherits:true;initial-value:0}
@property --fui-orb-auto{syntax:"<number>";inherits:true;initial-value:0}
@property --fui-orb-breath{syntax:"<number>";inherits:true;initial-value:0}
[data-fui-orb=stage]{position:absolute;inset:0;pointer-events:none;--fui-orb-line:color-mix(in srgb,var(--primary),var(--foreground) 30%);--fui-orb-live:var(--level,0);--fui-orb-level:calc(var(--fui-orb-live) + var(--fui-orb-auto));--fui-orb-hue:calc(18*var(--fui-orb-thinking));--fui-orb-chroma:calc(1 - .2*var(--fui-orb-idle));--fui-orb-c0:oklch(from var(--primary) l calc(c*var(--fui-orb-chroma)) calc(h + var(--fui-orb-hue)));--fui-orb-c1:oklch(from var(--primary) calc(l + .14) calc(c*var(--fui-orb-chroma)) calc(h + var(--fui-orb-hue) + 35));--fui-orb-c2:oklch(from var(--primary) calc(l + .22) calc(c*.85*var(--fui-orb-chroma)) calc(h + var(--fui-orb-hue) - 35));--fui-orb-deep:oklch(from var(--primary) calc(l - .2) calc(c*var(--fui-orb-chroma)) calc(h + var(--fui-orb-hue) + 10));transition:--fui-orb-idle .7s,--fui-orb-listening .7s,--fui-orb-thinking .7s,--fui-orb-speaking .7s;transition-timing-function:cubic-bezier(.22,1,.36,1)}
[data-state=idle]>[data-fui-orb=stage]{--fui-orb-idle:1}
[data-state=listening]>[data-fui-orb=stage]{--fui-orb-listening:1}
[data-state=thinking]>[data-fui-orb=stage]{--fui-orb-thinking:1}
[data-state=speaking]>[data-fui-orb=stage]{--fui-orb-speaking:1}
:where([data-fui-orb=stage] span){position:absolute;inset:0;border-radius:50%}
[data-fui-orb=halo]{inset:-24%;background:radial-gradient(closest-side,oklch(from var(--fui-orb-c0) l c h/.55),oklch(from var(--fui-orb-c1) l c h/.2) 62%,transparent);filter:blur(calc(var(--fui-orb-size)*.09));opacity:calc(.5*var(--fui-orb-idle) + .75*var(--fui-orb-listening) + .6*var(--fui-orb-thinking) + var(--fui-orb-speaking))}
[data-fui-orb=rings]{opacity:calc(var(--fui-orb-listening)*(.4 + .6*var(--fui-orb-level)))}
[data-fui-orb=rings]>span{border:max(1px,calc(var(--fui-orb-size)*.009)) solid color-mix(in srgb,var(--fui-orb-line) 60%,transparent);background:radial-gradient(closest-side,transparent 64%,var(--accent))}
[data-fui-orb=orbit]{inset:-9%;opacity:var(--fui-orb-thinking)}
[data-fui-orb=orbit]::before,[data-fui-orb=orbit]::after{content:"";position:absolute;inset:0;border-radius:50%}
[data-fui-orb=orbit]::before{border:1px solid color-mix(in srgb,var(--fui-orb-line) 25%,transparent)}
[data-fui-orb=orbit]::after{--fui-orb-arc:radial-gradient(farthest-side,transparent calc(100% - max(2px,calc(var(--fui-orb-size)*.018))),black calc(100% - max(2px,calc(var(--fui-orb-size)*.018)) + .5px));background:conic-gradient(transparent 50%,oklch(from var(--fui-orb-c1) l c h/.9) 93%,oklch(from var(--fui-orb-c2) calc(l + .2) c h) 99%,transparent);-webkit-mask:var(--fui-orb-arc);mask:var(--fui-orb-arc);transform:rotate(-30deg)}
[data-fui-orb=corona]{inset:-12%;background:radial-gradient(closest-side,transparent 76%,oklch(from var(--fui-orb-c1) l c h/.8) 86%,transparent);opacity:calc(var(--fui-orb-speaking)*(.4 + .6*var(--fui-orb-level)))}
[data-fui-orb=body]{overflow:hidden;background:var(--fui-orb-c0);box-shadow:0 calc(var(--fui-orb-size)*.07) calc(var(--fui-orb-size)*.18) calc(var(--fui-orb-size)*-.06) oklch(from var(--fui-orb-deep) l c h/.5)}
[data-fui-orb=swirl]{inset:-20%;background:radial-gradient(circle at 30% 28%,var(--fui-orb-c2),transparent 42%),radial-gradient(circle at 74% 58%,var(--fui-orb-c1),transparent 44%),radial-gradient(circle at 38% 84%,var(--fui-orb-deep),transparent 42%);filter:blur(calc(var(--fui-orb-size)*.07))}
[data-fui-orb=glint]{opacity:var(--fui-orb-thinking);background:radial-gradient(circle at 74% 26%,oklch(1 0 0/.7),transparent 22%),radial-gradient(circle at 28% 74%,var(--fui-orb-c2),transparent 32%);filter:blur(calc(var(--fui-orb-size)*.045))}
[data-fui-orb=core]{inset:8%;background:radial-gradient(closest-side,oklch(1 0 0/.85),oklch(from var(--fui-orb-c2) l c h/.55) 50%,transparent);filter:blur(calc(var(--fui-orb-size)*.04));opacity:calc(var(--fui-orb-speaking)*(.3 + .7*var(--fui-orb-level)));scale:calc(.6 + .5*var(--fui-orb-level))}
[data-fui-orb=shine]{background:radial-gradient(circle at 34% 24%,oklch(1 0 0/.55),transparent 30%),radial-gradient(circle at 50% 118%,oklch(from var(--fui-orb-deep) l c h/.8),transparent 60%);box-shadow:inset 0 0 0 1px oklch(1 0 0/.12),inset 0 calc(var(--fui-orb-size)*.025) calc(var(--fui-orb-size)*.05) oklch(1 0 0/.28)}
@keyframes fui-orb-breath{50%{--fui-orb-breath:1}}
@keyframes fui-orb-auto{0%,100%{--fui-orb-auto:.18}20%{--fui-orb-auto:.52}36%{--fui-orb-auto:.3}54%{--fui-orb-auto:.64}70%{--fui-orb-auto:.34}86%{--fui-orb-auto:.48}}
@keyframes fui-orb-spin{to{transform:rotate(1turn)}}
@keyframes fui-orb-orbit{from{transform:rotate(-30deg)}to{transform:rotate(330deg)}}
@keyframes fui-orb-ring{0%{transform:scale(1);opacity:.85}30%{transform:scale(1.32)}60%{transform:scale(1.52);opacity:.45}100%{transform:scale(1.65);opacity:0}}
@media (prefers-reduced-motion:no-preference){
[data-fui-orb=stage]{animation:fui-orb-breath 6s ease-in-out infinite;transition:--fui-orb-idle .7s cubic-bezier(.22,1,.36,1),--fui-orb-listening .7s cubic-bezier(.22,1,.36,1),--fui-orb-thinking .7s cubic-bezier(.22,1,.36,1),--fui-orb-speaking .7s cubic-bezier(.22,1,.36,1),--fui-orb-live .18s linear}
[data-fui-orb=stage][data-auto]{animation:fui-orb-breath 6s ease-in-out infinite,fui-orb-auto 3.6s ease-in-out infinite}
[data-fui-orb=halo]{scale:calc(1 + .06*var(--fui-orb-breath)*var(--fui-orb-idle) + var(--fui-orb-level)*(.28*var(--fui-orb-listening) + .38*var(--fui-orb-speaking)))}
[data-fui-orb=body]{scale:calc(1 + var(--fui-orb-breath)*(.05*var(--fui-orb-idle) + .025*var(--fui-orb-thinking)) + var(--fui-orb-level)*(.15*var(--fui-orb-listening) + .1*var(--fui-orb-speaking)))}
[data-fui-orb=corona]{scale:calc(1 + .14*var(--fui-orb-level)*var(--fui-orb-speaking))}
[data-fui-orb=rings]>span{animation:fui-orb-ring 2.8s linear infinite}
[data-fui-orb=rings]>span:nth-child(2){animation-delay:-.93s}
[data-fui-orb=rings]>span:nth-child(3){animation-delay:-1.87s}
[data-fui-orb=orbit]::after{animation:fui-orb-orbit 3s linear infinite}
[data-fui-orb=swirl]{animation:fui-orb-spin 12s linear infinite}
[data-fui-orb=glint]{animation:fui-orb-spin 4.5s linear infinite}
}
@media (prefers-reduced-motion:reduce){
[data-fui-orb=stage]{--fui-orb-level:.5}
[data-fui-orb=rings]>span:first-child{transform:scale(1.22);opacity:.8}
[data-fui-orb=rings]>span+span{display:none}
}`

/**
 * The glowing orb a voice assistant shows while it listens, thinks and speaks. Idle, it breathes.
 * Listening, it swells with `level` and sends out rings. Thinking, it swirls inside an orbiting arc.
 * Speaking, it pulses with `level`. Colours follow the theme. With reduced motion it holds still,
 * and its colour and a still ring show the state. CSS-only.
 */
export function VoiceOrb({ state, level, size = 160, label, className, style, ...props }: VoiceOrbProps) {
  return (
    <div
      role="img"
      aria-label={label ?? LABELS[state]}
      data-slot="voice-orb"
      data-state={state}
      className={cn("relative inline-block shrink-0 align-middle", className)}
      style={
        {
          width: size,
          height: size,
          "--fui-orb-size": `${size}px`,
          "--level": level === undefined ? undefined : Math.min(1, Math.max(0, level || 0)),
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <span data-fui-orb="stage" data-auto={level === undefined ? "" : undefined}>
        <span data-fui-orb="halo" />
        <span data-fui-orb="rings">
          <span />
          <span />
          <span />
        </span>
        <span data-fui-orb="orbit" />
        <span data-fui-orb="corona" />
        <span data-fui-orb="body">
          <span data-fui-orb="swirl" />
          <span data-fui-orb="glint" />
          <span data-fui-orb="core" />
          <span data-fui-orb="shine" />
        </span>
      </span>
      <style href="fui-voice-orb" precedence="default">
        {css}
      </style>
    </div>
  )
}
