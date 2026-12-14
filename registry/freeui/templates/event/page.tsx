import {
  ComparisonTable,
  type ComparisonPlan,
  type ComparisonSection,
} from "@/registry/freeui/blocks/comparison-table"
import { CtaAurora } from "@/registry/freeui/blocks/cta-aurora"
import {
  EventSchedule,
  type ScheduleDay,
  type ScheduleSpeaker,
} from "@/registry/freeui/blocks/event-schedule"
import { FaqAccordion, type FaqItem } from "@/registry/freeui/blocks/faq-accordion"
import { FooterColumns, type FooterColumn } from "@/registry/freeui/blocks/footer-columns"
import { HeroGrid } from "@/registry/freeui/blocks/hero-grid"
import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"
import { StatsTicker, type Stat } from "@/registry/freeui/blocks/stats-ticker"
import { TeamGrid, type TeamMember } from "@/registry/freeui/blocks/team-grid"
import { DitherBackground } from "@/registry/freeui/ui/dither-background"

export const metadata = {
  title: "Kite Launch Summit 2027: May 13 and 14, Wrenhaven",
  description:
    "Two days of talks and workshops on planning launches that land, at the Ropeworks in Wrenhaven or live online.",
}

const NAVIGATION = [
  { label: "Speakers", href: "#speakers" },
  { label: "Schedule", href: "#schedule" },
  { label: "Tickets", href: "#tickets" },
  { label: "FAQ", href: "#faq" },
]

const person = (name: string, role: string, photo: string): ScheduleSpeaker => ({
  name,
  role,
  image: `/images/people/${photo}.webp`,
})

// The programme. The speakers and the numbers further down are read from it, so edit it here.
const DAYS: ScheduleDay[] = [
  {
    id: "day-1",
    label: "Day 1",
    date: "Thursday, May 13",
    dateTime: "2027-05-13",
    sessions: [
      {
        id: "registration",
        time: "08:30",
        endTime: "09:30",
        title: "Registration and coffee",
        room: "Foyer",
        kind: "break",
      },
      {
        id: "opening-keynote",
        time: "09:30",
        endTime: "10:15",
        title: "Calm launches, on purpose",
        description:
          "Why most launches end in a late-night scramble, and what two years of watching teams plan in Kite taught us about the calm ones.",
        room: "Main hall",
        speakers: [person("Lena Okafor", "Co-founder and CEO, Kite", "lena-okafor")],
        kind: "keynote",
      },
      {
        id: "launch-brief",
        time: "10:30",
        endTime: "11:15",
        title: "The launch brief people actually read",
        description:
          "One page that answers the questions sales, support and marketing will ask anyway. Amara walks through the brief Fernhill has used for its last twelve launches.",
        track: "Product",
        room: "Main hall",
        speakers: [person("Amara Mensah", "Head of Product, Fernhill", "amara-mensah")],
      },
      {
        id: "feature-flags",
        time: "10:30",
        endTime: "11:15",
        title: "Feature flags are the launch plan",
        description:
          "Ship the code weeks early, then launch with a switch. How Kestrel rolls out by customer group and keeps a way back at every step.",
        track: "Engineering",
        room: "Loft",
        speakers: [person("Kofi Larbi", "Engineering Manager, Kestrel", "kofi-larbi")],
      },
      {
        id: "announcement-email",
        time: "11:30",
        endTime: "12:15",
        title: "The announcement email nobody unsubscribes from",
        description:
          "Subject lines, send times and the one paragraph that matters, from fifty launch emails and what their readers did next.",
        track: "Marketing",
        room: "Main hall",
        speakers: [person("Nina Petrova", "Marketing, Kite", "nina-petrova")],
      },
      {
        id: "lunch-1",
        time: "12:15",
        endTime: "13:30",
        title: "Lunch",
        room: "Courtyard",
        kind: "break",
      },
      {
        id: "release-pipeline",
        time: "13:30",
        endTime: "15:00",
        title: "Connect your release pipeline to Kite",
        description:
          "Bring a laptop and a repository. By the end, merged pull requests tick off launch tasks and a failed deploy marks the launch at risk. Twenty seats.",
        track: "Engineering",
        room: "Workshop room",
        speakers: [
          person("Tomás Silva", "Engineer, Kite", "tomas-silva"),
          person("Yusuf Demir", "Engineer, Kite", "yusuf-demir"),
        ],
        kind: "workshop",
      },
      {
        id: "pricing",
        time: "13:30",
        endTime: "14:15",
        title: "Changing prices without the panic",
        description:
          "Lumio raised prices for every customer in one week and kept them. Rhea on the order of emails, calls and pages that made it work.",
        track: "Product",
        room: "Main hall",
        speakers: [person("Rhea Sato", "COO, Lumio", "rhea-sato")],
      },
      {
        id: "support-panel",
        time: "14:30",
        endTime: "15:15",
        title: "What customers hear on launch day",
        description:
          "A panel with the people who answer the tickets. What to tell support before the announcement goes out, and which promises to leave out of it.",
        track: "Marketing",
        room: "Main hall",
        speakers: [
          person("Daniel Okafor", "Head of Support, Tidewater", "daniel-okafor"),
          person("Freya Holm", "Customer success, Kite", "freya-holm"),
          person("Sara Lindqvist", "Operations, Parallax", "sara-lindqvist"),
        ],
      },
    ],
  },
  {
    id: "day-2",
    label: "Day 2",
    date: "Friday, May 14",
    dateTime: "2027-05-14",
    sessions: [
      {
        id: "coffee",
        time: "09:00",
        endTime: "09:30",
        title: "Coffee and pastries",
        room: "Foyer",
        kind: "break",
      },
      {
        id: "launch-dashboard",
        time: "09:30",
        endTime: "10:15",
        title: "The launch-day dashboard we actually watch",
        description:
          "Five numbers on one screen, and the alerts that wake someone up. Priya shows the dashboard Fernhill keeps open from launch morning until the Monday after.",
        track: "Engineering",
        room: "Main hall",
        speakers: [person("Priya Raman", "CTO, Fernhill", "priya-raman")],
      },
      {
        id: "launch-page",
        time: "09:30",
        endTime: "10:15",
        title: "A launch page that answers the first ten questions",
        description:
          "Brightline cut launch-week support email by a third by answering questions on the page itself. Ines shares the ten questions and where each answer goes.",
        track: "Marketing",
        room: "Loft",
        speakers: [person("Ines Duarte", "Founder, Brightline", "ines-duarte")],
      },
      {
        id: "plan-workshop",
        time: "10:30",
        endTime: "12:00",
        title: "Plan a launch in ninety minutes",
        description:
          "Bring a real launch. Hana and Jonas take you from a blank timeline to owners, dates and a brief your team can review on Monday. Twenty seats.",
        track: "Product",
        room: "Workshop room",
        speakers: [
          person("Hana Kim", "Designer, Kite", "hana-kim"),
          person("Jonas Tamm", "Product Manager, Northpeak", "jonas-tamm"),
        ],
        kind: "workshop",
      },
      {
        id: "measuring",
        time: "10:30",
        endTime: "11:15",
        title: "Measuring a launch after the first week",
        description:
          "Launch-day traffic is easy to count. Lena on the numbers that tell you a month later whether the launch worked, and how to collect them before you need them.",
        track: "Marketing",
        room: "Main hall",
        speakers: [person("Lena Brandt", "Growth Lead, Tidewater", "lena-brandt")],
      },
      {
        id: "lunch-2",
        time: "12:00",
        endTime: "13:00",
        title: "Lunch",
        room: "Courtyard",
        kind: "break",
      },
      {
        id: "cutting-scope",
        time: "13:00",
        endTime: "13:45",
        title: "Cutting scope in launch week",
        description:
          "Something always slips. Wen on deciding what to cut, who decides, and how to tell everyone without moving the date.",
        track: "Product",
        room: "Main hall",
        speakers: [person("Wen Hao", "Product Lead, Monolith", "wen-hao")],
      },
      {
        id: "closing-keynote",
        time: "14:00",
        endTime: "14:45",
        title: "What ships next in Kite",
        description:
          "A first look at what the team is building this year, with time for your questions. Drinks on the terrace afterwards.",
        room: "Main hall",
        speakers: [person("Mateo Ruiz", "Co-founder, Kite", "mateo-ruiz")],
        kind: "keynote",
      },
    ],
  },
]

const SESSIONS = DAYS.flatMap((day) =>
  day.sessions.filter((session) => session.kind !== "break").map((session) => ({ day, session }))
)
const APPEARANCES = SESSIONS.flatMap(({ day, session }) =>
  (session.speakers ?? []).map((speaker) => ({ speaker, day, session }))
)

// Every speaker once, in the order they take the stage, with their session under their name.
const SPEAKERS: TeamMember[] = APPEARANCES.filter(
  ({ speaker }, index) =>
    APPEARANCES.findIndex((other) => other.speaker.name === speaker.name) === index
).map(({ speaker, day, session }) => ({
  name: speaker.name,
  role: speaker.role ?? "",
  image: speaker.image,
  bio: session.title,
  location: `${day.label}, ${session.time}`,
}))

const TRACKS = new Set(SESSIONS.flatMap(({ session }) => session.track ?? []))

const STATS: Stat[] = [
  {
    value: SPEAKERS.length,
    label: "speakers",
    caption: "From Kite and the teams that plan their launches in it.",
  },
  {
    value: SESSIONS.length,
    label: "sessions",
    caption: "Keynotes, talks, a panel and hands-on workshops.",
  },
  {
    value: TRACKS.size,
    label: "tracks",
    caption: "Product, engineering and marketing, side by side.",
  },
  {
    value: 600,
    label: "attendees",
    caption: "In the room at the Ropeworks, and more on the livestream.",
  },
]

const TICKETS: ComparisonPlan[] = [
  {
    id: "online",
    name: "Online",
    price: "$49",
    unit: "per person",
    cta: { label: "Watch online", href: "#" },
  },
  {
    id: "in-person",
    name: "In person",
    price: "$390",
    unit: "per person",
    cta: { label: "Book a seat", href: "#" },
    highlighted: true,
  },
  {
    id: "team",
    name: "Team",
    price: "$1,560",
    unit: "for five",
    cta: { label: "Book five seats", href: "#" },
    badge: "Save 20%",
  },
]

const INCLUDED: ComparisonSection[] = [
  {
    title: "Talks",
    rows: [
      {
        feature: "Every keynote and talk, live",
        hint: "Every track, with live captions.",
        values: { online: true, "in-person": true, team: true },
      },
      {
        feature: "Recordings, online within a week",
        values: { online: true, "in-person": true, team: true },
      },
      {
        feature: "Questions for the speakers",
        values: { online: "In the chat", "in-person": "In the room", team: "In the room" },
      },
    ],
  },
  {
    title: "At the Ropeworks",
    rows: [
      { feature: "Entry on both days", values: { online: false, "in-person": true, team: true } },
      {
        feature: "A place in one workshop",
        hint: "Twenty seats each, booked after checkout.",
        values: { online: false, "in-person": true, team: true },
      },
      { feature: "Lunch and coffee", values: { online: false, "in-person": true, team: true } },
      {
        feature: "Drinks on the terrace",
        hint: "After the closing keynote on Friday.",
        values: { online: false, "in-person": true, team: true },
      },
    ],
  },
  {
    title: "Booking",
    rows: [
      { feature: "People", values: { online: "1", "in-person": "1", team: "5" } },
      {
        feature: "Change the name on a ticket",
        values: { online: true, "in-person": true, team: true },
      },
      { feature: "Pay by invoice", values: { online: false, "in-person": false, team: true } },
    ],
  },
]

const QUESTIONS: FaqItem[] = [
  {
    question: "Where is the Ropeworks?",
    answer:
      "On the harbour in Wrenhaven, a ten-minute walk from Wrenhaven Central station. Talks are in the main hall and the loft, workshops in the workshop room, and lunch is in the courtyard.",
  },
  {
    question: "How do I get there, and where should I stay?",
    answer:
      "Trains from the airport reach Wrenhaven Central every fifteen minutes. We hold rooms at two hotels on the harbour until April 1, and the booking link comes with your ticket.",
  },
  {
    question: "Can I get a refund?",
    answer:
      "Yes, in full until April 13, a month before the summit. After that, give your ticket to a colleague by changing the name on it, at no cost.",
  },
  {
    question: "Will the talks be recorded?",
    answer:
      "Every keynote and talk is recorded and online within a week, for every ticket holder. Workshops are not recorded, so people can speak freely about their own launches.",
  },
  {
    question: "Is the venue accessible?",
    answer:
      "Every room has step-free access, with a lift to the loft. The main hall has a hearing loop, and every talk has live captions in the room and on the stream. Tell us what you need when you book and we will arrange it.",
  },
]

const FOOTER: FooterColumn[] = [
  { title: "Summit", links: NAVIGATION },
  {
    title: "Visit",
    links: [
      { label: "Venue and travel", href: "#faq" },
      { label: "Accessibility", href: "#faq" },
      { label: "Code of conduct", href: "#" },
    ],
  },
  {
    title: "Kite",
    links: [
      { label: "About Kite", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Contact", href: "mailto:summit@example.com" },
    ],
  },
]

/**
 * The site of a conference or launch event, assembled from FreeUI blocks. The schedule in DAYS is
 * the source for the speakers and the numbers, so a change to the programme shows up everywhere.
 * Point each ticket's cta at your checkout, and open a block in components/ to change its layout.
 */
export default function Page() {
  return (
    <>
      <NavbarFloating
        brand={{ label: "Kite Launch Summit", href: "/" }}
        links={NAVIGATION}
        signIn={null}
        cta={{ label: "Get tickets", href: "#tickets" }}
      />
      <main>
        <DitherBackground className="border-b">
          {/* The background colour under the text, so the dots show around the words, not behind them. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_540px_52%_at_50%_55%,var(--background)_55%,transparent),linear-gradient(to_bottom,var(--background),transparent_40%)]"
          />
          <HeroGrid
            announcement={{
              badge: "May 13 and 14",
              label: "The Ropeworks, Wrenhaven",
              href: "#faq",
            }}
            title="Kite Launch Summit 2027"
            description="Two days of talks and workshops on planning launches that land, from the people who run them. Join us in Wrenhaven, or watch live from anywhere."
            primaryAction={{ label: "Get tickets", href: "#tickets" }}
            secondaryAction={{ label: "See the schedule", href: "#schedule" }}
            proof={`${SPEAKERS.length} speakers from Kite, Fernhill, Lumio and more`}
            people={SPEAKERS.slice(0, 4)}
          />
        </DitherBackground>
        <StatsTicker
          title="Two days with the people who ship"
          description="Talks for product, engineering and marketing, with the keynotes and the breaks shared by everyone."
          stats={STATS}
        />
        <div id="speakers">
          <TeamGrid
            title="Speakers"
            description="People who plan launches for a living, from Kite and from the teams that use it."
            members={SPEAKERS}
            hiring={{
              title: "Who speaks when",
              description: "Both days, hour by hour, with a filter for each track.",
              label: "See the schedule",
              href: "#schedule",
            }}
          />
        </div>
        <div id="schedule">
          <EventSchedule
            title="Schedule"
            description="Kite Launch Summit runs May 13 and 14 at the Ropeworks in Wrenhaven. All times are local. Open a session for the details."
            days={DAYS}
          />
        </div>
        <div id="tickets">
          {/* stickyTop is the navbar's height, so the row of tickets pins just below it. */}
          <ComparisonTable
            title="Tickets"
            description="Watch from anywhere, or join us at the Ropeworks. Every ticket includes the recordings."
            plans={TICKETS}
            sections={INCLUDED}
            stickyTop={68}
          />
        </div>
        <div id="faq">
          <FaqAccordion
            title="Questions"
            description="The venue, getting there, refunds, recordings and access."
            items={QUESTIONS}
            contact={{
              prompt: "Anything else?",
              label: "Write to the summit team",
              href: "mailto:summit@example.com",
            }}
          />
        </div>
        <CtaAurora
          title="See you at the Ropeworks"
          description="May 13 and 14, 2027, in Wrenhaven. Seats in the room and in the workshops are limited."
          primaryAction={{ label: "Get tickets", href: "#tickets" }}
          secondaryAction={{ label: "See the schedule", href: "#schedule" }}
          // The dither behind the hero is this page's decoration, so the ending stays plain.
          aurora={false}
        />
      </main>
      <FooterColumns
        brand="Kite Launch Summit"
        tagline="Two days on planning launches that land. May 13 and 14, 2027, at the Ropeworks in Wrenhaven."
        columns={FOOTER}
      />
    </>
  )
}
