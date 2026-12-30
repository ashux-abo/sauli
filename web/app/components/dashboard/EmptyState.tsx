import { Inbox } from "lucide-react"
import { AddRecordButton } from "./AddRecordButton"

export function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-500">
        <Inbox aria-hidden="true" className="h-5 w-5" strokeWidth={1.9} />
      </div>
      <p className="mb-4 text-slate-600">No records here yet.</p>
      <AddRecordButton onClick={onAdd} />
    </div>
  )
}
