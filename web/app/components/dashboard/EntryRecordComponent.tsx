import { ArrowDownLeft, ArrowUpRight } from "lucide-react"
import type { Entry } from "../../types/entry.types"
import { dueMeta, dueStatus, formatPeso, remaining } from "../../utils/entry.utils"
import { PersonAvatar } from "./PersonAvatar"

interface EntryRecordCardProps {
  entry: Entry
  onReturn: () => void
}

export function EntryRecordCard({ entry, onReturn }: EntryRecordCardProps) {
  const owedToYou = entry.direction === "lent"
  const DirectionIcon = owedToYou ? ArrowUpRight : ArrowDownLeft
  const status = dueStatus(entry.due_date)
  const meta = dueMeta(entry.due_date)
  const hasAmount = entry.amount_centavos != null

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <PersonAvatar name={entry.person.name} size="md" />
          <h3 className="truncate font-semibold text-slate-900">{entry.person.name}</h3>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
            owedToYou ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
          }`}
        >
          <DirectionIcon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2.2} />
          {owedToYou ? "Owes you" : "You owe"}
        </span>
      </div>

      <div className="mt-5 min-w-0">
        {hasAmount ? (
          <>
            <p className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {formatPeso(remaining(entry))}
            </p>
            <p className="mt-1.5 text-sm text-slate-600">{entry.note}</p>
          </>
        ) : (
          <p className="text-base font-semibold text-slate-900">{entry.note}</p>
        )}
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-slate-100 pt-3 text-xs">
        <span className="flex min-w-0 items-center gap-2">
          {meta ? (
            <>
              <span
                className={
                  status === "overdue"
                    ? "font-medium text-red-600"
                    : status === "soon"
                      ? "font-medium text-amber-700"
                      : "text-slate-600"
                }
              >
                {meta.relative}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                /
              </span>
              <span className="text-slate-500">
                {meta.month.charAt(0) + meta.month.slice(1).toLowerCase()} {meta.day}
              </span>
            </>
          ) : (
            <span className="text-slate-400">No due date</span>
          )}
        </span>

        <button
          type="button"
          role="switch"
          aria-checked={false}
          aria-label={`Mark "${entry.note}" as returned`}
          onClick={onReturn}
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-full py-0.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2"
        >
          <span
            aria-hidden="true"
            className="relative inline-flex h-4 w-7 items-center rounded-full bg-slate-200 transition-colors group-hover:bg-slate-300"
          >
            <span className="ml-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out motion-safe:group-hover:translate-x-0.5" />
          </span>
          Returned
        </button>
      </div>
    </article>
  )
}
