import { useEffect, useRef, useState } from "react"
import { X } from "lucide-react"
import type { Entry, Person } from "../../types/entry.types"
import { EntryForm } from "./EntryForm"
import { FriendPicker } from "./FriendPicker"

interface Props {
  friends: Person[]
  onAddFriend: (name: string) => Promise<Person>
  onRemoveFriend: (personId: string) => Promise<void>
  onSave: (entry: Entry) => Promise<void>
  onClose: () => void
}

export function AddRecordModal({ friends, onAddFriend, onRemoveFriend, onSave, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [selectedId, setSelectedId] = useState<string>()
  const selected = friends.find((f) => f.id === selectedId)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby="add-record-title"
      onClose={(e) => {
        if (e.target === ref.current) onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-3xl rounded-2xl bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex max-h-[90vh] flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <h2 id="add-record-title" className="text-lg font-semibold text-slate-900">
              Add a record
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">A quick note of what was lent or borrowed.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-1 rounded-full p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
          >
            <X aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
          </button>
        </header>

        <div className="grid overflow-y-auto sm:grid-cols-[250px_1fr]">
          <aside className="border-b border-slate-200 bg-slate-50/70 p-5 sm:border-b-0 sm:border-r">
            <FriendPicker
              friends={friends}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onAddFriend={onAddFriend}
              onRemoveFriend={onRemoveFriend}
            />
          </aside>

          <section className="p-5 sm:p-6">
            {selected ? (
              <EntryForm person={selected} onSave={onSave} onCancel={onClose} />
            ) : (
              <div className="flex h-full min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 px-6 py-10 text-center">
                <p className="text-sm font-medium text-slate-900">Choose a person to get started</p>
                <p className="mt-1 max-w-xs text-sm text-slate-500">
                  Pick a friend from the list, or add someone new on the left.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </dialog>
  )
}
