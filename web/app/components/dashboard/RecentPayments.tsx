import type { Payment } from "../../types/entry.types"
import { formatPeso } from "../../utils/entry.utils"

export function RecentPayments({ payments }: { payments: Payment[] }) {
  if (payments.length === 0) return null

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-black">Recent payments</h2>
      <ul className="max-w-md divide-y divide-slate-200">
        {payments.map((p) => (
          <li key={p.id} className="flex justify-between gap-4 py-2 text-sm">
            <span className="text-black">
              {p.direction === "lent" ? `${p.person_name} paid you` : `You paid ${p.person_name}`} {formatPeso(p.amount_centavos)}
            </span>
            <span className="text-gray-500">{p.paid_at}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
