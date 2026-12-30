import { AddRecordButton } from "./AddRecordButton"

export function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
      <p className="mb-4 text-gray-500">No records here yet.</p>
      <AddRecordButton onClick={onAdd} />
    </div>
  )
}
