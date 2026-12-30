export function AddRecordButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="rounded-full bg-rose-500 px-4 py-2 text-sm font-medium text-white hover:bg-rose-600">
      Add record
    </button>
  )
}
