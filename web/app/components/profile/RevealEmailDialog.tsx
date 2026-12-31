import { useEffect, useRef, useState } from "react"

interface RevealEmailDialogProps {
  onCancel: () => void
  onReveal: () => void
}

const PHRASE = "show email"

export function RevealEmailDialog({ onCancel, onReveal }: RevealEmailDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [phrase, setPhrase] = useState("")
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (phrase.trim().toLowerCase() !== PHRASE) {
      setError(`Type "${PHRASE}" exactly to reveal your email.`)
      return
    }
    onReveal()
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="reveal-email-title"
      aria-describedby="reveal-email-description"
      onClose={onCancel}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-[2px]"
    >
      <form onSubmit={submit} noValidate className="p-6">
        <h2 id="reveal-email-title" className="text-lg font-semibold text-slate-900">
          Show email address?
        </h2>
        <p id="reveal-email-description" className="mt-2 text-sm text-slate-600">
          To reveal the email on your account, type{" "}
          <span className="font-semibold text-slate-900">show email</span> in the field below and
          confirm.
        </p>

        <div className="mt-4">
          <label htmlFor="reveal-email-phrase" className="block text-sm font-medium text-slate-700">
            Type "show email" to continue
          </label>
          <input
            id="reveal-email-phrase"
            type="text"
            value={phrase}
            onChange={(e) => {
              setPhrase(e.target.value)
              setError(null)
            }}
            autoFocus
            autoComplete="off"
            spellCheck={false}
            placeholder="show email"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "reveal-email-error" : undefined}
            className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
              error
                ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                : "border-slate-300 focus:border-rose-400 focus:ring-rose-100"
            }`}
          />
          {error && (
            <p id="reveal-email-error" role="alert" className="mt-1.5 text-xs text-red-600">
              {error}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-full bg-rose-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2"
          >
            Confirm
          </button>
        </div>
      </form>
    </dialog>
  )
}
