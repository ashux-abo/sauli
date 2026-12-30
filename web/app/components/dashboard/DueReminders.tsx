import type { Entry } from "../../types/entry.types"
import { dueStatus } from "../../utils/entry.utils"

export function DueReminders({ entries }: { entries: Entry[] }) {
  const due = entries.filter((e) => dueStatus(e.due_date))
  if (due.length === 0) return null

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-black">Due soon and overdue</h2>
      <ul className="max-w-md divide-y divide-slate-200">
        {due.map((e) => (
          <li key={e.id} className="flex justify-between gap-4 py-2 text-sm">
            <span className="text-black">{e.person.name}: {e.note}</span>
            <span className="text-gray-500">
              {dueStatus(e.due_date) === "overdue" ? "Overdue" : "Due"} {e.due_date}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
