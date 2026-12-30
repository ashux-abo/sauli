import type { Entry, LoanDirection } from "../../types/entry.types"
import { formatPeso, remaining } from "../../utils/entry.utils"

function openRecords(entries: Entry[], direction: LoanDirection) {
  return entries.filter((e) => e.direction === direction)
}

function totalFor(entries: Entry[]) {
  return entries.reduce((sum, e) => sum + remaining(e), 0)
}

function countLabel(count: number) {
  if (count === 0) return "Nothing open"
  return `Across ${count} open ${count === 1 ? "record" : "records"}`
}

export function SummaryTotals({ entries }: { entries: Entry[] }) {
  const lent = openRecords(entries, "lent")
  const borrowed = openRecords(entries, "borrowed")
  const lentTotal = totalFor(lent)
  const borrowedTotal = totalFor(borrowed)
  const net = lentTotal - borrowedTotal

  return (
    <dl className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="grid flex-1 sm:grid-cols-2">
        <div className="px-5 py-5 sm:px-6">
          <dt className="text-sm text-slate-500">Owed to you</dt>
          <dd className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {formatPeso(lentTotal)}
            </span>
            <span className="text-xs text-slate-500">{countLabel(lent.length)}</span>
          </dd>
        </div>

        <div className="border-t border-slate-200 px-5 py-5 sm:border-l sm:border-t-0 sm:px-6">
          <dt className="text-sm text-slate-500">You owe</dt>
          <dd className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {formatPeso(borrowedTotal)}
            </span>
            <span className="text-xs text-slate-500">{countLabel(borrowed.length)}</span>
          </dd>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-5 py-2.5 text-xs sm:px-6">
        <span className="text-slate-500">Net balance</span>
        <span
          className={`font-medium tabular-nums ${
            net > 0 ? "text-emerald-700" : net < 0 ? "text-red-700" : "text-slate-600"
          }`}
        >
          {net > 0 ? `+${formatPeso(net)}` : net < 0 ? `−${formatPeso(Math.abs(net))}` : formatPeso(0)}
          {net !== 0 && <span className="font-normal text-slate-500"> {net > 0 ? "in your favor" : "to settle"}</span>}
        </span>
      </div>
    </dl>
  )
}
