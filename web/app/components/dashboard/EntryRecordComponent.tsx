import type { Entry } from "../../types/entry.types"

interface EntryRecordCardProps{
  entry: Entry
}

export function EntryRecordCard({entry}: EntryRecordCardProps) {
  return (
    <section>
      <h3>{entry.person.name}</h3>
      <p>{entry.direction === "lent" ? "Owes you" : "You owe"}</p>
      <p>{entry.note}</p>
      {
        entry.amount_centavos != null && (
          <p>₱{(entry.amount_centavos  / 100).toFixed(2)}</p>
        )}
      {entry.due_date && <p>Due: {entry.due_date}</p>}
    </section>
  )
}
