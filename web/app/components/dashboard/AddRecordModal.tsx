import { useEffect, useRef, useState } from "react"
import type { Entry, Person } from "../../types/entry.types"
import { EntryForm } from "./EntryForm"
import { FriendPicker } from "./FriendPicker"

interface Props {
  friends: Person[]
  onAddFriend: (name: string) => void
  onSave: (entry: Entry) => void
  onClose: () => void
}

export function AddRecordModal({ friends, onAddFriend, onSave, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [selectedId, setSelectedId] = useState<string>()

  useEffect(() => ref.current?.showModal(), [])

  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-full max-w-2xl rounded-2xl p-6 backdrop:bg-black/30">
      <div className="mb-4 flex justify-between">
        <h2 className="text-lg font-semibold">Add record</h2>
        <button type="button" onClick={onClose} className="text-gray-500">Close</button>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <FriendPicker friends={friends} selectedId={selectedId} onSelect={setSelectedId} onAddFriend={onAddFriend} />
        <EntryForm person={friends.find((f) => f.id === selectedId)} onSave={onSave} />
      </div>
    </dialog>
  )
}
