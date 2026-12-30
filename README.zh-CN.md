# FreeUI

<a href="https://freeui.dev">
  <picture>
    <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="./.github/readme/pieces-dark-still.webp">
    <source media="(prefers-reduced-motion: reduce)" srcset="./.github/readme/pieces-light-still.webp">
    <source media="(prefers-color-scheme: dark)" srcset="./.github/readme/pieces-dark.webp">
    <img src="./.github/readme/pieces-light.webp" width="1200" alt="五个组件的录屏：太阳被拖过泳池的照片，天黑下来，灯笼亮起；小时在滚轮上转动，贴纸被撕下，一张卡从卡包里滑出，一个标签被扔出去。">
  </picture>
</a>

[Sun Slider](https://freeui.dev/components/sun-slider)、[Wheel Picker](https://freeui.dev/components/wheel-picker)、[Peel Sticker](https://freeui.dev/motion/peel-sticker)、[Wallet Stack](https://freeui.dev/components/wallet-stack) 和 [Tag Pile](https://freeui.dev/motion/tag-pile)，都是在浏览器里录的。照片是 AI 生成的。

完全免费、开源的 React 动画组件与页面区块（Tailwind CSS + Motion）。给人用，也给如今和人一起建站的 AI 用。

**全部 MIT 协议**：组件、区块和整站模板。没有付费层，没有激活码，不用注册账号。

[English](./README.md)

> 状态：早期版本。站点和组件仓库已在 [freeui.dev](https://freeui.dev) 上线。`@freeui` 命名空间还没收录进 shadcn 官方索引，目前请用网址安装，或按下文自己登记命名空间。

## 为什么还要再做一个 UI 库？

shadcn 生态里已有几百个组件库。免费的大多只给“零件”，真正好用的整段区块和模板往往要付费。FreeUI 做三个承诺：

1. **全部免费**：包括别人收费的区块和模板。
2. **AI 原生**：每个组件都写明“什么时候用”和完整属性说明，方便 AI 在多个组件间做选择。整个目录同时以 [`llms.txt`](https://freeui.dev/llms.txt)、shadcn registry（shadcn MCP 可直接搜索和安装）两种形式发布，文档每页都有“复制给 AI 的提示词”按钮。
3. **一套体系**：只用 shadcn/ui 主题变量，共用一套动效语言。不同页面拿来的组件放在一起，看起来仍是同一个产品，并且自动套用你的主题色、圆角和暗色模式。

## 快速开始

前提：React 19、Tailwind CSS v4，并已初始化 shadcn/ui（`npx shadcn@latest init`）。Next.js 和 Vite 都支持。新建的 Next.js 项目跑完 init 后如果字体变成衬线体，把 `app/layout.tsx` 里的 `--font-geist-sans` 改成 `--font-sans`。

```bash
npx shadcn@latest add https://freeui.dev/r/pricing-toggle.json
```

要装多个？先注册一次命名空间：

```bash
npx shadcn@latest registry add @freeui=https://freeui.dev/r/{name}.json
npx shadcn@latest add @freeui/hero-grid @freeui/features-bento @freeui/pricing-toggle
```

CLI 会把源码（普通 TypeScript 文件）写进 `components/ui`（组件）或 `components`（区块），需要时自动安装 `motion`。装完之后，代码就是你的。

要在 Next.js 里从零搭一个站？SaaS 落地页模板会写入 `app/page.tsx` 和 `app/not-found.tsx`，并装好它用到的全部区块：

```bash
npx shadcn@latest add https://freeui.dev/r/saas-landing.json
```

要做一个应用？[Halcyon](./apps/finance-dashboard) 是一个完整的理财 Dashboard，独立成一个项目，自带示例数据、测试和全部页面（[在线演示](https://freeui.dev/demo/finance-dashboard)）：

```bash
npx create-next-app@latest my-dashboard --example https://github.com/freeui-hq/freeui/tree/main/apps/finance-dashboard
```

其他模板和落地页用法相同：`ai-product`、`portfolio` 和 `studio` 替换首页，`changelog-page` 新增 `app/changelog`，`docs-site` 新增 `app/docs`。想一次换掉整体风格，可以在 [freeui.dev/themes](https://freeui.dev/themes) 选颜色、灰色、圆角和字体，把生成的代码粘进 `globals.css` 和 `app/layout.tsx`。

带人物或照片的区块和模板自带示例图片。这些图都由 AI 生成，里面没有真人；在你换成自己的图片之前，它们会从 freeui.dev 加载。

### 配合 AI 使用

- **MCP**：注册命名空间后运行 `npx shadcn@latest mcp init --client claude`（也支持 `cursor`、`vscode`、`codex`、`opencode`），然后直接说“用 @freeui 加一个价格区块”。
- **Skill**：`npx shadcn@latest add https://freeui.dev/r/freeui-skill.json` 会写入 `.claude/skills/freeui/SKILL.md`，Claude Code 就知道每个条目、什么时候用，以及哪些区块按什么顺序拼成哪种页面。
- **llms.txt**：把 `https://freeui.dev/llms.txt`（目录和页面配方）或 `/llms-full.txt`（含属性和完整源码）发给 AI。
- **让模型用界面回答**：`npx shadcn@latest add https://freeui.dev/r/openui.json` 让你应用里的模型通过 [OpenUI](https://github.com/thesysdev/openui) 直接用 FreeUI 的图表、表格、表单和审批卡来回答。[试用和说明](https://freeui.dev/docs/openui)。
- **提示词**：每个组件页都有 **Copy prompt for AI** 按钮。

## Scenes：照片和 Hero Builder

[Scenes](https://freeui.dev/scenes) 不限技术栈，配不配上面的组件都能用。

- **套图**：每套统一一种美术风格，备齐一个页面要用的各种比例，从首屏横图到手机竖图。大多数套图的首屏横图另有夜景版，用于暗色模式；每套都附有生成这些照片的提示词。照片由 AI 生成，按 CC0 免费使用：不用署名，用途不限。
- **[Hero Builder](https://freeui.dev/scenes/hero-builder)**：选好照片、版式、文字、字体和颜色，拼出网站首屏，再复制成 HTML、React、Vue、Svelte 代码，或一段给 AI 的提示词。

## 目前包含

**模板**：SaaS Landing Page、AI Product Page、Event、Mobile App、Portfolio、Restaurant、Stay、Homes for Sale、Outdoor Brand、Studio、Changelog Page、Blog、Docs Site、AI Chat App、Agent Console。一条命令写好页面，并装好用到的全部区块。

**区块**：Plain Navbar、Floating Navbar、Hero with Grid、Hero with Product Showcase、Hero with Prompt、App Showcase、Hero with Statement、Customers in a Sentence、Logo Marquee、Features List、Features Bento、Features with Tabs、Scroll Story、Services List、Stats Row、Stats with Ticker、Testimonial Quote、Testimonials Wall、Pricing with Toggle、Comparison Table、FAQ with Accordion、Waitlist Sign-up、Newsletter Sign-up、Contact Form、Sign-in Card、Chat Thread、Prompt Composer、AI Answer、Agent Steps、Voice Mode、Plan Editor、Approval Card、Agent Inbox、Run Timeline、Agent Tree、Autonomy Control、Dashboard Shell、Cash Flow、Spending Breakdown、Stat Cards、Watchlist、Transactions Table、Accounts Overview、Budget Progress、Upcoming Bills、Portfolio Performance、Holdings、Event Calendar、Review Queue、Changelog Timeline、Blog Cards、Article、Case Study、Docs Shell、Team Grid、Event Schedule、Bento Gallery、Work Grid、Plain Call to Action、Call to Action with Aurora、Footer with Columns、Not Found with Scramble、Hero with Photo、Hero with Editorial Photo、Process Tiles、Image Split、Photo Cards、Menu List、Visit Details、Photo Band、Call to Action with Photo。

**组件**：Shine Button、Copy Button、Async Button、Hold to Confirm Button、Spotlight Card、Tilt Card、Image Compare、Sun Slider、File Folder、Signature Pad、Flip Card、Wallet Stack、Segmented Control、Animated Tabs、Dock、Hotkeys、Stepper、OTP Field、Animated Input、Animated Combobox、Filter Bar、Wheel Picker、Mix Slider、Animated Checkbox、Animated Switch、Bar Chart、Donut Chart、Area Chart、Dot Chart、Sparkline、Data Table、Animated Tooltip、Animated Popover、Morph Dialog、Animated Drawer、Toast Stack、Command Palette、Status Badge、Receipt Printer、Auto Skeleton、Animated Accordion、Split View、Photo、Streaming Text、Model Picker、Voice Orb、Text Diff、Citation Editor、Tool Call、Usage Meter、Context Meter。

**动效**：Text Reveal、Number Ticker、Text Shimmer、Scramble Text、Typewriter Text、Rotating Text、Split Text、Highlight Text、Underline Link、Letter Swap、Odometer、Aurora Background、Grid Background、Noise Background、Beams Background、Mesh Gradient、Dither Background、Shader Background、Contour Background、Silk Background、Ripple Grid、Reveal、Magnetic、Cursor Follower、Hover Preview、Swipe Stack、Peel Sticker、Tag Pile、Draggable、Glow Border、Press Ripple、Parallax、Scroll Progress、Scroll Scale、Sticky Stack、Horizontal Scroll、Scroll Words、Clip Reveal、Scroll Timeline、Page Transition、Reorder List、Filter Grid、Auto Height、Presence List、Marquee、Orbit、Float、Pulse Ring、Velocity Marquee、Loader。

**图标**：132 个会动的图标，形状来自 Lucide：Arrow Right、Arrow Left、Arrow Up、Arrow Down、Arrow Up Right、Chevron Right、Chevron Left、Chevron Down、Chevron Up、External Link、Undo、Redo、Refresh、Maximize、Minimize、Log In、Log Out、Copy、Plus、X、Trash、Download、Upload、Pencil、Share、Link、Save、Scissors、Heart、Star、Bookmark、Thumbs Up、Archive、Filter、Check、Loader、Circle Check、Circle X、Circle Alert、Triangle Alert、Info、Circle Help、Badge Check、Shield Check、Loader Circle、Sparkles、Zap、Activity、Bell、Mail、Message Circle、Message Square、Send、Phone、At Sign、Inbox、Megaphone、Users、User Plus、RSS、Bell Ring、Play、Pause、Volume、Mute、Mic、Camera、Image、Video、Music、Skip Forward、Repeat、Headphones、Menu、Search、Settings、Home、Eye、Eye Off、Lock、Unlock、Layout Grid、Sliders、Ellipsis、Grip、Toggle、Panel Left、User、File、File Text、Folder、Folder Open、Paperclip、Clipboard、Database、Cloud Upload、Cloud Download、File Plus、Layers、Package、Cart、Bag、Credit Card、Wallet、Dollar、Tag、Gift、Receipt、Chart Bar、Chart Line、Chart Pie、Trending Up、Trending Down、Percent、Sun、Moon、Cloud、Cloud Rain、Snowflake、Clock、Calendar、Timer、Hourglass、Map Pin、Globe、Compass、Rocket、Lightbulb、Coffee、Flame、Key、Gauge。

**Scenes 套图**：24 套 AI 生成的照片，共 156 张：Coastal kitchen、Pine cabins、Townhouses、Upland、Colour studio、Night city、Glass forms、Sunlit studio、Morning café、Clean clinic、Desert modern、Playroom、Good dog、Liquid chrome、Film wedding、Greenhouse、Workshop、Alpine、Tropical resort、Paper craft、Dark still life、Concrete gym、Bright office、Deep space。

大部分区块都用同一个虚构产品 Kite 的文案，放在同一页上很协调；SaaS Landing Page 就是把它们拼成的那一页，其他模板用同样的区块拼出 AI 产品页、更新日志等页面。

## 本地开发

```bash
pnpm install
pnpm dev          # 先生成 registry，再启动文档站
pnpm build        # registry + 生产构建
pnpm typecheck
pnpm smoke        # 用 WebKit 和 Firefox 加载构建好的站点
```

目录说明见 [README.md](./README.md#develop)。

## 参与贡献

欢迎贡献新组件、新区块、修复和翻译。质量标准见 [CONTRIBUTING.md](./CONTRIBUTING.md)，规划见 [ROADMAP.md](./ROADMAP.md)。

## 协议

[MIT](./LICENSE)。个人、外包、商业项目都可以用。Scenes 的照片按 CC0 免费使用。
