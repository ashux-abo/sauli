import { useState } from "react"
import type { Person } from "../../types/entry.types"

interface Props {
  friends: Person[]
  selectedId?: string
  onSelect: (id: string) => void
  onAddFriend: (name: string) => void
}

export function FriendPicker({ friends, selectedId, onSelect, onAddFriend }: Props) {
  const [name, setName] = useState("")

  function add(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    onAddFriend(name.trim())
    setName("")
  }

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-black">Friends</h3>
      {friends.length === 0 && (
        <p className="text-sm text-gray-500">Add a friend first to add a record.</p>
      )}
      <ul className="max-h-56 space-y-1 overflow-y-auto">
        {friends.map((f) => (
          <li key={f.id}>
            <button type="button" aria-pressed={f.id === selectedId} onClick={() => onSelect(f.id)}
              className={`w-full rounded-lg px-3 py-2 text-left ${f.id === selectedId ? "bg-rose-100" : "hover:bg-rose-50"}`}>
              {f.name}
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} aria-label="Friend's name" placeholder="Friend's name"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1" />
        <button className="text-sm font-medium text-rose-600">Add</button>
      </form>
    </div>
  )
}
