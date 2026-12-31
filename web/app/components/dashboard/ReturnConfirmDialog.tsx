import { useEffect, useRef, useState } from "react"
import type { Entry } from "../../types/entry.types"
import { formatPeso, remaining } from "../../utils/entry.utils"

interface ReturnConfirmDialogProps {
  entry: Entry
  onCancel: () => void
  onConfirm: () => Promise<void>
}

export function ReturnConfirmDialog({ entry, onCancel, onConfirm }: ReturnConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  const lent = entry.direction === "lent"
  const money = entry.amount_centavos != null
  const amount = formatPeso(remaining(entry))

  const question = money
    ? lent
      ? `Has ${entry.person.name} returned the ${amount} for "${entry.note}"?`
      : `Have you returned the ${amount} for "${entry.note}" to ${entry.person.name}?`
    : lent
      ? `Has ${entry.person.name} returned "${entry.note}"?`
      : `Have you returned "${entry.note}" to ${entry.person.name}?`

  async function confirm() {
    if (saving) return
    setSaving(true)
    setError(null)
    try {
      await onConfirm()
    } catch {
      setError("We couldn't mark that as returned. Check your connection and try again.")
      setSaving(false)
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="return-confirm-title"
      onCancel={(e) => {
        if (saving) e.preventDefault()
      }}
      onClose={() => {
        if (!saving) onCancel()
      }}
      onClick={(e) => {
        if (!saving && e.target === ref.current) ref.current?.close()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-6">
        <h2 id="return-confirm-title" className="text-lg font-semibold text-slate-900">
          Mark as returned?
        </h2>
        <p className="mt-2 text-sm text-slate-600">{question}</p>
        <p className="mt-1.5 text-xs text-slate-500">
          It will leave Not yet settled and be added to your transaction logs.
        </p>
        {error && (
          <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            disabled={saving}
            className="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Not yet
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={saving}
            className="rounded-full bg-rose-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Marking..." : "Yes, mark returned"}
          </button>
        </div>
      </div>
    </dialog>
  )
}
