import type { Entry } from "../../types/entry.types"

interface EntryRecordCardProps {
  entry: Entry
}

export function EntryRecordCard({ entry }: EntryRecordCardProps) {
  return (
    <section className="flex w-full max-w-xs flex-col items-center rounded-2xl border border-slate-300 bg-white p-6 text-center">
      <div
        aria-hidden="true"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-lg font-semibold text-rose-500"
      >
        {entry.person.name.charAt(0).toUpperCase()}
      </div>

      <h3 className="mt-3 font-semibold text-black">{entry.person.name}</h3>

      <p className="mt-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-600">
        {entry.direction === "lent" ? "Owes you" : "You owe"}
      </p>

      {entry.amount_centavos != null && (
        <p className="mt-4 text-3xl font-bold text-black">
          ₱{(entry.amount_centavos / 100).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
          })}
        </p>
      )}

      <p className="mt-2 text-sm text-gray-500">{entry.note}</p>

      {entry.due_date && (
        <p className="mt-1 text-xs text-gray-500">Due {entry.due_date}</p>
      )}
    </section>
  )
}
