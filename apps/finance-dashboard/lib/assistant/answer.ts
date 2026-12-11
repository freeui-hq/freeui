import type { State } from "@/lib/finance/types"

import { read } from "./question"
import { list, sentences } from "./say"
import { SMALL_TALK, TOPICS } from "./topics"
import { outOfSight } from "./topics/parts"
import { starters, unknown } from "./topics/talk"
import type { Answer, Question, Slot, Topic } from "./types"

/**
 * The answer to the last of some questions, which can lean on the ones before it.
 *
 * No model answers it. It is read for the words it uses (question.ts), the first topic to hear it
 * works the answer out with lib/finance (topics), and what no topic hears, it says it does not know.
 * To use a language model, call it here with the questions so far. Give it the functions of
 * lib/finance as tools rather than the transactions, and its figures stay right.
 */
export function answer(asked: string[], state: State): Answer {
  let before: Question | null = null
  let question: Question | null = null
  for (const text of asked) {
    question = follow(before, read(text, state), state)
    const topic = topicOf(question, state)
    if (topic && !SMALL_TALK.includes(topic)) before = question
  }
  const topic = question && topicOf(question, state)
  if (!question || !topic) return unknown(state)
  if (question.stranger && topic.among) return notFound(state, question.stranger, topic.among)
  // Nothing is known of a time before the first transaction, whatever it is that is asked about it.
  const [when] = question.periods
  const unseen = when && when.to < state.since ? outOfSight(state, when) : null
  return unseen ?? topic.answer(question, state)
}

const topicOf = (question: Question, state: State) => TOPICS.find((topic) => topic.hears(question, state))

function notFound(state: State, name: string, { what, names }: NonNullable<Topic["among"]>): Answer {
  const all = names(state)
  return {
    text: sentences(`I could not find “${name}” among your ${what}.`, all.length > 0 && `You have ${list(all)}.`),
    next: starters(state).slice(0, 3),
  }
}

/** What a question can name. A follow-up that names one thing is no longer about another. */
const NAMES = {
  categories: [],
  merchants: [],
  mention: null,
  accounts: [],
  bill: null,
  goal: null,
  security: null,
  stranger: null,
}

const has = (question: Question, slot: Slot) =>
  Array.isArray(question[slot]) ? question[slot].length > 0 : question[slot] !== null

/**
 * "And in October?" wants to know what the question before it did, and "Why?" is about what that was
 * about: a question that has only the one takes the other from the question before.
 */
function follow(before: Question | null, question: Question, state: State): Question {
  const topic = before && topicOf(before, state)
  if (!before || !topic?.takes) return question
  const length = question.words.trim().split(" ").length
  const leans = /^ (and|but|or|if|what if|what about|how about) /.test(question.words)
  // A name that is nowhere in the data only follows on when there is little else: "What about pets?"
  if (question.stranger !== null && !leans && length > 3) return question
  const given = topic.takes.filter((slot) => has(question, slot))
  if (
    given.length &&
    (question.cues.size === 0 || (leans && (topicOf(question, state) === topic || given.includes("amount"))))
  ) {
    const about = given.some((slot) => slot in NAMES) ? { ...before, ...NAMES, apart: question.apart } : before
    return {
      ...about,
      ...Object.fromEntries(given.map((slot) => [slot, question[slot]])),
      words: about.words + question.words.slice(1),
    }
  }
  // Topics about the same things take the same, and share the list of it.
  if (length <= 4 && !given.length && topicOf(question, state)?.takes === topic.takes) {
    return { ...before, words: question.words, cues: question.cues }
  }
  return question
}

export { starters }
