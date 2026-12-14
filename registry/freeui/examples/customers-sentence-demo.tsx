import { CustomersSentence } from "@/registry/freeui/blocks/customers-sentence"

export default function CustomersSentenceDemo() {
  return (
    <>
      {/* Until it has names, it says what goes there. */}
      <CustomersSentence />
      {/* Sample companies, as a real list would read: a name with a case study links to it. */}
      <CustomersSentence
        before="Launch teams at"
        customers={[
          { name: "Fernhill", href: "#" },
          { name: "Northpeak" },
          { name: "Lumio", href: "#" },
          { name: "Tidewater" },
        ]}
        after="plan their launches in Kite."
      />
    </>
  )
}
