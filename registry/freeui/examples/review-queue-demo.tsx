"use client"

import * as React from "react"

import { ReviewQueue, type ReviewItem } from "@/registry/freeui/blocks/review-queue"

const person = (name: string) => ({
  name,
  image: `/images/people/${name.toLowerCase().replace(" ", "-")}.webp`,
})

const PRICING = {
  id: "pricing",
  title: "Pricing page",
  quote: "The mobile app is included in every plan. Team is $12 a person each month from February 16.",
  url: "https://example.com/pricing",
  meta: "Valid until March 31",
}

const DRAFTS: ReviewItem[] = [
  {
    id: "phone",
    title: "Kite is now on your phone",
    channel: "Blog",
    author: person("Lena Okafor"),
    time: "20m ago",
    sources: [
      {
        id: "brief",
        title: "Launch brief, mobile app",
        quote: "Out in both stores on Tuesday, February 23.",
        meta: "Checked by Hana Kim on December 4",
      },
      {
        id: "features",
        title: "Feature list, version 1.0",
        quote: "Checklists, dates and comments. Works offline and catches up on reconnecting.",
        meta: "Checked by Mateo Ruiz on December 2",
      },
      PRICING,
    ],
    sentences: [
      { id: "1", text: "Kite is now on your phone.", sources: ["brief"] },
      {
        id: "2",
        text: "The app for iPhone and Android keeps every launch with you, so you can check off a task between meetings or move a date when plans change.",
        sources: ["features"],
      },
      {
        id: "3",
        text: "It works offline and catches up when you are back.",
        sources: ["features"],
        paragraph: true,
      },
      {
        id: "4",
        text: "In the beta, teams finished their launch checklists two days sooner.",
        issue: "Needs a source",
      },
      {
        id: "5",
        text: "It comes with every plan, and you can get it today from the App Store or Google Play.",
        sources: ["pricing"],
        paragraph: true,
      },
    ],
    before: `Kite is now on your phone. Our brand new app for iPhone and Android keeps your launches with you, so you can check off a task between meetings.

It works offline. In the beta, teams finished their launch checklists much faster.

You can get it today from the App Store or Google Play.`,
  },
  {
    id: "prices",
    title: "Our prices in February",
    channel: "Email",
    author: person("Mateo Ruiz"),
    time: "1h ago",
    sources: [
      PRICING,
      {
        id: "terms",
        title: "Terms of service, section 4",
        quote: "Prices change on the date of renewal.",
        meta: "Checked by Amara Mensah on November 30",
      },
    ],
    sentences: [
      { id: "1", text: "From February 16, the Team plan is $12 a person each month.", sources: ["pricing"] },
      { id: "2", text: "If you are on it already, nothing changes until you renew.", sources: ["terms"] },
      {
        id: "3",
        text: "Questions? Reply to this email, and one of us will answer the same day.",
        paragraph: true,
      },
    ],
  },
  {
    id: "lessons",
    title: "What five launches taught us",
    channel: "Blog",
    author: person("Hana Kim"),
    time: "3h ago",
    sources: [
      {
        id: "report",
        title: "Launches of the year, report",
        quote: "In four of the five, each task had one owner from the first day.",
        meta: "Checked by Tomas Silva on December 8",
      },
    ],
    sentences: [
      { id: "1", text: "We looked at the five busiest launches on Kite this year.", sources: ["report"] },
      { id: "2", text: "Four of them gave every task one owner from the first day.", sources: ["report"] },
      { id: "3", text: "The other one slipped by three weeks.", issue: "Check the number", sources: ["report"] },
      { id: "4", text: "So begin with names, not dates.", paragraph: true },
      { id: "5", text: "Most teams say they sleep better for it.", issue: "Needs a source" },
    ],
  },
  {
    id: "speakers",
    title: "Meet the speakers",
    channel: "X",
    author: person("Nina Petrova"),
    time: "Yesterday",
    sources: [
      {
        id: "programme",
        title: "Kite Launch Summit, programme",
        quote: "May 13 and 14, The Ropeworks, Wrenhaven. Seventeen speakers.",
        meta: "Checked by Jonas Tamm on December 7",
      },
    ],
    sentences: [
      { id: "1", text: "Seventeen speakers, two days, one old ropeworks by the water.", sources: ["programme"] },
      { id: "2", text: "Kite Launch Summit is on May 13 and 14, and tickets are open.", sources: ["programme"] },
    ],
  },
]

const without = (id: string) => (items: ReviewItem[]) => items.filter((item) => item.id !== id)

export default function ReviewQueueDemo() {
  const [items, setItems] = React.useState(DRAFTS)

  return (
    <div className="mx-auto w-full max-w-6xl p-4 sm:p-8">
      <ReviewQueue
        items={items}
        onApprove={async (id) => {
          // Saving it would go here.
          await new Promise((resolve) => setTimeout(resolve, 500))
          setItems(without(id))
        }}
        onReturn={(id) => setItems(without(id))}
        onSentencesChange={(id, sentences) =>
          setItems((all) =>
            all.map((item) =>
              item.id === id
                ? {
                    ...item,
                    // Rewriting a sentence that was flagged, or giving it a source, settles it.
                    sentences: sentences.map((sentence) => {
                      const was = item.sentences.find((each) => each.id === sentence.id)
                      const isSame = was?.text === sentence.text && was.sources?.length === sentence.sources?.length
                      return isSame ? sentence : { ...sentence, issue: undefined }
                    }),
                  }
                : item
            )
          )
        }
        empty={
          <>
            <p className="font-semibold tracking-tight">Nothing is waiting</p>
            <p className="text-sm text-muted-foreground">You have been through all four drafts.</p>
            <button
              type="button"
              onClick={() => setItems(DRAFTS)}
              className="mt-4 h-9 self-center rounded-lg border bg-background px-3.5 text-sm font-medium shadow-xs outline-none transition-colors hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              Start again
            </button>
          </>
        }
      />
    </div>
  )
}
