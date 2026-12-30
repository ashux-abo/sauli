import { Check } from "lucide-react"
import type { Payment } from "../../types/entry.types"
import { formatPeso } from "../../utils/entry.utils"

export function RecentPayments({ payments }: { payments: Payment[] }) {
  if (payments.length === 0) return null

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-slate-900">Recent payments</h2>
      <ul className="w-full divide-y divide-slate-200">
        {payments.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-4 py-2.5 text-sm">
            <span className="flex min-w-0 items-center gap-2 text-slate-900">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2.4} />
              </span>
              <span className="truncate">
                {p.direction === "lent" ? `${p.person_name} paid you` : `You paid ${p.person_name}`}{" "}
                {formatPeso(p.amount_centavos)}
              </span>
            </span>
            <span className="shrink-0 text-xs text-slate-500">{p.paid_at}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
