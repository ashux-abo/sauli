import { useState } from "react"
import type { Route } from "./+types/home"
import type {Person} from "~/types/entry.types"
import { sampleEntries, samplePayments } from "../data/sampleEntries"
import { AddRecordButton } from "~/components/dashboard/AddRecordButton"
import { DueReminders } from "~/components/dashboard/DueReminders"
import { EmptyState } from "~/components/dashboard/EmptyState"
import { EntryList } from "~/components/dashboard/EntryList"
import { FilterTabs, type Filter } from "~/components/dashboard/FilterTabs"
import { RecentPayments } from "~/components/dashboard/RecentPayments"
import { SummaryTotals } from "~/components/dashboard/SummaryTotals"
import { AddRecordModal } from "~/components/dashboard/AddRecordModal"
import { EntryForm} from "~/components/dashboard/EntryForm"
import {FriendPicker} from "~/components/dashboard/FriendPicker"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Sauli" },
    { name: "description", content: "Track what you've lent and borrowed." },
  ]
}

export default function Home() {
  const [filter, setFilter] = useState<Filter>("all")
  const [entries, setEntries] = useState(sampleEntries)
  const [friends, setFriends] = useState<Person[]>(() => sampleEntries.map((e) => e.person))
  const [adding, setAdding] = useState(false)

  // hide fully paid records
  const open = entries.filter((e) => e.balance_centavos !== 0)
  const visible = open.filter((e) => filter === "all" || e.direction === filter)
  const handleAdd = () => setAdding(true)

  return (
    <div className="space-y-8 p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-bold text-black">Good Morning, Kristine!</h1>
        <AddRecordButton onClick={handleAdd} />
      </div>

      <SummaryTotals entries={open} />
      <DueReminders entries={open} />

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-black">Not yet settled</h2>
        <FilterTabs active={filter} onChange={setFilter} />
        {visible.length > 0 ? <EntryList entries={visible} /> : <EmptyState onAdd={handleAdd} />}
      </section>

      <RecentPayments payments={samplePayments} />
      {adding && (
        <AddRecordModal
          friends={friends}
          onClose={() => setAdding(false)}
          onAddFriend={(name) => {
            const person: Person = { id: crypto.randomUUID(), name }
            setFriends((list) => [...list, person])
            return person
          }}
          onSave={(entry) => {
            setEntries((list) => [entry, ...list])
            setAdding(false)
          }}
        />
      )}
    </div>
  )
}
