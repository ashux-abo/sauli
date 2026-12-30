import { useEffect, useRef } from "react"
import type { Entry } from "../../types/entry.types"
import { formatPeso, remaining } from "../../utils/entry.utils"

interface ReturnConfirmDialogProps {
  entry: Entry
  onCancel: () => void
  onConfirm: () => void
}

export function ReturnConfirmDialog({ entry, onCancel, onConfirm }: ReturnConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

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

  return (
    <dialog
      ref={ref}
      aria-labelledby="return-confirm-title"
      onClose={onCancel}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close()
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
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
          >
            Not yet
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-full bg-rose-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2"
          >
            Yes, mark returned
          </button>
        </div>
      </div>
    </dialog>
  )
}
