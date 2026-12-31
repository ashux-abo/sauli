import type { Route } from "./+types/dashboard"
import { DueReminders } from "~/components/dashboard/DueReminders"
import { RecentPayments } from "~/components/dashboard/RecentPayments"
import { SummaryTotals } from "~/components/dashboard/SummaryTotals"
import { useAuth } from "~/lib/auth"
import { useLedger } from "~/lib/ledger"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard · Sauli" },
    { name: "description", content: "An overview of what you've lent and borrowed." },
  ]
}

export default function Dashboard() {
  const { entries, payments } = useLedger()
  const { user } = useAuth()

  // hide settled records and fully paid ones
  const open = entries.filter((e) => !e.settled_at && e.balance_centavos !== 0)

  return (
    <div className="space-y-8 p-5">
      <h1 className="text-xl font-bold text-slate-900">
        Good Morning, {user?.username ?? "there"}!
      </h1>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <SummaryTotals entries={open} />
        <DueReminders entries={open} />
      </div>

      <RecentPayments payments={payments} />
    </div>
  )
}
