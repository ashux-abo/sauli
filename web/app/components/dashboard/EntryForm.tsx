import { useState } from "react"
import type { Entry, EntryType, LoanDirection, Person } from "../../types/entry.types"

const field = "w-full rounded-lg border border-slate-300 px-3 py-2"

export function EntryForm({ person, onSave }: { person?: Person; onSave: (entry: Entry) => void }) {
  const [direction, setDirection] = useState<LoanDirection>("lent")
  const [type, setType] = useState<EntryType>("money")
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")
  const [due, setDue] = useState("")

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!person || !note.trim()) return
    const centavos = type === "money" ? Math.round(Number(amount) * 100) : null
    onSave({
      id: crypto.randomUUID(), person, direction, entry_type: type,
      note: note.trim(), amount_centavos: centavos, balance_centavos: centavos,
      due_date: due || null,
    })
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={!person} className="space-y-3 disabled:opacity-40">
        <select aria-label="Direction" className={field} value={direction}
          onChange={(e) => setDirection(e.target.value as LoanDirection)}>
          <option value="lent">I lent</option>
          <option value="borrowed">I borrowed</option>
        </select>
        <select aria-label="Type" className={field} value={type}
          onChange={(e) => setType(e.target.value as EntryType)}>
          <option value="money">Money</option>
          <option value="item">Item</option>
        </select>
        {type === "money" && (
          <input type="number" min="0.01" step="0.01" required aria-label="Amount in pesos" placeholder="Amount (₱)"
            className={field} value={amount} onChange={(e) => setAmount(e.target.value)} />
        )}
        <input required aria-label="Note" placeholder="What was it for?" className={field}
          value={note} onChange={(e) => setNote(e.target.value)} />
        <input type="date" aria-label="Due date (optional)" className={field}
          value={due} onChange={(e) => setDue(e.target.value)} />
        <button className="w-full rounded-full bg-rose-500 py-2 text-white">Save record</button>
      </fieldset>
    </form>
  )
}
