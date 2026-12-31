import { useEffect, useRef, useState } from "react"
import { maskEmail } from "~/lib/mask"

export interface AccountChanges {
  username?: { from: string; to: string }
  email?: { from: string; to: string }
  password?: boolean
}

interface AccountUpdateDialogProps {
  changes: AccountChanges
  onCancel: () => void
  onConfirm: () => Promise<void>
}

function errorMessage(err: unknown, fallback: string) {
  if (err instanceof Error && err.message && !/failed to fetch|networkerror/i.test(err.message)) {
    return err.message
  }
  return fallback
}

export function AccountUpdateDialog({ changes, onCancel, onConfirm }: AccountUpdateDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  const hasEmail = Boolean(changes.email)
  const hasPassword = Boolean(changes.password)

  const title =
    hasEmail && hasPassword
      ? "Update email and password?"
      : hasEmail
        ? "Update email address?"
        : hasPassword
          ? "Update password?"
          : "Update username?"

  const confirmLabel =
    hasEmail && hasPassword
      ? "Update email and password"
      : hasEmail
        ? "Update email"
        : hasPassword
          ? "Update password"
          : "Update username"

  const lead =
    hasEmail && hasPassword
      ? "You're about to update both your email and your password."
      : hasEmail
        ? "You're about to update your email address."
        : hasPassword
          ? "You're about to update your password."
          : "You're about to update your username."

  async function confirm() {
    if (saving) return
    setSaving(true)
    setError(null)
    try {
      await onConfirm()
    } catch (err) {
      setError(errorMessage(err, "We couldn't update your account. Check your connection and try again."))
      setSaving(false)
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="account-update-title"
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
        <h2 id="account-update-title" className="text-lg font-semibold text-slate-900">
          {title}
        </h2>
        <p className="mt-2 text-sm text-slate-600">{lead}</p>

        <dl className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
          {changes.username && (
            <div>
              <dt className="text-xs font-medium text-slate-500">Username</dt>
              <dd className="mt-0.5 break-words text-slate-900">
                {changes.username.from} <span aria-hidden="true">→</span>{" "}
                <span className="font-semibold">{changes.username.to}</span>
              </dd>
            </div>
          )}
          {changes.email && (
            <div>
              <dt className="text-xs font-medium text-slate-500">Email</dt>
              <dd className="mt-0.5 break-all text-slate-900">
                {maskEmail(changes.email.from)} <span aria-hidden="true">→</span>{" "}
                <span className="font-semibold">{changes.email.to}</span>
              </dd>
            </div>
          )}
          {changes.password && (
            <div>
              <dt className="text-xs font-medium text-slate-500">Password</dt>
              <dd className="mt-0.5 text-slate-900">A new password will be set.</dd>
            </div>
          )}
        </dl>

        {(hasEmail || hasPassword) && (
          <p className="mt-3 text-xs text-slate-500">
            {hasEmail && hasPassword
              ? "Both changes are saved together. Use your new email and password the next time you sign in."
              : "Use your new details the next time you sign in."}
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
          >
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
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={saving}
            className="rounded-full bg-rose-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Updating..." : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  )
}
