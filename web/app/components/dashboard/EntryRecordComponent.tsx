import type { Entry } from "../../types/entry.types"
import { dueStatus, formatPeso, remaining } from "../../utils/entry.utils"

interface EntryRecordCardProps {
  entry: Entry
}

export function EntryRecordCard({ entry }: EntryRecordCardProps) {
  const status = dueStatus(entry.due_date)

  return (
    <section className="flex w-72 shrink-0 flex-col items-center rounded-2xl border border-slate-300 bg-white p-6 text-center">
      <div aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-lg font-semibold text-rose-500">
        {entry.person.name.charAt(0).toUpperCase()}
      </div>
      <h3 className="mt-3 font-semibold text-black">{entry.person.name}</h3>
      <p className="mt-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-600">
        {entry.direction === "lent" ? "Owes you" : "You owe"}
      </p>
      {entry.amount_centavos != null && (
        <p className="mt-4 text-3xl font-bold text-black">{formatPeso(remaining(entry))}</p>
      )}
      <p className="mt-2 text-sm text-gray-500">{entry.note}</p>
      {entry.due_date && (
        <p className={`mt-1 text-xs ${status === "overdue" ? "font-semibold text-rose-700" : "text-gray-500"}`}>
          {status === "overdue" ? "Overdue since" : status === "soon" ? "Due soon:" : "Due"} {entry.due_date}
        </p>
      )}
    </section>
  )
}
