import type { Entry } from "../../types/entry.types"
import { EntryRecordCard } from "./EntryRecordComponent"

export function EntryList({ entries }: { entries: Entry[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-[repeat(2,18rem)] lg:grid-cols-[repeat(3,18rem)]">
      {entries.map((entry) => (
        <EntryRecordCard key={entry.id} entry={entry} />
      ))}
    </div>
  )
}
