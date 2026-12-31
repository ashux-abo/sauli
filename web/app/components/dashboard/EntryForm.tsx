import { useState } from "react"
import type { Entry, EntryType, LoanDirection, Person } from "../../types/entry.types"
import { PersonAvatar } from "./PersonAvatar"

const inputBase =
  "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2"
const inputOk = "border-slate-300 focus:border-rose-400 focus:ring-rose-100"
const inputError = "border-red-300 focus:border-red-400 focus:ring-red-100"
const labelCls = "block text-sm font-medium text-slate-700"

const DIRECTIONS: { value: LoanDirection; title: string; hint: string }[] = [
  { value: "lent", title: "I lent", hint: "You gave it to them" },
  { value: "borrowed", title: "I borrowed", hint: "You got it from them" },
]

interface EntryFormProps {
  person?: Person
  onSave: (entry: Entry) => Promise<void>
  onCancel: () => void
}

interface FormErrors {
  amount?: string
  note?: string
}

export function EntryForm({ person, onSave, onCancel }: EntryFormProps) {
  const [direction, setDirection] = useState<LoanDirection>("lent")
  const [type, setType] = useState<EntryType>("money")
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")
  const [due, setDue] = useState("")
  const [errors, setErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!person || saving) return

    const nextErrors: FormErrors = {}
    const trimmedNote = note.trim()
    if (!trimmedNote) {
      nextErrors.note =
        type === "money" ? "Add a short note about what this is for." : "Add the item's name so you remember what it is."
    }

    const amountValue = Number(amount)
    if (type === "money" && (!amount.trim() || !Number.isFinite(amountValue) || amountValue <= 0)) {
      nextErrors.amount = "Enter an amount greater than ₱0."
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const centavos = type === "money" ? Math.round(amountValue * 100) : null
    setSaving(true)
    setSubmitError(null)
    try {
      await onSave({
        id: crypto.randomUUID(),
        person,
        direction,
        entry_type: type,
        note: trimmedNote,
        amount_centavos: centavos,
        balance_centavos: centavos,
        due_date: due || null,
      })
    } catch {
      setSubmitError("We couldn't save that record. Check your connection and try again.")
    } finally {
      setSaving(false)
    }
  }

  if (!person) return null

  return (
    <form onSubmit={submit} noValidate>
      <div className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-4">
        <PersonAvatar name={person.name} size="md" />
        <div className="min-w-0">
          <p className="text-xs text-slate-500">Record with</p>
          <p className="truncate text-sm font-semibold text-slate-900">{person.name}</p>
        </div>
      </div>

      <div className="space-y-5">
        <fieldset>
          <legend className={labelCls}>What happened?</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {DIRECTIONS.map((opt) => {
              const active = direction === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDirection(opt.value)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 ${
                    active
                      ? "border-rose-300 bg-rose-50"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span className={`block text-sm font-medium ${active ? "text-rose-800" : "text-slate-700"}`}>
                    {opt.title}
                  </span>
                  <span className={`mt-0.5 block text-xs ${active ? "text-rose-700/80" : "text-slate-500"}`}>
                    {opt.hint}
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <div>
          <span id="entry-type-label" className={labelCls}>
            What is it?
          </span>
          <div
            role="group"
            aria-labelledby="entry-type-label"
            className="mt-2 inline-flex rounded-full bg-slate-100 p-1"
          >
            {(["money", "item"] as const).map((t) => {
              const active = type === t
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setType(t)
                    setErrors((prev) => ({ ...prev, amount: undefined }))
                  }}
                  className={`rounded-full px-4 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 ${
                    active ? "bg-white font-medium text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {t === "money" ? "Money" : "Item"}
                </button>
              )
            })}
          </div>
        </div>

        {type === "money" && (
          <div>
            <label htmlFor="entry-amount" className={labelCls}>
              Amount
            </label>
            <div className="relative mt-1.5">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500"
              >
                ₱
              </span>
              <input
                id="entry-amount"
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                aria-invalid={Boolean(errors.amount)}
                aria-describedby={errors.amount ? "entry-amount-error" : undefined}
                onChange={(e) => {
                  setAmount(e.target.value)
                  setErrors((prev) => ({ ...prev, amount: undefined }))
                }}
                className={`${inputBase} pl-8 ${errors.amount ? inputError : inputOk}`}
              />
            </div>
            {errors.amount && (
              <p id="entry-amount-error" className="mt-1.5 text-xs text-red-600">
                {errors.amount}
              </p>
            )}
          </div>
        )}

        <div>
          <label htmlFor="entry-note" className={labelCls}>
            {type === "money" ? "What's it for?" : "What item is it?"}
          </label>
          <input
            id="entry-note"
            placeholder={type === "money" ? "e.g. Lunch at the canteen" : "e.g. Scientific calculator"}
            value={note}
            aria-invalid={Boolean(errors.note)}
            aria-describedby={errors.note ? "entry-note-error" : undefined}
            onChange={(e) => {
              setNote(e.target.value)
              setErrors((prev) => ({ ...prev, note: undefined }))
            }}
            className={`${inputBase} mt-1.5 ${errors.note ? inputError : inputOk}`}
          />
          {errors.note && (
            <p id="entry-note-error" className="mt-1.5 text-xs text-red-600">
              {errors.note}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="entry-due" className={labelCls}>
            Due date <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="entry-due"
            type="date"
            value={due}
            aria-describedby="entry-due-hint"
            onChange={(e) => setDue(e.target.value)}
            className={`${inputBase} ${inputOk} mt-1.5`}
          />
          <p id="entry-due-hint" className="mt-1.5 text-xs text-slate-500">
            We'll flag it on your dashboard when it's coming up or overdue.
          </p>
        </div>
      </div>

      {submitError && (
        <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          {submitError}
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-2 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-rose-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save record"}
        </button>
      </div>
    </form>
  )
}
