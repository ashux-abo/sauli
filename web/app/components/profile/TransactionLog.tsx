import type { Transaction } from "~/types/entry.types"
import { formatPeso } from "~/utils/entry.utils"

function describe(t: Transaction) {
  if (t.kind === "return") {
    if (t.amount_centavos != null) {
      return t.direction === "lent"
        ? `${t.person_name} returned ${formatPeso(t.amount_centavos)}`
        : `You returned ${formatPeso(t.amount_centavos)} to ${t.person_name}`
    }
    return t.direction === "lent"
      ? `${t.person_name} returned an item`
      : `You returned an item to ${t.person_name}`
  }
  return t.direction === "lent" ? `${t.person_name} paid you` : `You paid ${t.person_name}`
}

export function TransactionLog({ transactions }: { transactions: Transaction[] }) {
  return (
    <section aria-labelledby="transaction-log-heading" className="space-y-3">
      <div>
        <h2 id="transaction-log-heading" className="text-lg font-semibold text-slate-900">
          Transaction logs
        </h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Payments sent and received, plus items or money returned.
        </p>
      </div>

      {transactions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
          No transactions yet. Payments and returns will show up here.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="hidden grid-cols-[minmax(0,1fr)_110px_140px] gap-4 border-b border-slate-200 bg-slate-50/70 px-5 py-2.5 text-xs font-medium text-slate-500 sm:grid">
            <span>Transaction</span>
            <span>Date</span>
            <span className="text-right">Amount</span>
          </div>
          <ul className="divide-y divide-slate-200">
            {transactions.map((t) => (
              <li
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4 sm:grid sm:grid-cols-[minmax(0,1fr)_110px_140px] sm:gap-4"
              >
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-900">
                    <span className="truncate">{describe(t)}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        t.kind === "return"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {t.kind === "return" ? "Return" : "Payment"}
                    </span>
                  </p>
                  {t.note && <p className="mt-0.5 truncate text-xs text-slate-500">{t.note}</p>}
                </div>
                <span className="text-xs text-slate-500 sm:text-sm sm:text-slate-600">{t.date}</span>
                <span className="text-sm font-medium tabular-nums text-slate-900 sm:text-right">
                  {t.amount_centavos != null ? (
                    formatPeso(t.amount_centavos)
                  ) : (
                    <span className="text-xs font-normal text-slate-400">No amount</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
