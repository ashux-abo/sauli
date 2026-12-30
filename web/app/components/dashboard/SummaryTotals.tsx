import type { Entry, LoanDirection } from "../../types/entry.types"
import { formatPeso, remaining } from "../../utils/entry.utils"

export function SummaryTotals({ entries }: { entries: Entry[] }) {
  const total = (direction: LoanDirection) =>
    entries
      .filter((e) => e.direction === direction)
      .reduce((sum, e) => sum + remaining(e), 0)

  return (
    <dl className="flex flex-wrap gap-4">
      {[
        { label: "Owed to you", value: total("lent") },
        { label: "You owe", value: total("borrowed") },
      ].map(({ label, value }) => (
        <div key={label} className="w-56 rounded-2xl bg-rose-50 p-4">
          <dt className="text-sm text-gray-600">{label}</dt>
          <dd className="text-2xl font-bold text-black">{formatPeso(value)}</dd>
        </div>
      ))}
    </dl>
  )
}
