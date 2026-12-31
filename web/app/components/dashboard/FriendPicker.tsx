import { useState } from "react"
import { Trash2 } from "lucide-react"
import type { Person } from "../../types/entry.types"
import { PersonAvatar } from "./PersonAvatar"
import { RemoveFriendDialog } from "./RemoveFriendDialog"

interface Props {
  friends: Person[]
  selectedId?: string
  onSelect: (id: string) => void
  onAddFriend: (name: string) => Promise<Person>
  onRemoveFriend: (personId: string) => Promise<void>
}

export function FriendPicker({ friends, selectedId, onSelect, onAddFriend, onRemoveFriend }: Props) {
  const [name, setName] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [removing, setRemoving] = useState<Person | null>(null)

  async function add(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed || saving) return

    const existing = friends.find((f) => f.name.toLowerCase() === trimmed.toLowerCase())
    if (existing) {
      onSelect(existing.id)
      setName("")
      setNotice(`${existing.name} is already on your list, so we picked them for you.`)
      return
    }

    setSaving(true)
    setError(null)
    try {
      const person = await onAddFriend(trimmed)
      onSelect(person.id)
      setName("")
      setNotice(null)
    } catch {
      setError("We couldn't add that person. Check your connection and try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">Who is it with?</h3>
        <p className="mt-0.5 text-xs text-slate-500">Pick a friend, or add someone new below.</p>
      </div>

      {friends.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 px-3 py-4 text-center text-sm text-slate-500">
          No friends yet. Add someone below to start a record.
        </p>
      ) : (
        <ul className="-mx-1 max-h-56 space-y-0.5 overflow-y-auto px-1 sm:max-h-72" aria-label="Friends">
          {friends.map((f) => {
            const selected = f.id === selectedId
            return (
              <li
                key={f.id}
                className={`group flex items-center gap-1 rounded-xl pr-1 transition-colors ${
                  selected ? "bg-rose-50 ring-1 ring-inset ring-rose-200" : "hover:bg-slate-100"
                }`}
              >
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    onSelect(f.id)
                    setNotice(null)
                  }}
                  className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 ${
                    selected ? "font-medium text-rose-800" : "text-slate-700"
                  }`}
                >
                  <PersonAvatar name={f.name} size="sm" />
                  <span className="min-w-0 flex-1 truncate">{f.name}</span>
                  {selected && (
                    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4 shrink-0 text-rose-600">
                      <path
                        d="M3.5 8.5 6.5 11.5 12.5 4.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setRemoving(f)}
                  aria-label={`Remove ${f.name} from friends`}
                  title={`Remove ${f.name}`}
                  className="shrink-0 rounded-lg p-1.5 text-slate-400 opacity-0 transition-opacity hover:bg-rose-100 hover:text-rose-600 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 group-hover:opacity-100 group-focus-within:opacity-100 max-sm:opacity-100"
                >
                  <Trash2 aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <form onSubmit={add} className="space-y-1.5 border-t border-slate-200 pt-4">
        <label htmlFor="new-friend-name" className="block text-xs font-medium text-slate-600">
          Add someone new
        </label>
        <div className="flex gap-2">
          <input
            id="new-friend-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setNotice(null)
            }}
            placeholder="Friend's name"
            autoComplete="off"
            className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100"
          />
          <button
            type="submit"
            disabled={!name.trim()}
            className="shrink-0 rounded-xl bg-rose-500 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Add
          </button>
        </div>
        {notice && (
          <p role="status" className="text-xs text-slate-500">
            {notice}
          </p>
        )}
      </form>

      {removing && (
        <RemoveFriendDialog
          person={removing}
          onCancel={() => setRemoving(null)}
          onConfirm={async () => {
            await onRemoveFriend(removing.id)
            setRemoving(null)
            setNotice(`${removing.name} was removed from your friends.`)
          }}
        />
      )}
    </div>
  )
}
