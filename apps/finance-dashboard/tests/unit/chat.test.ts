import { expect, test, vi } from "vitest"

import { ask, forget, newChat, useChat as chat } from "@/lib/assistant/chat"

// Outside React, what the hook gives is what there is now.
vi.mock("react", () => ({ useSyncExternalStore: (_: unknown, now: () => unknown) => now() }))
vi.stubGlobal("matchMedia", () => ({ matches: true }))

const said = () => chat().messages.map(({ content }) => content)

test("a conversation comes back for the one who had it, and for nobody else", async () => {
  await ask("How much is in my savings?", () => ({ text: "Plenty.", next: [] }))
  const undo = newChat()
  expect(said()).toEqual([])
  undo()
  expect(said()).toEqual(["How much is in my savings?", "Plenty."])

  const undoLate = newChat()
  forget()
  undoLate()
  expect(said()).toEqual([])
})
