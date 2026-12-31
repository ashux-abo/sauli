import { useEffect, useRef } from "react"
import { PersonAvatar } from "../dashboard/PersonAvatar"

export interface ProfileSavedChanges {
  username: boolean
  email: boolean
  password: boolean
}

interface ProfileSavedDialogProps {
  name: string
  changes: ProfileSavedChanges
  onClose: () => void
}

export function ProfileSavedDialog({ name, changes, onClose }: ProfileSavedDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  const credentialMessage =
    changes.email && changes.password
      ? "Your email and password have been updated."
      : changes.email
        ? "Your email address has been updated."
        : changes.password
          ? "Your password has been updated."
          : null

  return (
    <dialog
      ref={ref}
      aria-labelledby="profile-saved-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-6">
        <div className="flex items-center gap-3">
          <PersonAvatar name={name} size="md" />
          <div className="min-w-0">
            <h2 id="profile-saved-title" className="text-base font-semibold text-slate-900">
              Profile saved
            </h2>
            <p className="truncate text-sm text-slate-500">
              {changes.username ? `Your username is now ${name}.` : "Your account details are up to date."}
            </p>
          </div>
        </div>

        {changes.username && (
          <p className="mt-4 text-sm text-slate-600">
            Your dashboard greeting and avatar have been updated to match.
          </p>
        )}
        {credentialMessage && <p className="mt-3 text-sm text-slate-600">{credentialMessage}</p>}
        {(changes.email || changes.password) && (
          <p className="mt-1.5 text-xs text-slate-500">
            Use your new details the next time you sign in.
          </p>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-rose-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2"
          >
            Done
          </button>
        </div>
      </div>
    </dialog>
  )
}
