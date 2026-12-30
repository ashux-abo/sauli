import type { Entry } from "../../types/entry.types"
import { EntryRecordCard } from "./EntryRecordComponent"

export function EntryList({ entries }: { entries: Entry[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {entries.map((entry) => (
        <EntryRecordCard key={entry.id} entry={entry} />
      ))}
    </div>
  )
}
