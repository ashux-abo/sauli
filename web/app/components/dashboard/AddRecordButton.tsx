import { Plus } from "lucide-react"

export function AddRecordButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2"
    >
      <Plus aria-hidden="true" className="h-4 w-4" strokeWidth={2.4} />
      Add record
    </button>
  )
}
