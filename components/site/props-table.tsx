import type { PropDoc } from "@/registry/catalog"

export function PropsTable({ props }: { props: PropDoc[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border">
      <table className="w-full min-w-xl text-left text-sm">
        <thead className="border-b bg-muted/50 text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">Prop</th>
            <th scope="col" className="px-4 py-3 font-medium">Type</th>
            <th scope="col" className="px-4 py-3 font-medium">Default</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {props.map((prop) => (
            <tr key={prop.name} className="align-top">
              <td className="px-4 py-3">
                <code className="font-mono text-sm font-medium">{prop.name}</code>
                <p className="mt-1 text-muted-foreground">{prop.description}</p>
              </td>
              <td className="px-4 py-3">
                <code className="font-mono text-xs break-words text-muted-foreground">{prop.type}</code>
              </td>
              <td className="px-4 py-3">
                <code className="font-mono text-xs text-muted-foreground">{prop.default ?? "–"}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
