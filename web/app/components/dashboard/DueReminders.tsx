import type { Entry } from "../../types/entry.types"
import { dueMeta, dueStatus } from "../../utils/entry.utils"

export function DueReminders({ entries }: { entries: Entry[] }) {
  const due = entries
    .filter((e) => dueStatus(e.due_date))
    .sort((a, b) => (a.due_date ?? "").localeCompare(b.due_date ?? ""))

  return (
    <section
      aria-labelledby="due-soon-heading"
      className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="due-soon-heading" className="text-base font-semibold text-slate-900">
          Due soon &amp; overdue
        </h2>
        {due.length > 0 && (
          <span className="text-xs text-slate-500">
            {due.length} {due.length === 1 ? "record" : "records"}
          </span>
        )}
      </div>

      {due.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">Nothing due in the next 7 days. You're all set for now.</p>
      ) : (
        <ul className="-mx-2 mt-3 flex-1 space-y-0.5">
          {due.map((e) => {
            const meta = dueMeta(e.due_date)
            if (!meta) return null
            return (
              <li key={e.id} className="flex items-center gap-3 rounded-xl px-2 py-2">
                <span
                  className={`flex w-11 shrink-0 flex-col items-center rounded-lg border py-1.5 leading-none ${
                    meta.overdue
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-slate-200 bg-slate-50 text-slate-700"
                  }`}
                >
                  <span className="text-[10px] font-semibold tracking-wide">{meta.month}</span>
                  <span className="mt-1 text-sm font-semibold">{meta.day}</span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{e.person.name}</p>
                  <p className="truncate text-xs text-slate-500">{e.note}</p>
                </div>
                <span
                  className={`shrink-0 text-right text-xs font-medium ${
                    meta.overdue ? "text-red-600" : "text-amber-700"
                  }`}
                >
                  {meta.relative}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
