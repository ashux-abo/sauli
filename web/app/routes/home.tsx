import { useState } from "react"
import type { Route } from "./+types/home"
import type { Entry, Person } from "~/types/entry.types"
import { AddRecordButton } from "~/components/dashboard/AddRecordButton"
import { AddRecordModal } from "~/components/dashboard/AddRecordModal"
import { EmptyState } from "~/components/dashboard/EmptyState"
import { EntryList } from "~/components/dashboard/EntryList"
import { FilterTabs, type Filter } from "~/components/dashboard/FilterTabs"
import { ReturnConfirmDialog } from "~/components/dashboard/ReturnConfirmDialog"
import { useLedger } from "~/lib/ledger"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Home · Sauli" },
    { name: "description", content: "Track what you've lent and borrowed." },
  ]
}

export default function Home() {
  const { entries, friends, addFriend, addEntry, markReturned } = useLedger()
  const [people, setPeople] = useState<Person[]>([])
  const [name, setName] = useState("");
  const [filter, setFilter] = useState<Filter>("all")
  const [adding, setAdding] = useState(false)
  const [returning, setReturning] = useState<Entry | null>(null)

  // hide settled records and fully paid ones
  const open = entries.filter((e) => !e.settled_at && e.balance_centavos !== 0)
  const visible = open.filter((e) => filter === "all" || e.direction === filter)
  const handleAdd = () => setAdding(true)

  async function addPeople() {
    const res = await fetch("/api/people", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) return console.error(res.status);
    const created: Person = await res.json();
    setPeople((prev) => [...prev, created])
    setName("")
  }

  return (
    <div className="space-y-8 p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Your records</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Everything you've lent or borrowed that isn't settled yet.
          </p>
        </div>
        <AddRecordButton onClick={handleAdd} />
      </div>

      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900">Not yet settled</h2>
          <span className="text-xs text-slate-500">
            {visible.length} {visible.length === 1 ? "record" : "records"}
          </span>
        </div>
        <FilterTabs active={filter} onChange={setFilter} />
        {visible.length > 0 ? (
          <EntryList entries={visible} onReturn={setReturning} />
        ) : (
          <EmptyState onAdd={handleAdd} />
        )}
      </section>

      {adding && (
        <AddRecordModal
          friends={friends}
          onClose={() => setAdding(false)}
          onAddFriend={addFriend}
          onSave={(entry) => {
            addEntry(entry)
            setAdding(false)
          }}
        />
      )}

      {returning && (
        <ReturnConfirmDialog
          entry={returning}
          onCancel={() => setReturning(null)}
          onConfirm={() => {
            markReturned(returning.id)
            setReturning(null)
          }}
        />
      )}
    </div>
  )
}
