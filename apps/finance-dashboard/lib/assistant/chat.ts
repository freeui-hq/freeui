"use client"

import { useSyncExternalStore } from "react"

import type { Answer } from "./types"

/*
 * The conversation with the assistant. It is kept in memory, so it is still there when you come back
 * from another page, and a reload or signing out starts over. An answer is worked out at once, then
 * written out a few words at a time, as one from a model would arrive.
 */

export type Message = {
  id: string
  role: "user" | "assistant"
  content: string
  /** More of it is on the way. */
  streaming?: boolean
  /** It was stopped before it was all there. */
  stopped?: boolean
  /** The whole of the answer it is writing out. */
  answer?: Answer
}

export type Chat = {
  messages: Message[]
  /** A question has been asked, and nothing of its answer has arrived. */
  thinking: boolean
  /** Goes up with each person whose it is. */
  person: number
}

const EMPTY: Chat = { messages: [], thinking: false, person: 0 }

let chat = EMPTY
let count = 0
/** Counts up whenever a reply starts or is cut short, so that one that has been cut short knows. */
let turn = 0
const listeners = new Set<() => void>()

function set(next: Partial<Chat>) {
  chat = { ...chat, ...next }
  for (const listener of listeners) listener()
}

export const useChat = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    () => chat,
    () => EMPTY
  )

/** Whether an answer is on its way. */
export const isBusy = ({ messages, thinking }: Chat) => thinking || messages.at(-1)?.streaming === true

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Asks a question. `answer` is given it with those before it, the last one last. */
export async function ask(question: string, answer: (asked: string[]) => Answer) {
  if (isBusy(chat)) return
  const asked = chat.messages.filter((message) => message.role === "user").map((message) => message.content)
  const reply = answer([...asked, question])
  const mine = ++turn
  const isCut = () => mine !== turn
  set({ messages: [...chat.messages, { id: `m${++count}`, role: "user", content: question }], thinking: true })

  const id = `m${++count}`
  const before = chat.messages
  const write = (content: string, streaming: boolean) =>
    set({ messages: [...before, { id, role: "assistant", content, streaming, answer: reply }], thinking: false })

  await pause(450)
  if (isCut()) return
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let written = ""
    for (const words of reply.text.match(/(\S+\s*){1,2}/g) ?? []) {
      written += words
      write(written, true)
      await pause(45)
      if (isCut()) return
    }
  }
  write(reply.text, false)
}

/** Ends the answer where it is. */
export function stop() {
  turn++
  set({
    messages: chat.messages.map((message) =>
      message.streaming ? { ...message, streaming: false, stopped: true } : message
    ),
    thinking: false,
  })
}

/** Starts over. Returns a function that brings the conversation back, though not for someone else. */
export function newChat() {
  stop()
  const { messages, person } = chat
  set({ messages: [] })
  return () => {
    if (chat.person !== person) return
    stop()
    set({ messages })
  }
}

/** Starts over for someone else. */
export function forget() {
  newChat()
  set({ person: chat.person + 1 })
}
