/* The names of places, which people and banks write in ways of their own. */

/** Text as bare words with a space on either side, such as " refund from linden co ". */
export const wordsOf = (text: string) =>
  ` ${text.normalize("NFKD").replace(/[\p{M}'’]/gu, "").toLowerCase().match(/[\p{L}\p{N}]+/gu)?.join(" ") ?? ""} `

/** The same without the numbers that banks put in, such as the day or the branch, unless there is nothing else. */
export function placeIn(text: string) {
  const words = wordsOf(text)
  const named = words.split(" ").filter((word) => !/\d/.test(word)).join(" ")
  return named.trim() ? named : words
}
