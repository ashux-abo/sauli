import type { Entry } from "../../types/entry.types"
import { EntryRecordCard } from "./EntryRecordComponent"

interface EntryListProps {
  entries: Entry[]
  onReturn: (entry: Entry) => void
}

export function EntryList({ entries, onReturn }: EntryListProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {entries.map((entry) => (
        <EntryRecordCard key={entry.id} entry={entry} onReturn={() => onReturn(entry)} />
      ))}
    </div>
  )
}
